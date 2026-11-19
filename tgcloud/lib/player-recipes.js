import { getRecipeKey } from './recipes.js';

const validPlayerId = (value) => Number.isSafeInteger(value) && value > 0;

/**
 * Persist a newly discovered recipe exactly once for a Telegram player.
 * The repository is injected so this rule can be tested without the platform SDK.
 */
export async function discoverRecipeForPlayer({ telegramUserId, recipe, now = new Date() }, repository) {
  if (
    !validPlayerId(telegramUserId) ||
    !(now instanceof Date) || !Number.isFinite(now.getTime()) ||
    !repository || typeof repository.get !== 'function' ||
    typeof repository.insert !== 'function'
  ) {
    throw new TypeError('Invalid recipe discovery request');
  }

  const recipeKey = getRecipeKey(recipe);
  const existing = await repository.get(telegramUserId, recipeKey);
  if (existing) return { discovered: false, recipe: existing };

  const record = {
    telegramUserId,
    recipeKey,
    baseIngredientId: recipe.baseIngredientId,
    additionalIngredientIds: [...recipe.additionalIngredientIds].sort(),
    teaType: recipe.teaType,
    discoveredAt: now,
  };

  try {
    await repository.insert(record);
    return { discovered: true, recipe: record };
  } catch (error) {
    // A unique player/recipe index resolves concurrent first discoveries.
    const winner = await repository.get(telegramUserId, recipeKey);
    if (winner) return { discovered: false, recipe: winner };
    throw error;
  }
}
