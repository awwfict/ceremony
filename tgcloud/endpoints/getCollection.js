import { EndpointError } from 'sdk';
import { ensureTelegramPlayer } from '../lib/player-profile-db.js';
import { listTelegramPlayerRecipes } from '../lib/player-recipes-db.js';

/**
 * Return only the authenticated player's discovered recipe collection.
 * The caller cannot select another Telegram account through request input.
 */
export default async function (_input, ctx) {
  const user = ctx?.initData?.user;
  if (!user) {
    throw new EndpointError('Open Ceremony from Telegram to continue.', {
      code: 'TELEGRAM_AUTH_REQUIRED',
    });
  }

  const profile = await ensureTelegramPlayer(user);
  const rows = await listTelegramPlayerRecipes(profile.telegramUserId);
  const recipes = rows.map((row) => ({
    recipeKey: row.recipeKey,
    baseIngredientId: row.baseIngredientId,
    additionalIngredientIds: row.additionalIngredientIds,
    teaType: row.teaType,
    discoveredAt: row.discoveredAt,
  }));
  return { recipes };
}
