import { db } from 'sdk';
import { and, eq } from 'sdk/db';
import { discoveredRecipes } from '../schema.js';
import { discoverRecipeForPlayer } from './player-recipes.js';

export function discoverTelegramRecipe(telegramUserId, recipe) {
  return discoverRecipeForPlayer({ telegramUserId, recipe }, {
    get: (userId, recipeKey) => db.select()
      .from(discoveredRecipes)
      .where(and(
        eq(discoveredRecipes.telegramUserId, userId),
        eq(discoveredRecipes.recipeKey, recipeKey),
      ))
      .get(),

    insert: (record) => db.insert(discoveredRecipes).values(record).run(),
  });
}

export function listTelegramPlayerRecipes(telegramUserId) {
  if (!Number.isSafeInteger(telegramUserId) || telegramUserId <= 0) {
    throw new TypeError('Invalid Telegram player ID');
  }
  return db.select()
    .from(discoveredRecipes)
    .where(eq(discoveredRecipes.telegramUserId, telegramUserId))
    .all();
}
