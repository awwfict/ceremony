import { describe, expect, it } from 'vitest';
import { addToBasket, removeFromBasket, transformBasketItem } from '../../src/game/domain/basket.js';

const empty = () => ({ stacks: [] });
const basket = () => ({
  stacks: [
    { itemId: 'leaf-a', stage: 'raw', quantity: 3 },
    { itemId: 'berry-a', stage: 'processed', quantity: 2 },
  ],
});

describe('shared basket inventory', () => {
  it('stores raw, processed, and finished tea in the same basket', () => {
    const raw = addToBasket(empty(), { itemId: 'leaf-a', stage: 'raw', quantity: 2 });
    const processed = addToBasket(raw.basket, { itemId: 'leaf-a', stage: 'processed', quantity: 1 });
    const finished = addToBasket(processed.basket, {
      itemId: 'tea-a', stage: 'finished_tea', quantity: 1,
    });

    expect(finished.basket.stacks).toEqual([
      { itemId: 'leaf-a', stage: 'raw', quantity: 2 },
      { itemId: 'leaf-a', stage: 'processed', quantity: 1 },
      { itemId: 'tea-a', stage: 'finished_tea', quantity: 1 },
    ]);
  });

  it('merges matching item and stage stacks without merging different stages', () => {
    const first = addToBasket(empty(), { itemId: 'leaf-a', stage: 'raw', quantity: 2 });
    const second = addToBasket(first.basket, { itemId: 'leaf-a', stage: 'raw', quantity: 3 });
    const third = addToBasket(second.basket, { itemId: 'leaf-a', stage: 'processed', quantity: 1 });

    expect(third.basket.stacks).toEqual([
      { itemId: 'leaf-a', stage: 'raw', quantity: 5 },
      { itemId: 'leaf-a', stage: 'processed', quantity: 1 },
    ]);
  });

  it('removes exact stock and deletes an empty stack', () => {
    const removed = removeFromBasket(basket(), {
      itemId: 'leaf-a', stage: 'raw', quantity: 3,
    });
    expect(removed.basket.stacks).toEqual([
      { itemId: 'berry-a', stage: 'processed', quantity: 2 },
    ]);
  });

  it('rejects insufficient stock without changing the basket', () => {
    const current = basket();
    expect(removeFromBasket(current, {
      itemId: 'leaf-a', stage: 'raw', quantity: 4,
    })).toMatchObject({ ok: false, code: 'INSUFFICIENT_STOCK' });
    expect(current.stacks[0].quantity).toBe(3);
  });

  it('transforms ingredients atomically between basket stages', () => {
    const result = transformBasketItem(basket(), {
      fromItemId: 'leaf-a',
      fromStage: 'raw',
      toItemId: 'leaf-a',
      toStage: 'processed',
      quantity: 2,
    });
    expect(result).toMatchObject({
      ok: true,
      basket: {
        stacks: [
          { itemId: 'leaf-a', stage: 'raw', quantity: 1 },
          { itemId: 'berry-a', stage: 'processed', quantity: 2 },
          { itemId: 'leaf-a', stage: 'processed', quantity: 2 },
        ],
      },
    });
  });

  it('does not partially transform when the source stock is insufficient', () => {
    const current = basket();
    const result = transformBasketItem(current, {
      fromItemId: 'leaf-a',
      fromStage: 'raw',
      toItemId: 'leaf-a',
      toStage: 'processed',
      quantity: 4,
    });
    expect(result).toMatchObject({ ok: false, code: 'INSUFFICIENT_STOCK' });
    expect(current.stacks[0].quantity).toBe(3);
  });

  it('rejects invalid stages, quantities, and duplicate stack state', () => {
    expect(addToBasket(empty(), { itemId: 'leaf-a', stage: 'seed', quantity: 1 }))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(addToBasket(empty(), { itemId: 'leaf-a', stage: 'raw', quantity: 0 }))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(removeFromBasket({
      stacks: [
        { itemId: 'leaf-a', stage: 'raw', quantity: 1 },
        { itemId: 'leaf-a', stage: 'raw', quantity: 2 },
      ],
    }, { itemId: 'leaf-a', stage: 'raw', quantity: 1 }))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
  });
});
