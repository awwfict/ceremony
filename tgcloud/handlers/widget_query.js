import { api, db } from 'sdk';
import { and, eq, isNull, lt, or } from 'sdk/db';
import { gameSessions } from '../schema.js';
import { processWidgetAction, SESSION_LOCK_TTL_MS } from '../lib/widget-actions.js';
import { validateWidgetQuery } from '../lib/widget-query-validation.js';
import { createWidgetQueryHandler } from '../lib/widget-query-handler.js';

function widgetState(session) {
  return JSON.stringify({
    board: session.board,
    score: session.score,
    moves: session.moves,
    version: session.version,
    status: session.status,
  });
}

function createRepository(query, identity) {
  return {
    getSession: (key) => db.select()
      .from(gameSessions)
      .where(eq(gameSessions.sessionKey, key))
      .get(),

    publishSession: async (session) => {
      try {
        await api.editMessageWidgetData({
          chat_id: identity.chatId,
          message_id: identity.messageId,
          chat_data: widgetState(session),
        });
      } catch (error) {
        // Telegram reports an unchanged projection as a 400 error. The docs
        // explicitly say to treat this no-op as success, not as a sync failure.
        if (error?.code === 400 && /message is not modified/i.test(error.description ?? '')) {
          return;
        }
        console.warn('Could not sync Telegram Widget state', error);
        throw error;
      }
    },

    acquireSessionLock: async (key, expectedVersion, token) => {
      const now = new Date();
      const lock = await db.update(gameSessions)
        .set({
          lockToken: token,
          lockUntil: new Date(Date.now() + SESSION_LOCK_TTL_MS),
        })
        .where(and(
          eq(gameSessions.sessionKey, key),
          eq(gameSessions.telegramUserId, query.from.id),
          eq(gameSessions.version, expectedVersion),
          or(isNull(gameSessions.lockToken), lt(gameSessions.lockUntil, now)),
        ))
        .run();
      return lock.rowsAffected === 1;
    },

    releaseSessionLock: async (key, token) => {
      await db.update(gameSessions)
        .set({ lockToken: null, lockUntil: null })
        .where(and(
          eq(gameSessions.sessionKey, key),
          eq(gameSessions.lockToken, token),
        ))
        .run();
    },

    compareAndSwapSession: async (key, expectedVersion, token, next) => {
      const write = await db.update(gameSessions)
        .set({
          board: next.board,
          score: next.score,
          moves: next.moves,
          version: next.version,
          status: next.status,
          updatedAt: new Date(),
          lockToken: null,
          lockUntil: null,
        })
        .where(and(
          eq(gameSessions.sessionKey, key),
          eq(gameSessions.telegramUserId, query.from.id),
          eq(gameSessions.version, expectedVersion),
          eq(gameSessions.lockToken, token),
        ))
        .run();
      return write.rowsAffected === 1;
    },
  };
}

export default createWidgetQueryHandler({
  api,
  validate: validateWidgetQuery,
  processAction: processWidgetAction,
  createRepository,
});
