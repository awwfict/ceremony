import { describe, expect, it } from 'vitest';
import { processWidgetAction, parseWidgetAction } from './widget-actions.js';
import { BOARD_WIDTH } from './match3.js';

const board = Array.from({ length: 56 }, (_, i) => i % 6);
board[0] = 0; board[1] = 0; board[2] = 1; board[3] = 0;

function repositoryFor(session) {
  let current = structuredClone(session);
  return {
    getSession: async () => structuredClone(current),
    compareAndSwapSession: async (_key, version, next) => {
      if (current.version !== version) return false;
      current = structuredClone(next);
      return true;
    },
    current: () => current,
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
});

const action = () => ({
  userId: 7, chatId: 100, messageId: 200, data: 'swap:2:3:0',
});

describe('widget action payload', () => {
  it('accepts only compact versioned horizontal-swap commands', () => {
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
  });

  it('does not let another Telegram user request a session sync', async () => {
    const repo = repositoryFor(session());
    const result = await processWidgetAction({ ...action(), userId: 8, data: 'sync' }, repo);
    expect(result).toMatchObject({ ok: false, code: 'NOT_YOUR_SESSION' });
  });

  it('commits one valid move and increments the session version', async () => {
    const repo = repositoryFor(session());
    const result = await processWidgetAction(action(), repo);
    expect(result.ok).toBe(true);
    expect(result.session.version).toBe(1);
    expect(result.session.moves).toBe(19);
    expect(result.session.score).toBeGreaterThanOrEqual(30);
    expect(result.session.board).toHaveLength(BOARD_WIDTH * 7);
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

  it('commits the database state before publishing the Widget projection', async () => {
    const repo = repositoryFor(session());
    const order = [];
    repo.publishSession = async () => { order.push('publish'); };
    const compareAndSwap = repo.compareAndSwapSession;
    repo.compareAndSwapSession = async (...args) => {
      order.push('commit');
      return compareAndSwap(...args);
    };
    const result = await processWidgetAction(action(), repo);
    expect(result.ok).toBe(true);
    expect(order).toEqual(['commit', 'publish']);
  });

  it('keeps a committed move when Telegram display synchronization fails', async () => {
    const repo = repositoryFor(session());
    repo.publishSession = async () => { throw new Error('Telegram edit failed'); };
    const result = await processWidgetAction(action(), repo);
    expect(result).toMatchObject({ ok: true, code: 'OK', syncPending: true });
    expect(result.session.version).toBe(1);
    expect(repo.current().version).toBe(1);
    expect(repo.current().moves).toBe(19);
  });

  it('rejects two concurrent actions for the same version after only one commit', async () => {
    const repo = repositoryFor(session());
    const results = await Promise.all([
      processWidgetAction(action(), repo),
      processWidgetAction(action(), repo),
    ]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.filter((result) => result.code === 'STALE_STATE')).toHaveLength(1);
    expect(repo.current().version).toBe(1);
    expect(repo.current().moves).toBe(19);
  });

  it('rejects a command for a missing session', async () => {
    const repo = repositoryFor(null);
    expect(await processWidgetAction(action(), repo))
      .toMatchObject({ ok: false, code: 'SESSION_NOT_FOUND' });
  });
});
