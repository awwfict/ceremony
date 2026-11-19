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

describe('widget action payload', () => {
  it('accepts only compact versioned horizontal-swap commands', () => {
    expect(parseWidgetAction('swap:2:3:14')).toEqual({
      type: 'swap', from: 2, to: 3, version: 14,
    });
    for (const value of ['', 'swap:2:3', 'swap:2:3:-1', 'score:999', 'x'.repeat(65), 42]) {
      expect(parseWidgetAction(value)).toBeNull();
    }
  });
});

describe('authoritative widget action processing', () => {
  it('commits one valid move and increments the session version', async () => {
    const repo = repositoryFor(session());
    const result = await processWidgetAction({
      userId: 7, chatId: 100, messageId: 200, data: 'swap:2:3:0',
    }, repo);
    expect(result.ok).toBe(true);
    expect(result.session.version).toBe(1);
    expect(result.session.moves).toBe(19);
    expect(result.session.score).toBeGreaterThanOrEqual(30);
    expect(result.session.board).toHaveLength(BOARD_WIDTH * 7);
  });

  it('does not let another Telegram user access the session', async () => {
    const repo = repositoryFor(session());
    const result = await processWidgetAction({
      userId: 8, chatId: 100, messageId: 200, data: 'swap:2:3:0',
    }, repo);
    expect(result).toMatchObject({ ok: false, code: 'NOT_YOUR_SESSION' });
    expect(repo.current().version).toBe(0);
  });

  it('rejects a replay or stale board version without consuming another move', async () => {
    const repo = repositoryFor(session());
    const input = { userId: 7, chatId: 100, messageId: 200, data: 'swap:2:3:0' };
    const first = await processWidgetAction(input, repo);
    const replay = await processWidgetAction(input, repo);
    expect(first.ok).toBe(true);
    expect(replay).toMatchObject({ ok: false, code: 'STALE_STATE' });
    expect(repo.current().version).toBe(1);
    expect(repo.current().moves).toBe(19);
  });

  it('publishes the new Widget state before committing the move', async () => {
    const repo = repositoryFor(session());
    const order = [];
    repo.publishSession = async () => { order.push('publish'); };
    const compareAndSwap = repo.compareAndSwapSession;
    repo.compareAndSwapSession = async (...args) => {
      order.push('commit');
      return compareAndSwap(...args);
    };
    const result = await processWidgetAction({
      userId: 7, chatId: 100, messageId: 200, data: 'swap:2:3:0',
    }, repo);
    expect(result.ok).toBe(true);
    expect(order).toEqual(['publish', 'commit']);
  });

  it('does not consume a move when publishing the Widget state fails', async () => {
    const repo = repositoryFor(session());
    repo.publishSession = async () => { throw new Error('Telegram edit failed'); };
    await expect(processWidgetAction({
      userId: 7, chatId: 100, messageId: 200, data: 'swap:2:3:0',
    }, repo)).rejects.toThrow('Telegram edit failed');
    expect(repo.current().version).toBe(0);
    expect(repo.current().moves).toBe(20);
  });

  it('rejects a command for a missing session', async () => {
    const repo = repositoryFor(null);
    expect(await processWidgetAction({
      userId: 7, chatId: 100, messageId: 200, data: 'swap:2:3:0',
    }, repo)).toMatchObject({ ok: false, code: 'SESSION_NOT_FOUND' });
  });
});
