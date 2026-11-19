/**
 * Accept ordinary data requests from the authenticated user in the bot's private chat.
 * Telegram omits the optional query type for an ordinary TelegramWidget.request(data).
 * A type is present for wallet signing/transaction flows, which this game does not use.
 */
export function validateWidgetQuery(query) {
  if (
    query?.type !== undefined &&
    (
      !query.type ||
      typeof query.type !== 'object' ||
      query.type.type !== 'data' ||
      query.type.wallet_card
    )
  ) {
    return 'UNSUPPORTED_QUERY_TYPE';
  }

  if (
    !query.chat ||
    query.chat.type !== 'private' ||
    !query.from ||
    query.from.is_bot !== false ||
    !Number.isSafeInteger(query.from.id) ||
    query.from.id <= 0 ||
    !Number.isSafeInteger(query.chat.id) ||
    query.chat.id !== query.from.id ||
    !Number.isSafeInteger(query.message_id) ||
    query.message_id <= 0
  ) {
    return 'UNSUPPORTED_CONTEXT';
  }

  return null;
}
