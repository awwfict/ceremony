const VALID_STAGES = new Set(['raw', 'processed', 'finished_tea']);
const validId = (value) => typeof value === 'string' && value.length > 0 && value.length <= 128;
const validQuantity = (value) => Number.isSafeInteger(value) && value > 0;

function invalid(code) {
  return { ok: false, code };
}

function validateBasket(basket) {
  if (!basket || typeof basket !== 'object' || !Array.isArray(basket.stacks)) return false;
  const seen = new Set();
  for (const stack of basket.stacks) {
    if (!stack || !validId(stack.itemId) || !VALID_STAGES.has(stack.stage) ||
        !validQuantity(stack.quantity)) return false;
    const key = JSON.stringify([stack.stage, stack.itemId]);
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

/** Add an item to the one shared basket, merging an existing item/stage stack. */
export function addToBasket(basket, { itemId, stage, quantity }) {
  if (!validateBasket(basket) || !validId(itemId) || !VALID_STAGES.has(stage) ||
      !validQuantity(quantity)) {
    return invalid('INVALID_INPUT');
  }

  const index = basket.stacks.findIndex((stack) => stack.itemId === itemId && stack.stage === stage);
  if (index < 0) {
    return {
      ok: true,
      basket: { stacks: [...basket.stacks, { itemId, stage, quantity }] },
    };
  }

  const nextQuantity = basket.stacks[index].quantity + quantity;
  if (!Number.isSafeInteger(nextQuantity)) return invalid('INVALID_INPUT');
  return {
    ok: true,
    basket: {
      stacks: basket.stacks.map((stack, stackIndex) => stackIndex === index
        ? { ...stack, quantity: nextQuantity }
        : stack),
    },
  };
}

/** Remove only available stock; an insufficient basket never becomes negative. */
export function removeFromBasket(basket, { itemId, stage, quantity }) {
  if (!validateBasket(basket) || !validId(itemId) || !VALID_STAGES.has(stage) ||
      !validQuantity(quantity)) {
    return invalid('INVALID_INPUT');
  }

  const index = basket.stacks.findIndex((stack) => stack.itemId === itemId && stack.stage === stage);
  if (index < 0 || basket.stacks[index].quantity < quantity) {
    return invalid('INSUFFICIENT_STOCK');
  }

  const remaining = basket.stacks[index].quantity - quantity;
  return {
    ok: true,
    basket: {
      stacks: remaining === 0
        ? basket.stacks.filter((_, stackIndex) => stackIndex !== index)
        : basket.stacks.map((stack, stackIndex) => stackIndex === index
          ? { ...stack, quantity: remaining }
          : stack),
    },
  };
}

/** Atomically move stock between basket stages or item identities during processing. */
export function transformBasketItem(basket, { fromItemId, fromStage, toItemId, toStage, quantity }) {
  if (
    !validId(fromItemId) || !VALID_STAGES.has(fromStage) ||
    !validId(toItemId) || !VALID_STAGES.has(toStage) ||
    (fromItemId === toItemId && fromStage === toStage) ||
    !validQuantity(quantity)
  ) {
    return invalid('INVALID_INPUT');
  }

  const removed = removeFromBasket(basket, {
    itemId: fromItemId,
    stage: fromStage,
    quantity,
  });
  if (!removed.ok) return removed;

  const added = addToBasket(removed.basket, {
    itemId: toItemId,
    stage: toStage,
    quantity,
  });
  if (!added.ok) return added;

  return { ok: true, basket: added.basket };
}
