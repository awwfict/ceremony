/**
 * Build the Bot API payload for a new Ceremony Widget.
 * Width and height are intentionally omitted: Telegram then uses the full
 * message-bubble width and sizes the widget to its content.
 */
export function buildWidgetOptions({ chatId, html, state }) {
  if (!Number.isSafeInteger(chatId)) {
    throw new TypeError('Invalid Telegram chat id');
  }
  if (typeof html !== 'string' || html.length === 0) {
    throw new TypeError('Widget HTML must be a non-empty string');
  }
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw new TypeError('Widget state must be an object');
  }

  return {
    chat_id: chatId,
    html,
    caption: 'Ceremony · Match-3 茶',
    allow_queries: true,
    chat_data: JSON.stringify(state),
  };
}
