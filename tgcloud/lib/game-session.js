import { BOARD_HEIGHT, BOARD_WIDTH, TILE_TYPES } from './match3.js';
import { makeSessionKey } from './widget-actions.js';

const validInteger = (value) => Number.isSafeInteger(value);
const validDate = (value) => value instanceof Date && Number.isFinite(value.getTime());

function invalid(code) {
  return { ok: false, code };
}

function validBoard(board) {
  return Array.isArray(board) && board.length === BOARD_WIDTH * BOARD_HEIGHT &&
    board.every((value) => Number.isSafeInteger(value) && value >= 0 && value < TILE_TYPES);
}

function validSessionState(state) {
  return state && validBoard(state.board) &&
    validInteger(state.score) && state.score >= 0 &&
    validInteger(state.moves) && state.moves > 0 &&
    validInteger(state.version) && state.version >= 0 &&
    state.status === 'active';
}

function activeSessionIsLocked(session, now) {
  if (!session.lockToken) return false;
  if (!validDate(session.lockUntil)) return true;
  return session.lockUntil.getTime() > now.getTime();
}

/**
 * Bind one active run to the newest Widget message.
 * Reopening /play preserves the current run; it never silently resets remaining moves.
 */
export async function registerWidgetSession({
  telegramUserId,
  chatId,
  messageId,
  activeSession,
  initialState,
  now = new Date(),
}, repository) {
  if (
    !validInteger(telegramUserId) || telegramUserId <= 0 ||
    !validInteger(chatId) || chatId <= 0 || !validInteger(messageId) || messageId <= 0 ||
    !validDate(now) ||
    !repository ||
    typeof repository.insertSession !== 'function' ||
    typeof repository.rebindSession !== 'function' ||
    typeof repository.getActiveSession !== 'function'
  ) {
    throw new TypeError('Invalid Widget session registration');
  }

  const sessionKey = makeSessionKey({ chatId, messageId });

  if (activeSession !== null && activeSession !== undefined) {
    if (
      activeSession.telegramUserId !== telegramUserId ||
      !validInteger(activeSession.chatId) || activeSession.chatId <= 0 ||
      !validInteger(activeSession.messageId) || activeSession.messageId <= 0 ||
      activeSession.sessionKey !== makeSessionKey({
        chatId: activeSession.chatId,
        messageId: activeSession.messageId,
      }) ||
      activeSession.status !== 'active' ||
      !validBoard(activeSession.board) ||
      !validInteger(activeSession.score) || activeSession.score < 0 ||
      !validInteger(activeSession.moves) || activeSession.moves <= 0 ||
      !validInteger(activeSession.version) || activeSession.version < 0 ||
      typeof activeSession.sessionKey !== 'string'
    ) {
      return invalid('INVALID_ACTIVE_SESSION');
    }
    if (activeSessionIsLocked(activeSession, now)) return invalid('SESSION_BUSY');

    const nextSession = {
      ...activeSession,
      sessionKey,
      chatId,
      messageId,
      updatedAt: now,
      lockToken: null,
      lockUntil: null,
    };
    const rebound = await repository.rebindSession(
      activeSession.sessionKey,
      telegramUserId,
      activeSession.version,
      nextSession,
      now,
    );
    if (!rebound) return invalid('STALE_STATE');

    return {
      ok: true,
      created: false,
      previous: activeSession,
      session: nextSession,
    };
  }

  if (!validSessionState(initialState)) {
    throw new TypeError('Invalid initial Match-3 state');
  }

  const session = {
    sessionKey,
    telegramUserId,
    chatId,
    messageId,
    board: initialState.board,
    score: initialState.score,
    moves: initialState.moves,
    version: initialState.version,
    status: 'active',
    updatedAt: now,
    lockToken: null,
    lockUntil: null,
  };

  try {
    await repository.insertSession(session);
    return { ok: true, created: true, session };
  } catch (error) {
    const current = await repository.getActiveSession(telegramUserId);
    if (current) return { ok: false, code: 'SESSION_ALREADY_ACTIVE', current };
    throw error;
  }
}
