import { api } from 'sdk';
import { createBoard, STARTING_MOVES } from '../lib/match3.js';
import { WIDGET_HTML } from '../lib/widget-html.js';
import { buildWidgetOptions } from '../lib/widget-message.js';
import { ensureTelegramPlayer } from '../lib/player-profile-db.js';
import {
  getActiveTelegramWidgetSession,
  registerTelegramWidgetSession,
} from '../lib/game-session-db.js';
import { createMessageHandler } from '../lib/message-handler.js';

export default createMessageHandler({
  api,
  ensurePlayer: ensureTelegramPlayer,
  getActiveSession: getActiveTelegramWidgetSession,
  registerSession: registerTelegramWidgetSession,
  buildWidgetOptions,
  widgetHtml: WIDGET_HTML,
  createBoard,
  startingMoves: STARTING_MOVES,
});
