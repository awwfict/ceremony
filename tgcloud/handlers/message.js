import { api, db } from 'sdk';
import { gameSessions } from '../schema.js';
import { createBoard, STARTING_MOVES } from '../lib/match3.js';
import { makeSessionKey } from '../lib/widget-actions.js';
import { WIDGET_HTML } from '../lib/widget-html.js';

export default async function (message) {
  const command = (message.text ?? '').trim().split(/\s+/, 1)[0].split('@')[0];
  if (command !== '/start' && command !== '/play') return;
  if (message.chat?.type !== 'private' || !message.from?.id) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'Ceremony is currently available in a private chat with the bot.',
    });
    return;
  }

  const board = createBoard();
  const initialState = {
    board,
    score: 0,
    moves: STARTING_MOVES,
    version: 0,
    status: 'active',
  };

  const sent = await api.sendWidget({
    chat_id: message.chat.id,
    html: WIDGET_HTML,
    caption: 'Ceremony · Match-3 茶',
    allow_queries: true,
    chat_data: JSON.stringify(initialState),
    width: 0,
    height: 0,
  });

  const messageId = sent?.message_id;
  if (!Number.isSafeInteger(messageId)) {
    console.error('sendWidget did not return a message_id');
    return;
  }

  const identity = { chatId: message.chat.id, messageId };
  await db.insert(gameSessions).values({
    sessionKey: makeSessionKey(identity),
    telegramUserId: message.from.id,
    chatId: identity.chatId,
    messageId: identity.messageId,
    board,
    score: 0,
    moves: STARTING_MOVES,
    version: 0,
    status: 'active',
    updatedAt: new Date(),
  }).run();
}
