/**
 * Accept only ordinary data queries from the authenticated user in the bot's private chat.
 * Wallet-enabled, signing, transaction, inline, and group queries are outside this game's scope.
 */
export function validateWidgetQuery(query) {
  if (query?.type?.type !== 'data' || query.type.wallet_card) {
    return 'UNSUPPORTED_QUERY_TYPE';
  }

  if (
    !query.chat ||
    query.chat.type !== 'private' ||
    !Number.isSafeInteger(query.from?.id) ||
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
