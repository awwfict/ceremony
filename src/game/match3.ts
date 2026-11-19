export const BOARD_WIDTH = 8;
export const BOARD_HEIGHT = 7;
export const STARTING_MOVES = 20;
export const TILE_TYPES = 6;

export type Board = number[];
export type Swap = { from: number; to: number };
export type MoveResult =
  | { ok: true; board: Board; score: number; moves: number; cleared: number; cascades: number }
  | { ok: false; reason: "invalid_swap" | "no_match" | "run_finished"; board: Board; score: number; moves: number };

export type RandomSource = () => number;

const randomTile = (random: RandomSource): number =>
  Math.min(TILE_TYPES - 1, Math.floor(random() * TILE_TYPES));

export function findMatches(board: Board): number[] {
  if (board.length !== BOARD_WIDTH * BOARD_HEIGHT) return [];
  const matched = new Set<number>();

  for (let y = 0; y < BOARD_HEIGHT; y++) {
    let x = 0;
    while (x < BOARD_WIDTH) {
      const value = board[y * BOARD_WIDTH + x];
      let end = x + 1;
      while (end < BOARD_WIDTH && board[y * BOARD_WIDTH + end] === value) end++;
      if (value >= 0 && end - x >= 3) {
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
      if (value >= 0 && end - y >= 3) {
        for (let i = y; i < end; i++) matched.add(i * BOARD_WIDTH + x);
      }
      y = end;
    }
  }
  return [...matched].sort((a, b) => a - b);
}

export function createBoard(random: RandomSource = Math.random): Board {
  const board: Board = [];
  for (let i = 0; i < BOARD_WIDTH * BOARD_HEIGHT; i++) {
    let value: number;
    do {
      value = randomTile(random);
    } while (
      (i % BOARD_WIDTH >= 2 && board[i - 1] === value && board[i - 2] === value) ||
      (i >= BOARD_WIDTH * 2 && board[i - BOARD_WIDTH] === value && board[i - BOARD_WIDTH * 2] === value)
    );
    board.push(value);
  }
  return board;
}

function collapseAndRefill(board: Board, random: RandomSource): Board {
  const next = [...board];
  for (let x = 0; x < BOARD_WIDTH; x++) {
    const remaining: number[] = [];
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

export function applySwap(
  board: Board,
  swap: Swap,
  score: number,
  moves: number,
  random: RandomSource = Math.random,
): MoveResult {
  const { from, to } = swap;
  const size = BOARD_WIDTH * BOARD_HEIGHT;
  const adjacentHorizontal =
    Number.isInteger(from) && Number.isInteger(to) &&
    from >= 0 && to >= 0 && from < size && to < size &&
    Math.floor(from / BOARD_WIDTH) === Math.floor(to / BOARD_WIDTH) &&
    Math.abs(from - to) === 1;

  if (moves <= 0) return { ok: false, reason: "run_finished", board: [...board], score, moves };
  if (!adjacentHorizontal || board.length !== size) {
    return { ok: false, reason: "invalid_swap", board: [...board], score, moves };
  }

  const swapped = [...board];
  [swapped[from], swapped[to]] = [swapped[to], swapped[from]];
  if (findMatches(swapped).length === 0) {
    return { ok: false, reason: "no_match", board: [...board], score, moves };
  }

  let current = swapped;
  let totalCleared = 0;
  let cascades = 0;
  let guard = 0;
  let matches = findMatches(current);

  while (matches.length > 0 && guard++ < 30) {
    totalCleared += matches.length;
    cascades++;
    const cleared = [...current];
    for (const index of matches) cleared[index] = -1;
    current = collapseAndRefill(cleared, random);
    matches = findMatches(current);
  }

  return {
    ok: true,
    board: current,
    score: score + totalCleared * 10,
    moves: moves - 1,
    cleared: totalCleared,
    cascades,
  };
}
