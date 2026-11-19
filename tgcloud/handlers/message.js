import { api } from 'sdk';
import { createBoard, STARTING_MOVES } from '../lib/match3.js';
import { WIDGET_HTML } from '../lib/widget-html.js';
import { buildWidgetOptions } from '../lib/widget-message.js';
import { ensureTelegramPlayer } from '../lib/player-profile-db.js';
import {
  getActiveTelegramWidgetSession,
  registerTelegramWidgetSession,
} from '../lib/game-session-db.js';

async function removeWidget(chatId, messageId) {
  try {
    await api.deleteMessage({ chat_id: chatId, message_id: messageId });
  } catch (error) {
    console.warn('Could not remove an obsolete Widget message', error);
  }
}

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
    await ensureTelegramPlayer(message.from);
  } catch (error) {
    console.error('Could not initialize the Telegram player profile', error);
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'I could not prepare your player profile just now. Please try /play again.',
    });
    return;
  }

  let activeSession;
  try {
    activeSession = await getActiveTelegramWidgetSession(message.from.id);
  } catch (error) {
    console.error('Could not load the active Match-3 session', error);
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'I could not load your current game. Please try /play again.',
    });
    return;
  }

  const now = new Date();
  if (activeSession?.lockToken &&
      (!(activeSession.lockUntil instanceof Date) || activeSession.lockUntil > now)) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'A move is still being saved. Please wait a moment, then send /play again.',
    });
    return;
  }

  const initialState = activeSession ? {
    board: activeSession.board,
    score: activeSession.score,
    moves: activeSession.moves,
    version: activeSession.version,
    status: activeSession.status,
  } : {
    board: createBoard(),
    score: 0,
    moves: STARTING_MOVES,
    version: 0,
    status: 'active',
  };

  let sent;
  try {
    sent = await api.sendWidget(buildWidgetOptions({
      chatId: message.chat.id,
      html: WIDGET_HTML,
      state: initialState,
    }));
  } catch (error) {
    console.error('Could not send the Ceremony Widget', error);
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'I could not open the game just now. Please try /play again.',
    });
    return;
  }

  const messageId = sent?.message_id;
  if (!Number.isSafeInteger(messageId)) {
    console.error('sendWidget did not return a message_id');
    return;
  }

  try {
    const result = await registerTelegramWidgetSession({
      telegramUserId: message.from.id,
      chatId: message.chat.id,
      messageId,
      activeSession,
      initialState,
      now: new Date(),
    });

    if (!result.ok) {
      await removeWidget(message.chat.id, messageId);
      const messages = {
        SESSION_BUSY: 'A move is still being saved. Please wait a moment, then send /play again.',
        STALE_STATE: 'Your game changed while reopening. Please send /play again.',
        SESSION_ALREADY_ACTIVE: 'A run is already active. Continue in the latest Ceremony Widget above.',
      };
      await api.sendMessage({
        chat_id: message.chat.id,
        text: messages[result.code] || 'I could not reopen the game. Please try /play again.',
      });
      return;
    }

    if (result.previous) {
      await removeWidget(result.previous.chatId, result.previous.messageId);
    }
  } catch (error) {
    console.error('Could not register the Ceremony Widget session', error);
    await removeWidget(message.chat.id, messageId);
    await api.sendMessage({
      chat_id: message.chat.id,
      text: 'I could not save this game just now. Please send /play to try again.',
    });
  }
}
