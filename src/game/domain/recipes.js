const validId = (value) => typeof value === 'string' && value.length > 0 && value.length <= 128;

/**
 * Recipe identity is the tea base + the multiset of additional ingredients + serving type.
 * Ingredient order, processing route, and ingredient quality are deliberately excluded.
 */
export function getRecipeKey({ baseIngredientId, additionalIngredientIds, teaType }) {
  if (
    !validId(baseIngredientId) ||
    !Array.isArray(additionalIngredientIds) ||
    !additionalIngredientIds.every(validId) ||
    (teaType !== 'hot' && teaType !== 'cold')
  ) {
    throw new TypeError('Invalid recipe descriptor');
  }

  const canonicalIngredients = [...additionalIngredientIds].sort();
  return JSON.stringify([baseIngredientId, canonicalIngredients, teaType]);
}

export function isRecipeDiscovered(recipe, discoveredRecipeKeys) {
  if (!Array.isArray(discoveredRecipeKeys) ||
      !discoveredRecipeKeys.every((key) => typeof key === 'string')) {
    throw new TypeError('Discovered recipe keys must be an array of strings');
  }
  return discoveredRecipeKeys.includes(getRecipeKey(recipe));
}
