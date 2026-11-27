import { describe, expect, it } from "vitest";
import {
  applySwap, BOARD_HEIGHT, BOARD_WIDTH, createBoard, findMatches, hasAvailableMove, MAX_CASCADES, STARTING_MOVES,
} from "./match3";

const constantRandom = (value = 0.2) => () => value;
const blankBoard = () => Array(BOARD_WIDTH * BOARD_HEIGHT).fill(-1);

describe("Match-3 board", () => {
  it("uses the agreed 8 by 7 dimensions", () => {
    expect(createBoard(constantRandom())).toHaveLength(56);
    expect(BOARD_WIDTH).toBe(8);
    expect(BOARD_HEIGHT).toBe(7);
    expect(STARTING_MOVES).toBe(20);
  });

  it("generates a board without starting matches", () => {
    for (let seed = 0; seed < 50; seed++) {
      let n = seed;
      const random = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
      const board = createBoard(random);
      expect(findMatches(board)).toEqual([]);
      expect(hasAvailableMove(board)).toBe(true);
    }
  });

  it("detects horizontal and vertical runs of three or more", () => {
    const horizontal = blankBoard();
    horizontal[2 * BOARD_WIDTH + 1] = 1;
    horizontal[2 * BOARD_WIDTH + 2] = 1;
    horizontal[2 * BOARD_WIDTH + 3] = 1;
    expect(findMatches(horizontal)).toEqual([17, 18, 19]);

    const vertical = blankBoard();
    vertical[1 * BOARD_WIDTH + 4] = 2;
    vertical[2 * BOARD_WIDTH + 4] = 2;
    vertical[3 * BOARD_WIDTH + 4] = 2;
    expect(findMatches(vertical)).toEqual([12, 20, 28]);
  });

  it("counts overlapping horizontal and vertical matches once", () => {
    const board = blankBoard();
    for (const i of [10, 11, 12, 18, 26]) board[i] = 3;
    expect(findMatches(board)).toEqual([10, 11, 12, 18, 26]);
  });
});

describe("authoritative swap rules", () => {
  it("rejects vertical, diagonal, non-adjacent and out-of-range swaps", () => {
    const board = blankBoard();
    for (const swap of [{ from: 0, to: 8 }, { from: 0, to: 9 }, { from: 0, to: 2 }, { from: -1, to: 0 }]) {
      const result = applySwap(board, swap, 0, 20, constantRandom());
      expect(result).toMatchObject({ ok: false, reason: "invalid_swap", moves: 20, score: 0 });
      expect(result.board).toEqual(board);
    }
  });

  it("reverts a swap that creates no match without consuming a move", () => {
    const board = Array.from({ length: 56 }, (_, i) => i % 6);
    const result = applySwap(board, { from: 0, to: 1 }, 40, 20, constantRandom());
    expect(result).toMatchObject({ ok: false, reason: "no_match", moves: 20, score: 40 });
    expect(result.board).toEqual(board);
  });

  it("resolves a valid match, updates score and consumes exactly one move", () => {
    const board = Array.from({ length: 56 }, (_, i) => (i % 6));
    // Arrange a guaranteed horizontal match after swapping index 0 with index 1.
    board[0] = 0; board[1] = 0; board[2] = 1; board[3] = 0;
    const result = applySwap(board, { from: 2, to: 3 }, 0, 20, constantRandom(0.99));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.moves).toBe(19);
      expect(result.score).toBeGreaterThanOrEqual(30);
      expect(result.cleared).toBeGreaterThanOrEqual(3);
      expect(result.board).toHaveLength(56);
      expect(result.board.every((tile) => tile >= 0 && tile < 6)).toBe(true);
      expect(hasAvailableMove(result.board)).toBe(true);
    }
  });

  it("keeps cascade resolution bounded and returns a clean playable board for pathological randomness", () => {
    const board = Array.from({ length: 56 }, (_, i) => i % 6);
    board[0] = 0; board[1] = 0; board[2] = 1; board[3] = 0;

    const result = applySwap(board, { from: 2, to: 3 }, 0, 20, constantRandom(0));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.cascades).toBeLessThanOrEqual(MAX_CASCADES);
      expect(findMatches(result.board)).toEqual([]);
      expect(hasAvailableMove(result.board)).toBe(true);
      expect(result.moves).toBe(19);
    }
  });

  it("rejects malformed persisted state without throwing", () => {
    expect(applySwap(null, { from: 0, to: 1 }, 0, 20)).toMatchObject({
      ok: false, reason: "invalid_swap", board: [], score: 0, moves: 20,
    });
    expect(applySwap(Array(55).fill(0), { from: 0, to: 1 }, 0, 20)).toMatchObject({
      ok: false, reason: "invalid_swap", board: Array(55).fill(0),
    });
    expect(applySwap(Array(56).fill(0), { from: 0, to: 1 }, -1, 20)).toMatchObject({
      ok: false, reason: "invalid_swap", score: 0,
    });
    expect(applySwap(Array(56).fill(0), { from: 0, to: 1 }, 0, -1)).toMatchObject({
      ok: false, reason: "invalid_swap", moves: 0,
    });
  });

  it("clamps finite random values to valid tile ids", () => {
    const high = createBoard(() => 2);
    const low = createBoard(() => -1);
    expect(high.every((tile: number) => Number.isInteger(tile) && tile >= 0 && tile < 6)).toBe(true);
    expect(low.every((tile: number) => Number.isInteger(tile) && tile >= 0 && tile < 6)).toBe(true);
  });

  it("does not allow moves after the run ends", () => {
    const board = Array.from({ length: 56 }, (_, i) => i % 6);
    expect(applySwap(board, { from: 0, to: 1 }, 0, 0)).toMatchObject({
      ok: false, reason: "run_finished", moves: 0,
    });
  });
});
