import { describe, expect, it, vi } from 'vitest';
import { registerWidgetSession } from '../../tgcloud/lib/game-session.js';

const board = () => Array.from({ length: 56 }, (_, index) => index % 6);
const now = () => new Date('2026-11-19T08:00:00Z');

function activeSession(overrides = {}) {
  return {
    sessionKey: '123:10',
    telegramUserId: 123,
    chatId: 123,
    messageId: 10,
    board: board(),
    score: 42,
    moves: 7,
    version: 4,
    status: 'active',
    updatedAt: now(),
    lockToken: null,
    lockUntil: null,
    ...overrides,
  };
}

function memoryRepository(initial = null) {
  let current = initial;
  return {
    getActiveSession: vi.fn(async () => current),
    insertSession: vi.fn(async (session) => {
      if (current) throw new Error('UNIQUE constraint failed: active player session');
      current = session;
    }),
    rebindSession: vi.fn(async (oldKey, userId, version, next, timestamp) => {
      if (!current || current.sessionKey !== oldKey ||
          current.telegramUserId !== userId || current.version !== version) return false;
      if (current.lockToken &&
          (!(current.lockUntil instanceof Date) || current.lockUntil > timestamp)) return false;
      current = next;
      return true;
    }),
    current: () => current,
  };
}

describe('single active Match-3 Widget session', () => {
  it('creates a new run only when no active run exists', async () => {
    const repository = memoryRepository();
    const initialState = {
      board: board(), score: 0, moves: 13, version: 0, status: 'active',
    };
    const result = await registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 20,
      activeSession: null, initialState, now: now(),
    }, repository);

    expect(result).toMatchObject({
      ok: true,
      created: true,
      session: {
        sessionKey: '123:20',
        telegramUserId: 123,
        moves: 13,
        version: 0,
        status: 'active',
      },
    });
    expect(repository.insertSession).toHaveBeenCalledOnce();
  });

  it('rebinds an existing run to a new Widget message without resetting it', async () => {
    const previous = activeSession();
    const repository = memoryRepository(previous);
    const result = await registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 21,
      activeSession: previous, initialState: null, now: now(),
    }, repository);

    expect(result).toMatchObject({
      ok: true,
      created: false,
      previous: { messageId: 10, score: 42, moves: 7, version: 4 },
      session: {
        sessionKey: '123:21',
        messageId: 21,
        score: 42,
        moves: 7,
        version: 4,
      },
    });
    expect(repository.insertSession).not.toHaveBeenCalled();
    expect(repository.current().board).toEqual(previous.board);
  });

  it('does not rebind a session while a move lease is still active', async () => {
    const previous = activeSession({
      lockToken: 'query-a',
      lockUntil: new Date(now().getTime() + 10_000),
    });
    const repository = memoryRepository(previous);
    const result = await registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 21,
      activeSession: previous, initialState: null, now: now(),
    }, repository);

    expect(result).toEqual({ ok: false, code: 'SESSION_BUSY' });
    expect(repository.rebindSession).not.toHaveBeenCalled();
  });

  it('allows rebinding after an expired lease', async () => {
    const previous = activeSession({
      lockToken: 'query-old',
      lockUntil: new Date(now().getTime() - 1),
    });
    const repository = memoryRepository(previous);
    const result = await registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 21,
      activeSession: previous, initialState: null, now: now(),
    }, repository);

    expect(result.ok).toBe(true);
    expect(repository.current().lockToken).toBeNull();
  });

  it('rejects an active session whose stored message identity is inconsistent', async () => {
    const previous = activeSession({ sessionKey: '123:999' });
    const repository = memoryRepository(previous);
    const result = await registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 21,
      activeSession: previous, initialState: null, now: now(),
    }, repository);
    expect(result).toEqual({ ok: false, code: 'INVALID_ACTIVE_SESSION' });
  });

  it('rejects a stale rebind if the active session changed concurrently', async () => {
    const previous = activeSession();
    const repository = memoryRepository(activeSession({ version: 5 }));
    const result = await registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 21,
      activeSession: previous, initialState: null, now: now(),
    }, repository);

    expect(result).toEqual({ ok: false, code: 'STALE_STATE' });
  });

  it('prevents a concurrent second active run', async () => {
    const repository = memoryRepository();
    const input = {
      telegramUserId: 123, chatId: 123, activeSession: null,
      initialState: { board: board(), score: 0, moves: 13, version: 0, status: 'active' },
      now: now(),
    };
    const first = await registerWidgetSession({ ...input, messageId: 20 }, repository);
    const second = await registerWidgetSession({ ...input, messageId: 21 }, repository);

    expect(first.ok).toBe(true);
    expect(second).toMatchObject({ ok: false, code: 'SESSION_ALREADY_ACTIVE' });
    expect(repository.current().messageId).toBe(20);
  });

  it('rejects board tiles outside the current location pool', async () => {
    const repository = memoryRepository();
    const invalidBoard = board();
    invalidBoard[0] = 999;
    const result = await registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 20,
      activeSession: null,
      initialState: { board: invalidBoard, score: 0, moves: 13, version: 0, status: 'active' },
    }, repository);
    expect(result).toThrow;
  });

  it('rejects invalid initial state and player identity', async () => {
    const repository = memoryRepository();
    await expect(registerWidgetSession({
      telegramUserId: 0, chatId: 123, messageId: 20,
      activeSession: null,
      initialState: { board: board(), score: 0, moves: 13, version: 0, status: 'active' },
    }, repository)).rejects.toThrow(TypeError);

    await expect(registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 20,
      activeSession: null,
      initialState: { board: [], score: 0, moves: 13, version: 0, status: 'active' },
    }, repository)).rejects.toThrow(TypeError);
    await expect(registerWidgetSession({
      telegramUserId: 123, chatId: 123, messageId: 20,
      activeSession: null,
      initialState: { board: board(), score: 0, moves: 0, version: 0, status: 'active' },
    }, repository)).rejects.toThrow(TypeError);
  });
});
