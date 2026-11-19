import { db } from 'sdk';
import { and, eq, isNull, lt, or } from 'sdk/db';
import { gameSessions } from '../schema.js';
import { registerWidgetSession } from './game-session.js';

export function getActiveTelegramWidgetSession(telegramUserId) {
  if (!Number.isSafeInteger(telegramUserId) || telegramUserId <= 0) {
    throw new TypeError('Invalid Telegram player ID');
  }
  return db.select()
    .from(gameSessions)
    .where(and(
      eq(gameSessions.telegramUserId, telegramUserId),
      eq(gameSessions.status, 'active'),
    ))
    .get();
}

export function registerTelegramWidgetSession(input) {
  return registerWidgetSession(input, {
    insertSession: (session) => db.insert(gameSessions).values(session).run(),

    rebindSession: async (oldKey, userId, expectedVersion, next, now) => {
      const result = await db.update(gameSessions)
        .set({
          sessionKey: next.sessionKey,
          chatId: next.chatId,
          messageId: next.messageId,
          updatedAt: now,
          lockToken: null,
          lockUntil: null,
        })
        .where(and(
          eq(gameSessions.sessionKey, oldKey),
          eq(gameSessions.telegramUserId, userId),
          eq(gameSessions.version, expectedVersion),
          eq(gameSessions.status, 'active'),
          or(isNull(gameSessions.lockToken), lt(gameSessions.lockUntil, now)),
        ))
        .run();
      return result.rowsAffected === 1;
    },

    getActiveSession: getActiveTelegramWidgetSession,
  });
}
