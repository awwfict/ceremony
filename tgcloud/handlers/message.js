import { api, db } from 'sdk';
import { gameSessions } from '../schema.js';
import { createBoard, STARTING_MOVES } from '../lib/match3.js';
import { makeSessionKey } from '../lib/widget-actions.js';
import { WIDGET_HTML } from '../lib/widget-html.js';
import { buildWidgetOptions } from '../lib/widget-message.js';
import { ensureTelegramPlayer } from '../lib/player-profile-db.js';

export default async function (message) {
  if (!message || typeof message !== 'object') return;
  const text = typeof message.text === 'string' ? message.text : '';
  const command = text.trim().split(/\s+/, 1)[0].split('@')[0];
  if (command !== '/start' && command !== '/play') return;
  if (!message.chat || !Number.isSafeInteger(message.chat.id)) return;
  if (
    message.chat.type !== 'private' ||
    !Number.isSafeInteger(message.from?.id) ||
    message.from.id <= 0 ||
    message.chat.id !== message.from.id
  ) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'Ceremony is currently available in a private chat with the bot.',
    });
    return;
  }

  try {
    // Telegram-authenticated message sender is the canonical player identity.
    await ensureTelegramPlayer(message.from);
  } catch (error) {
    console.error('Could not initialize the Telegram player profile', error);
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'I could not prepare your player profile just now. Please try /play again.',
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

  const sent = await api.sendWidget(buildWidgetOptions({
    chatId: message.chat.id,
    html: WIDGET_HTML,
    state: initialState,
  }));

  const messageId = sent?.message_id;
  if (!Number.isSafeInteger(messageId)) {
    console.error('sendWidget did not return a message_id');
    return;
  }

  const identity = { chatId: message.chat.id, messageId };
  try {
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
  } catch (error) {
    console.error('Could not persist the new game session', error);
    try {
      await api.deleteMessage({
        chat_id: identity.chatId,
        message_id: identity.messageId,
      });
    } catch (deleteError) {
      console.error('Could not remove the inactive Widget message', deleteError);
    }
    await api.sendMessage({
      chat_id: identity.chatId,
      text: 'I could not save this game just now. Please send /play to try again.',
    });
  }
}
