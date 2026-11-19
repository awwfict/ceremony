const validKey = (value) => typeof value === 'string' && value.length > 0 && value.length <= 1024;
const validTimestamp = (value) => Number.isSafeInteger(value) && value >= 0;

function invalid(code) {
  return { ok: false, code };
}

/** Select an order only from recipes the player has already discovered. */
export function selectOrderRecipe(discoveredRecipeKeys, random = Math.random) {
  if (!Array.isArray(discoveredRecipeKeys) ||
      !discoveredRecipeKeys.every(validKey) ||
      typeof random !== 'function') {
    return invalid('INVALID_INPUT');
  }
  const available = [...new Set(discoveredRecipeKeys)];
  if (available.length === 0) return invalid('NO_DISCOVERED_RECIPES');

  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    return invalid('INVALID_RANDOM_SOURCE');
  }

  return { ok: true, recipeKey: available[Math.floor(sample * available.length)] };
}

/** Whether another order may be generated; an active order is never replaced. */
export function canIssueOrder({ activeOrder, nextOrderAvailableAt, now }) {
  if (
    (activeOrder !== null && activeOrder !== undefined) ||
    !validTimestamp(nextOrderAvailableAt) ||
    !validTimestamp(now)
  ) {
    return { ok: false, code: activeOrder ? 'ORDER_ALREADY_ACTIVE' : 'INVALID_INPUT' };
  }
  if (now < nextOrderAvailableAt) {
    return { ok: false, code: 'COOLDOWN', availableAt: nextOrderAvailableAt };
  }
  return { ok: true };
}

/**
 * Complete the active order and return its cooldown boundary.
 * The caller supplies the undecided cooldown duration and handles configured rewards.
 */
export function completeOrder({ order, deliveredRecipeKey, now, cooldownMs }) {
  if (
    !order || typeof order !== 'object' ||
    !validKey(order.id) || !validKey(order.recipeKey) ||
    !validTimestamp(now) ||
    !Number.isSafeInteger(cooldownMs) || cooldownMs <= 0
  ) {
    return invalid('INVALID_INPUT');
  }
  if (order.status !== 'active') return invalid('ORDER_NOT_ACTIVE');
  if (!validKey(deliveredRecipeKey) || deliveredRecipeKey !== order.recipeKey) {
    return invalid('WRONG_TEA');
  }

  const nextOrderAvailableAt = now + cooldownMs;
  if (!Number.isSafeInteger(nextOrderAvailableAt)) return invalid('INVALID_INPUT');

  return {
    ok: true,
    completedOrderId: order.id,
    completedAt: now,
    nextOrderAvailableAt,
  };
}
