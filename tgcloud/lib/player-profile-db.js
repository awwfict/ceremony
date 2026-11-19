import { db } from 'sdk';
import { eq } from 'sdk/db';
import { players } from '../schema.js';
import { ensurePlayerProfile } from './player-profile.js';

export function ensureTelegramPlayer(user) {
  return ensurePlayerProfile(user, {
    get: (telegramUserId) => db.select()
      .from(players)
      .where(eq(players.telegramUserId, telegramUserId))
      .get(),

    insert: (profile) => db.insert(players).values(profile).run(),

    update: (telegramUserId, changes) => db.update(players)
      .set(changes)
      .where(eq(players.telegramUserId, telegramUserId))
      .run(),
  });
}
