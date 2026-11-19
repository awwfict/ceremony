import { api, db } from 'sdk';
import { and, eq } from 'sdk/db';
import { gameSessions } from '../schema.js';
import { makeSessionKey, processWidgetAction } from '../lib/widget-actions.js';

function widgetState(session) {
  return JSON.stringify({
    board: session.board,
    score: session.score,
    moves: session.moves,
    version: session.version,
    status: session.status,
  });
}

function answerData(result) {
  return JSON.stringify({
    ok: result.ok,
    code: result.code,
    state: result.session ? {
      board: result.session.board,
      score: result.session.score,
      moves: result.session.moves,
      version: result.session.version,
      status: result.session.status,
    } : null,
  });
}

export default async function (query) {
  if (!query?.id) return;

  const answer = (data) => api.answerWidgetQuery({
    widget_query_id: query.id,
    data,
  });

  try {
    if (
      !query.chat ||
      query.chat.type !== 'private' ||
      !Number.isSafeInteger(query.from?.id) ||
      !Number.isSafeInteger(query.chat.id) ||
      !Number.isSafeInteger(query.message_id)
    ) {
      await answer(JSON.stringify({ ok: false, code: 'UNSUPPORTED_CONTEXT' }));
      return;
    }

    const identity = {
      chatId: query.chat.id,
      messageId: query.message_id,
    };
    const sessionKey = makeSessionKey(identity);

    const result = await processWidgetAction({
      userId: query.from.id,
      chatId: identity.chatId,
      messageId: identity.messageId,
      data: query.data,
    }, {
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

      compareAndSwapSession: async (key, expectedVersion, next) => {
        const write = await db.update(gameSessions)
          .set({
            board: next.board,
            score: next.score,
            moves: next.moves,
            version: next.version,
            status: next.status,
            updatedAt: new Date(),
          })
          .where(and(
            eq(gameSessions.sessionKey, key),
            eq(gameSessions.telegramUserId, query.from.id),
            eq(gameSessions.version, expectedVersion),
          ))
          .run();
        return write.rowsAffected === 1;
      },
    });

    await answer(answerData(result));
  } catch (error) {
    console.error('widget_query failed', error);
    try {
      await answer(JSON.stringify({ ok: false, code: 'TEMPORARY_ERROR' }));
    } catch (answerError) {
      console.error('Could not answer widget_query', answerError);
    }
  }
}
