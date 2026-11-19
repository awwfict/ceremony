/**
 * Accept only ordinary data queries from a Widget in the bot's private chat.
 * Wallet-signing and transaction query types are outside this game's scope.
 */
export function validateWidgetQuery(query) {
  if (query?.type?.type !== 'data') return 'UNSUPPORTED_QUERY_TYPE';

  if (
    !query.chat ||
    query.chat.type !== 'private' ||
    !Number.isSafeInteger(query.from?.id) ||
    !Number.isSafeInteger(query.chat.id) ||
    !Number.isSafeInteger(query.message_id)
  ) {
    return 'UNSUPPORTED_CONTEXT';
  }

  return null;
}
