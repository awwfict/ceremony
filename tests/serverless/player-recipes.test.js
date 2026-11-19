import { describe, expect, it, vi } from 'vitest';
import { discoverRecipeForPlayer } from '../../tgcloud/lib/player-recipes.js';

const recipe = (overrides = {}) => ({
  baseIngredientId: 'tea-base',
  additionalIngredientIds: ['flower', 'berry'],
  teaType: 'hot',
  ...overrides,
});

function memoryRepository() {
  const rows = new Map();
  return {
    get: vi.fn(async (userId, recipeKey) => rows.get(`${userId}:${recipeKey}`) ?? null),
    insert: vi.fn(async (record) => {
      const key = `${record.telegramUserId}:${record.recipeKey}`;
      if (rows.has(key)) throw new Error('UNIQUE constraint failed');
      rows.set(key, record);
    }),
    rows,
  };
}

describe('persistent recipe discovery service', () => {
  it('stores a newly discovered recipe for the authenticated player', async () => {
    const repository = memoryRepository();
    const now = new Date('2026-11-19T08:00:00Z');
    const result = await discoverRecipeForPlayer({
      telegramUserId: 123,
      recipe: recipe(),
      now,
    }, repository);

    expect(result.discovered).toBe(true);
    expect(result.recipe).toMatchObject({
      telegramUserId: 123,
      baseIngredientId: 'tea-base',
      additionalIngredientIds: ['berry', 'flower'],
      teaType: 'hot',
      discoveredAt: now,
    });
    expect(repository.insert).toHaveBeenCalledOnce();
  });

  it('does not create duplicate entries for the same recipe', async () => {
    const repository = memoryRepository();
    const input = { telegramUserId: 123, recipe: recipe() };
    const first = await discoverRecipeForPlayer(input, repository);
    const second = await discoverRecipeForPlayer(input, repository);

    expect(first.discovered).toBe(true);
    expect(second.discovered).toBe(false);
    expect(repository.insert).toHaveBeenCalledOnce();
  });

  it('keeps hot and cold variants separate and isolates players', async () => {
    const repository = memoryRepository();
    await discoverRecipeForPlayer({ telegramUserId: 123, recipe: recipe() }, repository);
    const cold = await discoverRecipeForPlayer({
      telegramUserId: 123, recipe: recipe({ teaType: 'cold' }),
    }, repository);
    const otherPlayer = await discoverRecipeForPlayer({
      telegramUserId: 456, recipe: recipe(),
    }, repository);

    expect(cold.discovered).toBe(true);
    expect(otherPlayer.discovered).toBe(true);
    expect(repository.rows.size).toBe(3);
  });

  it('recovers a concurrent insert through the unique player/recipe key', async () => {
    const repository = memoryRepository();
    const input = { telegramUserId: 123, recipe: recipe() };
    const results = await Promise.all([
      discoverRecipeForPlayer(input, repository),
      discoverRecipeForPlayer(input, repository),
    ]);

    expect(results.filter((result) => result.discovered)).toHaveLength(1);
    expect(repository.rows.size).toBe(1);
  });

  it('rejects invalid player identity and discovery timestamps', async () => {
    const repository = memoryRepository();
    await expect(discoverRecipeForPlayer({
      telegramUserId: 0, recipe: recipe(),
    }, repository)).rejects.toThrow(TypeError);
    await expect(discoverRecipeForPlayer({
      telegramUserId: 123, recipe: recipe(), now: new Date('invalid'),
    }, repository)).rejects.toThrow(TypeError);
  });
});
