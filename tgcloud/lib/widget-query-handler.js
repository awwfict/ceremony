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

/**
 * Keep Telegram update orchestration independent from the SDK and database.
 * Every query with a usable Telegram query ID receives an answer.
 */
export function createWidgetQueryHandler({
  api,
  validate,
  processAction,
  createRepository,
  logger = console,
}) {
  if (
    !api || typeof api.answerWidgetQuery !== 'function' ||
    typeof validate !== 'function' ||
    typeof processAction !== 'function' ||
    typeof createRepository !== 'function'
  ) {
    throw new TypeError('Invalid Widget query handler dependencies');
  }

  return async function handleWidgetQuery(query) {
    if (!query || typeof query !== 'object' ||
        typeof query.id !== 'string' || query.id.length === 0) {
      return;
    }

    const answer = (data) => api.answerWidgetQuery({
      widget_query_id: query.id,
      data,
    });

    try {
      const validationError = validate(query);
      if (validationError) {
        await answer(JSON.stringify({ ok: false, code: validationError }));
        return;
      }

      const identity = {
        chatId: query.chat.id,
        messageId: query.message_id,
      };
      const result = await processAction({
        userId: query.from.id,
        chatId: identity.chatId,
        messageId: identity.messageId,
        data: query.data,
        queryId: query.id,
      }, createRepository(query, identity));

      await answer(answerData(result));
    } catch (error) {
      logger.error('widget_query failed', error);
      try {
        await answer(JSON.stringify({ ok: false, code: 'TEMPORARY_ERROR' }));
      } catch (answerError) {
        logger.error('Could not answer widget_query', answerError);
      }
    }
  };
}
