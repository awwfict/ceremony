import { describe, expect, it, vi } from 'vitest';
import {
  compareAndSwapPlayerGameState,
  initializePlayerGameState,
} from '../../tgcloud/lib/player-game-state.js';

function memoryRepository() {
  const rows = new Map();
  return {
    rows,
    get: vi.fn(async (userId) => rows.get(userId) ?? null),
    insert: vi.fn(async (record) => {
      if (rows.has(record.telegramUserId)) throw new Error('UNIQUE constraint failed');
      rows.set(record.telegramUserId, record);
    }),
    compareAndSwap: vi.fn(async (userId, expectedVersion, state, version, updatedAt) => {
      const current = rows.get(userId);
      if (!current || current.version !== expectedVersion) return false;
      rows.set(userId, { ...current, state, version, updatedAt });
      return true;
    }),
  };
}

describe('canonical player game state', () => {
  it('initializes only from an explicit state and starts at version zero', async () => {
    const repository = memoryRepository();
    const result = await initializePlayerGameState({
      telegramUserId: 123,
      state: { garden: { beds: [] }, basket: { stacks: [] } },
      now: new Date('2026-11-19T08:00:00Z'),
    }, repository);

    expect(result.created).toBe(true);
    expect(result.state).toMatchObject({
      telegramUserId: 123,
      version: 0,
      state: { garden: { beds: [] }, basket: { stacks: [] } },
    });
  });

  it('does not overwrite an existing player state on reinitialization', async () => {
    const repository = memoryRepository();
    await initializePlayerGameState({ telegramUserId: 123, state: { coins: 5 } }, repository);
    const result = await initializePlayerGameState({
      telegramUserId: 123, state: { coins: 999 },
    }, repository);

    expect(result.created).toBe(false);
    expect(result.state.state).toEqual({ coins: 5 });
    expect(repository.insert).toHaveBeenCalledOnce();
  });

  it('recovers concurrent initialization through the unique player key', async () => {
    const repository = memoryRepository();
    const results = await Promise.all([
      initializePlayerGameState({ telegramUserId: 123, state: { coins: 5 } }, repository),
      initializePlayerGameState({ telegramUserId: 123, state: { coins: 5 } }, repository),
    ]);

    expect(results.filter((result) => result.created)).toHaveLength(1);
    expect(repository.rows.size).toBe(1);
  });

  it('updates state only when the expected version matches', async () => {
    const repository = memoryRepository();
    await initializePlayerGameState({ telegramUserId: 123, state: { coins: 5 } }, repository);
    const result = await compareAndSwapPlayerGameState({
      telegramUserId: 123,
      expectedVersion: 0,
      state: { coins: 8 },
      now: new Date('2026-11-19T08:01:00Z'),
    }, repository);

    expect(result).toMatchObject({ ok: true, version: 1, state: { coins: 8 } });
    expect(repository.rows.get(123).version).toBe(1);
  });

  it('rejects stale writes and returns the current authoritative state', async () => {
    const repository = memoryRepository();
    await initializePlayerGameState({ telegramUserId: 123, state: { coins: 5 } }, repository);
    await compareAndSwapPlayerGameState({
      telegramUserId: 123, expectedVersion: 0, state: { coins: 8 },
    }, repository);

    const stale = await compareAndSwapPlayerGameState({
      telegramUserId: 123, expectedVersion: 0, state: { coins: 999 },
    }, repository);
    expect(stale).toMatchObject({
      ok: false,
      code: 'STALE_STATE',
      current: { version: 1, state: { coins: 8 } },
    });
  });

  it('reports missing state and rejects invalid identity or non-JSON state', async () => {
    const repository = memoryRepository();
    const missing = await compareAndSwapPlayerGameState({
      telegramUserId: 123, expectedVersion: 0, state: {},
    }, repository);
    expect(missing).toMatchObject({ ok: false, code: 'STATE_NOT_FOUND' });

    await expect(initializePlayerGameState({
      telegramUserId: 0, state: {},
    }, repository)).rejects.toThrow(TypeError);
    const circular = {};
    circular.self = circular;
    await expect(initializePlayerGameState({
      telegramUserId: 123, state: circular,
    }, repository)).rejects.toThrow(TypeError);
  });

  it('does not accept stale or invalid versions', async () => {
    const repository = memoryRepository();
    await expect(compareAndSwapPlayerGameState({
      telegramUserId: 123, expectedVersion: -1, state: {},
    }, repository)).rejects.toThrow(TypeError);
  });
});
