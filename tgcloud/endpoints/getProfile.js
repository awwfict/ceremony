import { ensureTelegramPlayer } from '../lib/player-profile-db.js';

/**
 * Telegram Serverless validates Mini App initData before invoking endpoints.
 * ctx.initData.user is the authenticated caller; input is intentionally ignored.
 */
export default async function (_input, ctx) {
  const user = ctx?.initData?.user;
  if (!user) {
    const { EndpointError } = await import('sdk');
    throw new EndpointError('Open Ceremony from Telegram to continue.', {
      code: 'TELEGRAM_AUTH_REQUIRED',
    });
  }

  const profile = await ensureTelegramPlayer(user);
  return {
    telegramUserId: profile.telegramUserId,
    firstName: profile.firstName,
    lastName: profile.lastName,
    username: profile.username,
    languageCode: profile.languageCode,
    createdAt: profile.createdAt,
  };
}
