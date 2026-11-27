/** @typedef {number[]} Board */
/** @typedef {{ from: number, to: number }} Swap */
/** @typedef {() => number} RandomSource */
/**
 * @typedef {{ ok: true, board: Board, score: number, moves: number, cleared: number, cascades: number }
 * | { ok: false, reason: "invalid_swap" | "no_match" | "run_finished", board: Board, score: number, moves: number }} MoveResult
 */

export const BOARD_WIDTH = 8;
export const BOARD_HEIGHT = 7;
export const STARTING_MOVES = 20;
export const TILE_TYPES = 6;
export const MAX_CASCADES = 30;

const BOARD_SIZE = BOARD_WIDTH * BOARD_HEIGHT;

/** @param {RandomSource} random */
const randomTile = (random) => {
  const value = random();
  if (!Number.isFinite(value)) throw new TypeError('Random source must return a finite number');
  return Math.min(TILE_TYPES - 1, Math.max(0, Math.floor(value * TILE_TYPES)));
};

/** @param {Board} board */
export function findMatches(board) {
  if (!Array.isArray(board) || board.length !== BOARD_SIZE) return [];
  const matched = new Set();

  for (let y = 0; y < BOARD_HEIGHT; y++) {
    let x = 0;
    while (x < BOARD_WIDTH) {
      const value = board[y * BOARD_WIDTH + x];
      let end = x + 1;
      while (end < BOARD_WIDTH && board[y * BOARD_WIDTH + end] === value) end++;
      if (Number.isInteger(value) && value >= 0 && end - x >= 3) {
        for (let i = x; i < end; i++) matched.add(y * BOARD_WIDTH + i);
      }
      x = end;
    }
  }

  for (let x = 0; x < BOARD_WIDTH; x++) {
    let y = 0;
    while (y < BOARD_HEIGHT) {
      const value = board[y * BOARD_WIDTH + x];
      let end = y + 1;
      while (end < BOARD_HEIGHT && board[end * BOARD_WIDTH + x] === value) end++;
      if (Number.isInteger(value) && value >= 0 && end - y >= 3) {
        for (let i = y; i < end; i++) matched.add(i * BOARD_WIDTH + x);
      }
      y = end;
    }
  }
  return [...matched].sort((a, b) => a - b);
}

/** @param {RandomSource} [random] */
export function createBoard(random = Math.random) {
  const board = [];
  const createsInitialMatch = (index, value) =>
    (index % BOARD_WIDTH >= 2 && board[index - 1] === value && board[index - 2] === value) ||
    (index >= BOARD_WIDTH * 2 && board[index - BOARD_WIDTH] === value && board[index - BOARD_WIDTH * 2] === value);

  for (let i = 0; i < BOARD_SIZE; i++) {
    let value = randomTile(random);
    let attempts = 0;
    while (createsInitialMatch(i, value) && attempts++ < TILE_TYPES * 2) {
      value = randomTile(random);
    }
    if (createsInitialMatch(i, value)) {
      value = Array.from({ length: TILE_TYPES }, (_, tile) => tile)
        .find((tile) => !createsInitialMatch(i, tile));
    }
    board.push(value);
  }
  return ensurePlayable(board, random);
}

export function hasAvailableMove(board) {
  if (!Array.isArray(board) || board.length !== BOARD_SIZE || findMatches(board).length > 0) {
    return false;
  }
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    for (let x = 0; x < BOARD_WIDTH - 1; x++) {
      const from = y * BOARD_WIDTH + x;
      const swapped = [...board];
      [swapped[from], swapped[from + 1]] = [swapped[from + 1], swapped[from]];
      if (findMatches(swapped).length > 0) return true;
    }
  }
  return false;
}

function fallbackPlayableBoard() {
  const board = Array.from(
    { length: BOARD_SIZE },
    (_, index) => ((index % BOARD_WIDTH) + Math.floor(index / BOARD_WIDTH) * 2) % TILE_TYPES,
  );
  board[0] = 0;
  board[1] = 0;
  board[2] = 1;
  board[3] = 0;
  return board;
}

function ensurePlayable(board, random) {
  if (findMatches(board).length === 0 && hasAvailableMove(board)) return board;

  for (let attempt = 0; attempt < 100; attempt++) {
    const shuffled = [...board];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const value = random();
      if (!Number.isFinite(value)) throw new TypeError('Random source must return a finite number');
      const target = Math.min(index, Math.max(0, Math.floor(value * (index + 1))));
      [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
    }
    if (findMatches(shuffled).length === 0 && hasAvailableMove(shuffled)) return shuffled;
  }

  return fallbackPlayableBoard();
}

/** @param {Board} board @param {RandomSource} random */
function collapseAndRefill(board, random) {
  const next = [...board];
  for (let x = 0; x < BOARD_WIDTH; x++) {
    const remaining = [];
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
      const value = next[y * BOARD_WIDTH + x];
      if (value >= 0) remaining.push(value);
    }
    while (remaining.length < BOARD_HEIGHT) remaining.push(randomTile(random));
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
      next[y * BOARD_WIDTH + x] = remaining[BOARD_HEIGHT - 1 - y];
    }
  }
  return next;
}

/**
 * Applies one authoritative horizontal swap.
 * @param {Board} board
 * @param {Swap} swap
 * @param {number} score
 * @param {number} moves
 * @param {RandomSource} [random]
 * @returns {MoveResult}
 */
function invalidSwapResult(board, score, moves) {
  return {
    ok: false,
    reason: "invalid_swap",
    board: Array.isArray(board) ? [...board] : [],
    score: Number.isSafeInteger(score) && score >= 0 ? score : 0,
    moves: Number.isSafeInteger(moves) && moves >= 0 ? moves : 0,
  };
}

export function applySwap(board, swap, score, moves, random = Math.random) {
  const from = swap?.from;
  const to = swap?.to;
  const adjacentHorizontal =
    Number.isInteger(from) && Number.isInteger(to) &&
    from >= 0 && to >= 0 && from < BOARD_SIZE && to < BOARD_SIZE &&
    Math.floor(from / BOARD_WIDTH) === Math.floor(to / BOARD_WIDTH) &&
    Math.abs(from - to) === 1;

  if (!Array.isArray(board) || board.length !== BOARD_SIZE ||
      !Number.isSafeInteger(score) || score < 0 ||
      !Number.isSafeInteger(moves) || moves < 0 ||
      !board.every((tile) => Number.isInteger(tile) && tile >= 0 && tile < TILE_TYPES)) {
    return invalidSwapResult(board, score, moves);
  }

  if (moves === 0) return { ok: false, reason: "run_finished", board: [...board], score, moves };
  if (!adjacentHorizontal) {
    return invalidSwapResult(board, score, moves);
  }

  const swapped = [...board];
  [swapped[from], swapped[to]] = [swapped[to], swapped[from]];
  if (findMatches(swapped).length === 0) {
    return { ok: false, reason: "no_match", board: [...board], score, moves };
  }

  let current = swapped;
  let totalCleared = 0;
  let cascades = 0;
  let matches = findMatches(current);

  while (matches.length > 0 && cascades < MAX_CASCADES) {
    totalCleared += matches.length;
    cascades++;
    const cleared = [...current];
    for (const index of matches) cleared[index] = -1;
    current = collapseAndRefill(cleared, random);
    matches = findMatches(current);
  }

  const nextScore = score + totalCleared * 10;
  if (!Number.isSafeInteger(nextScore)) return invalidSwapResult(board, score, moves);

  // A pathological random source can keep generating matches forever. Keep the
  // move bounded and replace the board with a known playable layout as a failsafe.
  current = matches.length > 0 ? fallbackPlayableBoard() : ensurePlayable(current, random);
  return {
    ok: true,
    board: current,
    score: nextScore,
    moves: moves - 1,
    cleared: totalCleared,
    cascades,
  };
}
