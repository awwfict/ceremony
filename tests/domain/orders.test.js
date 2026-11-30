import { describe, expect, it } from 'vitest';
import { canIssueOrder, completeOrder, selectOrderRecipe } from '../../src/game/domain/orders.js';

const order = (overrides = {}) => ({
  id: 'order-a',
  recipeKey: 'recipe-a',
  status: 'active',
  ...overrides,
});

describe('order selection and cooldown', () => {
  it('selects only from already-discovered recipes', () => {
    expect(selectOrderRecipe(['recipe-a', 'recipe-b'], () => 0.75))
      .toEqual({ ok: true, recipeKey: 'recipe-b' });
    expect(selectOrderRecipe([], () => 0))
      .toMatchObject({ ok: false, code: 'NO_DISCOVERED_RECIPES' });
  });

  it('does not weight duplicate discovered keys as separate recipes', () => {
    expect(selectOrderRecipe(['recipe-a', 'recipe-a', 'recipe-b'], () => 0.75))
      .toEqual({ ok: true, recipeKey: 'recipe-b' });
  });

  it('refuses invalid random sources and malformed recipe lists', () => {
    expect(selectOrderRecipe(['recipe-a'], () => 1))
      .toMatchObject({ ok: false, code: 'INVALID_RANDOM_SOURCE' });
    expect(selectOrderRecipe([''], () => 0))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
  });

  it('never replaces an active order and respects the supplied cooldown', () => {
    expect(canIssueOrder({
      activeOrder: order(), nextOrderAvailableAt: 0, now: 10_000,
    })).toMatchObject({ ok: false, code: 'ORDER_ALREADY_ACTIVE' });

    expect(canIssueOrder({
      activeOrder: null, nextOrderAvailableAt: 20_000, now: 19_999,
    })).toMatchObject({ ok: false, code: 'COOLDOWN', availableAt: 20_000 });

    expect(canIssueOrder({
      activeOrder: null, nextOrderAvailableAt: 20_000, now: 20_000,
    })).toEqual({ ok: true });
  });

  it('completes only the requested tea and returns the configured cooldown boundary', () => {
    expect(completeOrder({
      order: order(), deliveredRecipeKey: 'recipe-a', now: 10_000, cooldownMs: 60_000,
    })).toEqual({
      ok: true,
      completedOrderId: 'order-a',
      completedAt: 10_000,
      nextOrderAvailableAt: 70_000,
    });

    expect(completeOrder({
      order: order(), deliveredRecipeKey: 'recipe-b', now: 10_000, cooldownMs: 60_000,
    })).toMatchObject({ ok: false, code: 'WRONG_TEA' });
    expect(completeOrder({
      order: order({ status: 'completed' }), deliveredRecipeKey: 'recipe-a',
      now: 10_000, cooldownMs: 60_000,
    })).toMatchObject({ ok: false, code: 'ORDER_NOT_ACTIVE' });
  });

  it('requires the order cooldown to be explicitly configured', () => {
    expect(completeOrder({
      order: order(), deliveredRecipeKey: 'recipe-a', now: 10_000,
    })).toMatchObject({ ok: false, code: 'INVALID_INPUT' });
  });
});
