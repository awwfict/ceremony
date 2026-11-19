import { describe, expect, it, vi } from 'vitest';
import { processWidgetAction, parseWidgetAction, makeSessionKey } from '../../tgcloud/lib/widget-actions.js';
import { BOARD_WIDTH } from '../../tgcloud/lib/match3.js';

const board = Array.from({ length: 56 }, (_, i) => i % 6);
board[0] = 0; board[1] = 0; board[2] = 1; board[3] = 0;

function repositoryFor(session) {
  let current = session ? structuredClone(session) : null;
  let lockToken = null;
  let lockUntil = 0;
  return {
    getSession: async () => current ? structuredClone(current) : null,
    acquireSessionLock: async (_key, version, token) => {
      if (!current || current.version !== version) return false;
      if (lockToken && lockUntil > Date.now()) return false;
      lockToken = token;
      lockUntil = Date.now() + 30_000;
      return true;
    },
    releaseSessionLock: async (_key, token) => {
      if (lockToken === token) {
        lockToken = null;
        lockUntil = 0;
      }
    },
    compareAndSwapSession: async (_key, version, token, next) => {
      if (!current || current.version !== version || lockToken !== token) return false;
      current = structuredClone(next);
      return true;
    },
    current: () => current,
    isLocked: () => Boolean(lockToken),
  };
}

const session = () => ({
  sessionKey: '100:200',
  telegramUserId: 7,
  chatId: 100,
  messageId: 200,
  board: [...board],
  score: 0,
  moves: 20,
  version: 0,
  status: 'active',
  lockToken: null,
  lockUntil: null,
});

const action = () => ({
  userId: 7, chatId: 100, messageId: 200, queryId: 'query-1', data: 'swap:2:3:0',
});

describe('widget action payload', () => {
  it('requires positive Telegram chat and message identifiers', () => {
    expect(makeSessionKey({ chatId: 100, messageId: 200 })).toBe('100:200');
    expect(() => makeSessionKey({ chatId: 0, messageId: 200 })).toThrow(TypeError);
    expect(() => makeSessionKey({ chatId: 100, messageId: 0 })).toThrow(TypeError);
  });

  it('accepts only compact versioned horizontal-swap commands and sync', () => {
    expect(parseWidgetAction('swap:2:3:14')).toEqual({
      type: 'swap', from: 2, to: 3, version: 14,
    });
    expect(parseWidgetAction('sync')).toEqual({ type: 'sync' });
    for (const value of ['', 'swap:2:3', 'swap:2:3:-1', 'score:999', 'x'.repeat(65), 42]) {
      expect(parseWidgetAction(value)).toBeNull();
    }
  });
});

describe('authoritative widget action processing', () => {
  it('publishes the latest authoritative state when a Widget opens', async () => {
    const repo = repositoryFor(session());
    const published = [];
    repo.publishSession = async (value) => { published.push(structuredClone(value)); };
    const result = await processWidgetAction({ ...action(), data: 'sync' }, repo);
    expect(result).toMatchObject({ ok: true, code: 'SYNCED', session: { version: 0 } });
    expect(published).toEqual([repo.current()]);
    expect(repo.isLocked()).toBe(false);
  });

  it('does not let another Telegram user request a session sync', async () => {
    const repo = repositoryFor(session());
    const result = await processWidgetAction({ ...action(), userId: 8, data: 'sync' }, repo);
    expect(result).toMatchObject({ ok: false, code: 'NOT_YOUR_SESSION' });
    expect(repo.isLocked()).toBe(false);
  });

  it('commits one valid move only after Telegram accepts the Widget edit', async () => {
    const repo = repositoryFor(session());
    const order = [];
    const publish = async () => { order.push('publish'); };
    const acquire = repo.acquireSessionLock;
    const commit = repo.compareAndSwapSession;
    const release = repo.releaseSessionLock;
    repo.acquireSessionLock = async (...args) => { order.push('lock'); return acquire(...args); };
    repo.publishSession = publish;
    repo.compareAndSwapSession = async (...args) => { order.push('commit'); return commit(...args); };
    repo.releaseSessionLock = async (...args) => { order.push('release'); return release(...args); };

    const result = await processWidgetAction(action(), repo);
    expect(result.ok).toBe(true);
    expect(result.session.version).toBe(1);
    expect(result.session.moves).toBe(19);
    expect(result.session.score).toBeGreaterThanOrEqual(30);
    expect(result.session.board).toHaveLength(BOARD_WIDTH * 7);
    expect(order).toEqual(['lock', 'publish', 'commit', 'release']);
  });

  it('does not consume a move when Telegram rejects the Widget edit', async () => {
    const repo = repositoryFor(session());
    let publishCalls = 0;
    repo.publishSession = async () => {
      publishCalls++;
      if (publishCalls === 1) throw new Error('Telegram edit failed');
    };
    const result = await processWidgetAction(action(), repo);
    expect(result).toMatchObject({ ok: false, code: 'SYNC_FAILED', session: { version: 0 } });
    expect(repo.current().version).toBe(0);
    expect(repo.current().moves).toBe(20);
    expect(publishCalls).toBe(2);
    expect(result.syncPending).toBe(false);
    expect(repo.isLocked()).toBe(false);
  });

  it('does not let another Telegram user access the session', async () => {
    const repo = repositoryFor(session());
    const result = await processWidgetAction({ ...action(), userId: 8 }, repo);
    expect(result).toMatchObject({ ok: false, code: 'NOT_YOUR_SESSION' });
    expect(repo.current().version).toBe(0);
  });

  it('rejects a replay or stale board version without consuming another move', async () => {
    const repo = repositoryFor(session());
    const input = action();
    const first = await processWidgetAction(input, repo);
    const replay = await processWidgetAction(input, repo);
    expect(first.ok).toBe(true);
    expect(replay).toMatchObject({ ok: false, code: 'STALE_STATE' });
    expect(repo.current().version).toBe(1);
    expect(repo.current().moves).toBe(19);
  });

  it('serializes concurrent actions for the same session version', async () => {
    const repo = repositoryFor(session());
    const results = await Promise.all([
      processWidgetAction(action(), repo),
      processWidgetAction({ ...action(), queryId: 'query-2' }, repo),
    ]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.some((result) => result.code === 'BUSY' || result.code === 'STALE_STATE')).toBe(true);
    expect(repo.current().version).toBe(1);
    expect(repo.current().moves).toBe(19);
    expect(repo.isLocked()).toBe(false);
  });

  it('restores the previous Widget state if the database commit throws', async () => {
    const repo = repositoryFor(session());
    const published = [];
    repo.publishSession = async (value) => { published.push(structuredClone(value)); };
    repo.compareAndSwapSession = async () => { throw new Error('database unavailable'); };
    const result = await processWidgetAction(action(), repo);
    expect(result).toMatchObject({ ok: false, code: 'TEMPORARY_ERROR', session: { version: 0 } });
    expect(published.map((value) => value.version)).toEqual([1, 0]);
    expect(repo.current().version).toBe(0);
    expect(repo.isLocked()).toBe(false);
  });

  it('rejects invalid Telegram identities before accessing the repository', async () => {
    const repo = repositoryFor(session());
    const getSession = vi.fn(repo.getSession);
    repo.getSession = getSession;
    const result = await processWidgetAction({ ...action(), chatId: 0 }, repo);
    expect(result).toMatchObject({ ok: false, code: 'INVALID_CONTEXT' });
    expect(getSession).not.toHaveBeenCalled();
  });

  it('rejects a command for a missing session', async () => {
    const repo = repositoryFor(null);
    expect(await processWidgetAction(action(), repo))
      .toMatchObject({ ok: false, code: 'SESSION_NOT_FOUND' });
  });
});
