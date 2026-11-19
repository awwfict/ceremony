import { applySwap } from './match3.js';

const SWAP_PATTERN = /^swap:(\d{1,2}):(\d{1,2}):(\d{1,10})$/;
export const SESSION_LOCK_TTL_MS = 30_000;

/**
 * The client sends only a compact action and its rendered version, never a score or board.
 * @param {unknown} raw
 * @returns {{ type: 'sync' } | { type: 'swap', from: number, to: number, version: number } | null}
 */
export function parseWidgetAction(raw) {
  if (typeof raw !== 'string' || raw.length > 64) return null;
  if (raw === 'sync') return { type: 'sync' };
  const match = SWAP_PATTERN.exec(raw);
  if (!match) return null;
  const [, from, to, version] = match;
  return {
    type: 'swap',
    from: Number(from),
    to: Number(to),
    version: Number(version),
  };
}

/** @param {{ chatId: number, messageId: number }} message */
export function makeSessionKey({ chatId, messageId }) {
  if (!Number.isSafeInteger(chatId) || chatId <= 0 || !Number.isSafeInteger(messageId) || messageId <= 0) {
    throw new TypeError('Invalid Telegram message identity');
  }
  return String(chatId) + ':' + String(messageId);
}

async function publishBestEffort(repository, session) {
  if (!repository.publishSession) return true;
  try {
    await repository.publishSession(session);
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve a Widget action using a short-lived per-session lease.
 *
 * Telegram requires the Widget projection to be edited before a move is committed.
 * The lease serializes requests while the edit and conditional database write run.
 * A failed edit never consumes a move; compare-and-swap prevents duplicate commits.
 *
 * @param {{ userId: number, chatId: number, messageId: number, queryId: string, data: unknown }} input
 * @param {{
 *   getSession: (key: string) => Promise<any>,
 *   acquireSessionLock: (key: string, expectedVersion: number, token: string) => Promise<boolean>,
 *   releaseSessionLock: (key: string, token: string) => Promise<void>,
 *   compareAndSwapSession: (key: string, expectedVersion: number, token: string, next: any) => Promise<boolean>,
 *   publishSession?: (next: any) => Promise<void>
 * }} repository
 * @returns {Promise<{ ok: boolean, code: string, session?: any, syncPending?: boolean }>}
 */
export async function processWidgetAction(input, repository) {
  if (
    !input || typeof input !== 'object' ||
    !Number.isSafeInteger(input.userId) || input.userId <= 0 ||
    !Number.isSafeInteger(input.chatId) || input.chatId <= 0 ||
    !Number.isSafeInteger(input.messageId) || input.messageId <= 0
  ) {
    return { ok: false, code: 'INVALID_CONTEXT' };
  }
  if (
    !repository ||
    typeof repository.getSession !== 'function' ||
    typeof repository.acquireSessionLock !== 'function' ||
    typeof repository.releaseSessionLock !== 'function' ||
    typeof repository.compareAndSwapSession !== 'function'
  ) {
    throw new TypeError('Invalid Widget action repository');
  }

  const action = parseWidgetAction(input.data);
  if (!action) return { ok: false, code: 'INVALID_ACTION' };

  if (typeof input.queryId !== 'string' || input.queryId.length === 0 || input.queryId.length > 128) {
    return { ok: false, code: 'INVALID_QUERY' };
  }

  const key = makeSessionKey({ chatId: input.chatId, messageId: input.messageId });
  const session = await repository.getSession(key);
  if (!session) return { ok: false, code: 'SESSION_NOT_FOUND' };
  if (session.telegramUserId !== input.userId) return { ok: false, code: 'NOT_YOUR_SESSION' };
  if (session.chatId !== input.chatId || session.messageId !== input.messageId) {
    return { ok: false, code: 'SESSION_MISMATCH' };
  }

  const token = input.queryId;
  const locked = await repository.acquireSessionLock(key, session.version, token);
  if (!locked) {
    const latest = await repository.getSession(key);
    const current = latest ?? session;
    return {
      ok: false,
      code: current.version !== session.version ? 'STALE_STATE' : 'BUSY',
      session: current,
    };
  }

  try {
    if (action.type === 'sync') {
      const published = await publishBestEffort(repository, session);
      return {
        ok: published,
        code: published ? 'SYNCED' : 'SYNC_FAILED',
        session,
        syncPending: !published,
      };
    }

    if (session.status !== 'active') {
      return { ok: false, code: 'RUN_FINISHED', session };
    }

    if (action.version !== session.version) {
      const published = await publishBestEffort(repository, session);
      return {
        ok: false,
        code: 'STALE_STATE',
        session,
        syncPending: !published,
      };
    }

    const result = applySwap(
      session.board,
      { from: action.from, to: action.to },
      session.score,
      session.moves,
    );
    if (!result.ok) return { ok: false, code: result.reason.toUpperCase(), session };

    const nextSession = {
      ...session,
      board: result.board,
      score: result.score,
      moves: result.moves,
      version: session.version + 1,
      status: result.moves <= 0 ? 'finished' : 'active',
    };

    // Telegram's documented order is edit first, then commit. If the API call
    // fails ambiguously, try to restore the previous projection before returning.
    const published = await publishBestEffort(repository, nextSession);
    if (!published) {
      const restored = await publishBestEffort(repository, session);
      return { ok: false, code: 'SYNC_FAILED', session, syncPending: !restored };
    }

    let committed;
    try {
      committed = await repository.compareAndSwapSession(
        key,
        session.version,
        token,
        nextSession,
      );
    } catch (error) {
      const restored = await publishBestEffort(repository, session);
      console.error('Widget session commit failed', error);
      return { ok: false, code: 'TEMPORARY_ERROR', session, syncPending: !restored };
    }

    if (!committed) {
      const latest = await repository.getSession(key);
      const current = latest ?? session;
      const repaired = await publishBestEffort(repository, current);
      return {
        ok: false,
        code: 'STALE_STATE',
        session: current,
        syncPending: !repaired,
      };
    }

    return { ok: true, code: 'OK', session: nextSession };
  } finally {
    try {
      await repository.releaseSessionLock(key, token);
    } catch {
      // The lock has a short TTL, so an interrupted release cannot block the session forever.
    }
  }
}
