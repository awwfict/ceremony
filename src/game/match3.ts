// The match-3 rules live in tgcloud/lib so the browser and Telegram backend
// execute the exact same implementation.
export {
  applySwap,
  createBoard,
  findMatches,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  STARTING_MOVES,
  TILE_TYPES,
} from "../../tgcloud/lib/match3.js";
export type { Board, MoveResult, RandomSource, Swap } from "../../tgcloud/lib/match3.js";
