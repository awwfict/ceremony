import { describe, expect, it } from 'vitest';
import { sellFinishedTea } from '../../src/game/domain/economy.js';

const basket = () => ({
  stacks: [
    { itemId: 'tea-batch-a', stage: 'finished_tea', quantity: 3 },
    { itemId: 'tea-leaf', stage: 'processed', quantity: 2 },
  ],
});

describe('direct tea sales', () => {
  it('sells finished tea using the server-configured unit price', () => {
    const result = sellFinishedTea(basket(), {
      teaItemId: 'tea-batch-a',
      quantity: 2,
      unitPrice: 7,
      coins: 11,
    });

    expect(result).toMatchObject({
      ok: true,
      coins: 25,
      totalEarned: 14,
      basket: {
        stacks: [
          { itemId: 'tea-batch-a', stage: 'finished_tea', quantity: 1 },
          { itemId: 'tea-leaf', stage: 'processed', quantity: 2 },
        ],
      },
    });
  });

  it('does not sell raw or processed ingredients as finished tea', () => {
    expect(sellFinishedTea(basket(), {
      teaItemId: 'tea-leaf', quantity: 1, unitPrice: 7, coins: 11,
    })).toMatchObject({ ok: false, code: 'INSUFFICIENT_STOCK' });
  });

  it('does not change the basket or coins when stock is insufficient', () => {
    const original = basket();
    const result = sellFinishedTea(original, {
      teaItemId: 'tea-batch-a', quantity: 4, unitPrice: 7, coins: 11,
    });

    expect(result).toMatchObject({ ok: false, code: 'INSUFFICIENT_STOCK' });
    expect(original.stacks[0].quantity).toBe(3);
  });

  it('rejects invalid prices, balances, and arithmetic overflow', () => {
    expect(sellFinishedTea(basket(), {
      teaItemId: 'tea-batch-a', quantity: 1, unitPrice: -1, coins: 0,
    })).toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(sellFinishedTea(basket(), {
      teaItemId: 'tea-batch-a', quantity: 1, unitPrice: 1, coins: -1,
    })).toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(sellFinishedTea(basket(), {
      teaItemId: 'tea-batch-a', quantity: 2, unitPrice: Number.MAX_SAFE_INTEGER, coins: 0,
    })).toMatchObject({ ok: false, code: 'INVALID_INPUT' });
  });
});
