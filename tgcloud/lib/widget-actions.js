import { applySwap } from './match3.js';

const SWAP_PATTERN = /^swap:(\d{1,2}):(\d{1,2}):(\d{1,10})$/;

/**
 * Widget requests are deliberately tiny (Telegram allows at most 64 bytes).
 * The client sends intent plus the version it rendered, never a score or board.
 * @param {unknown} raw
 * @returns {{ type: 'swap', from: number, to: number, version: number } | null}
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
  if (!Number.isSafeInteger(chatId) || !Number.isSafeInteger(messageId)) {
    throw new TypeError('Invalid Telegram message identity');
  }
  return `${chatId}:${messageId}`;
}

async function publishBestEffort(repository, session) {
  if (!repository.publishSession) return true;
  try {
    await repository.publishSession(session);
    return true;
  } catch {
    // The authoritative database state is already committed (or was read as
    // current). The query response still returns it to this Widget instance.
    // A sync request on widget open or a stale-version request can reconcile the persistent Widget data.
    return false;
  }
}

/**
 * Resolve a requested move against a persisted session.
 *
 * The repository must implement compareAndSwapSession as one conditional
 * database UPDATE using the expected version. Only one concurrent request for
 * a given version can commit. The database is authoritative; Widget display
 * data is a recoverable projection of that state.
 *
 * @param {{ userId: number, chatId: number, messageId: number, data: unknown }} input
 * @param {{
 *   getSession: (key: string) => Promise<any>,
 *   compareAndSwapSession: (key: string, expectedVersion: number, next: any) => Promise<boolean>,
 *   publishSession?: (next: any) => Promise<void>
 * }} repository
 * @returns {Promise<{ ok: boolean, code: string, session?: any, syncPending?: boolean }>}
 */
export async function processWidgetAction(input, repository) {
  const action = parseWidgetAction(input.data);
  if (!action) return { ok: false, code: 'INVALID_ACTION' };

  const key = makeSessionKey({ chatId: input.chatId, messageId: input.messageId });
  const session = await repository.getSession(key);
  if (!session) return { ok: false, code: 'SESSION_NOT_FOUND' };
  if (session.telegramUserId !== input.userId) return { ok: false, code: 'NOT_YOUR_SESSION' };
  if (session.chatId !== input.chatId || session.messageId !== input.messageId) {
    return { ok: false, code: 'SESSION_MISMATCH' };
  }
  if (action.type === 'sync') {
    const published = await publishBestEffort(repository, session);
    return { ok: true, code: 'SYNCED', session, syncPending: !published };
  }
  if (session.status !== 'active') return { ok: false, code: 'RUN_FINISHED', session };
  if (action.version !== session.version) {
    const published = await publishBestEffort(repository, session);
    return { ok: false, code: 'STALE_STATE', session, syncPending: !published };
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

  // Commit first. Telegram Widget data is a display projection, not the source
  // of truth. This intentionally differs from Telegram's suggested edit-then-commit
  // sequence: the conditional DB write prevents duplicate moves, the query answer
  // returns the committed state immediately, and an open-time sync repairs chat_data
  // if Telegram rejects the projection update.
  const committed = await repository.compareAndSwapSession(key, session.version, nextSession);
  if (!committed) {
    const latest = await repository.getSession(key);
    const current = latest ?? session;
    const published = await publishBestEffort(repository, current);
    return {
      ok: false,
      code: 'STALE_STATE',
      session: current,
      syncPending: !published,
    };
  }

  const published = await publishBestEffort(repository, nextSession);
  return {
    ok: true,
    code: 'OK',
    session: nextSession,
    syncPending: !published,
  };
}
