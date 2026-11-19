/**
 * Dependency-injected Telegram message handler.
 * Keeping orchestration separate from the SDK makes session lifecycle testable.
 */
export function createMessageHandler({
  api,
  ensurePlayer,
  getActiveSession,
  registerSession,
  buildWidgetOptions,
  widgetHtml,
  createBoard,
  startingMoves,
  now = () => new Date(),
  logger = console,
}) {
  if (
    !api || typeof api.sendMessage !== 'function' ||
    typeof api.sendWidget !== 'function' ||
    typeof api.editMessageWidgetData !== 'function' ||
    typeof api.deleteMessage !== 'function' ||
    typeof ensurePlayer !== 'function' ||
    typeof getActiveSession !== 'function' ||
    typeof registerSession !== 'function' ||
    typeof buildWidgetOptions !== 'function' ||
    typeof createBoard !== 'function' ||
    !Number.isSafeInteger(startingMoves) || startingMoves <= 0
  ) {
    throw new TypeError('Invalid Telegram message handler dependencies');
  }

  async function removeWidget(chatId, messageId) {
    try {
      await api.deleteMessage({ chat_id: chatId, message_id: messageId });
    } catch (error) {
      logger.warn('Could not remove an obsolete Widget message', error);
    }
  }

  return async function handleMessage(message) {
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
      await ensurePlayer(message.from);
    } catch (error) {
      logger.error('Could not initialize the Telegram player profile', error);
      await api.sendMessage({
        chat_id: message.chat.id,
        text: 'I could not prepare your player profile just now. Please try /play again.',
      });
      return;
    }

    let activeSession;
    try {
      activeSession = await getActiveSession(message.from.id);
    } catch (error) {
      logger.error('Could not load the active Match-3 session', error);
      await api.sendMessage({
        chat_id: message.chat.id,
        text: 'I could not load your current game. Please try /play again.',
      });
      return;
    }

    const timestamp = now();
    if (activeSession?.lockToken &&
        (!(activeSession.lockUntil instanceof Date) || activeSession.lockUntil > timestamp)) {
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
      moves: startingMoves,
      version: 0,
      status: 'active',
    };

    let sent;
    try {
      sent = await api.sendWidget(buildWidgetOptions({
        chatId: message.chat.id,
        html: widgetHtml,
        state: { ...initialState, status: 'initializing' },
      }));
    } catch (error) {
      logger.error('Could not send the Ceremony Widget', error);
      await api.sendMessage({
        chat_id: message.chat.id,
        text: 'I could not open the game just now. Please try /play again.',
      });
      return;
    }

    const messageId = sent?.message_id;
    if (!Number.isSafeInteger(messageId)) {
      logger.error('sendWidget did not return a message_id');
      return;
    }

    let registeredResult;
    try {
      registeredResult = await registerSession({
        telegramUserId: message.from.id,
        chatId: message.chat.id,
        messageId,
        activeSession,
        initialState,
        now: now(),
      });

      if (!registeredResult.ok) {
        await removeWidget(message.chat.id, messageId);
        const messages = {
          SESSION_BUSY: 'A move is still being saved. Please wait a moment, then send /play again.',
          STALE_STATE: 'Your game changed while reopening. Please send /play again.',
          SESSION_ALREADY_ACTIVE: 'A run is already active. Continue in the latest Ceremony Widget above.',
        };
        await api.sendMessage({
          chat_id: message.chat.id,
          text: messages[registeredResult.code] || 'I could not reopen the game. Please try /play again.',
        });
        return;
      }

      const state = registeredResult.session;
      await api.editMessageWidgetData({
        chat_id: message.chat.id,
        message_id: messageId,
        chat_data: JSON.stringify({
          board: state.board,
          score: state.score,
          moves: state.moves,
          version: state.version,
          status: 'active',
        }),
      });

      if (registeredResult.previous) {
        await removeWidget(registeredResult.previous.chatId, registeredResult.previous.messageId);
      }
    } catch (error) {
      logger.error('Could not finish opening the Ceremony Widget', error);
      await removeWidget(message.chat.id, messageId);
      if (registeredResult?.previous) {
        await removeWidget(registeredResult.previous.chatId, registeredResult.previous.messageId);
      }
      await api.sendMessage({
        chat_id: message.chat.id,
        text: registeredResult?.ok
          ? 'Your run is saved. Send /play again to reopen it.'
          : 'I could not save this game just now. Please send /play to try again.',
      });
    }
  };
}
