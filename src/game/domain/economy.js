import { removeFromBasket } from './basket.js';

const validId = (value) => typeof value === 'string' && value.length > 0 && value.length <= 128;
const validQuantity = (value) => Number.isSafeInteger(value) && value > 0;
const validCoins = (value) => Number.isSafeInteger(value) && value >= 0;

/**
 * Sell finished tea directly. The game configuration supplies the unit price;
 * this module does not invent a valuation formula.
 */
export function sellFinishedTea(basket, { teaItemId, quantity, unitPrice, coins }) {
  if (
    !validId(teaItemId) ||
    !validQuantity(quantity) ||
    !Number.isSafeInteger(unitPrice) || unitPrice < 0 ||
    !validCoins(coins)
  ) {
    return { ok: false, code: 'INVALID_INPUT' };
  }

  const totalEarned = unitPrice * quantity;
  const nextCoins = coins + totalEarned;
  if (!Number.isSafeInteger(totalEarned) || !Number.isSafeInteger(nextCoins)) {
    return { ok: false, code: 'INVALID_INPUT' };
  }

  const removed = removeFromBasket(basket, {
    itemId: teaItemId,
    stage: 'finished_tea',
    quantity,
  });
  if (!removed.ok) return removed;

  return {
    ok: true,
    basket: removed.basket,
    coins: nextCoins,
    totalEarned,
  };
}
