import test from "node:test";
import assert from "node:assert/strict";
import { createBoard, emptyCells, findWinner, getLines, other } from "../src/js/core/game.js";
import { chooseMove } from "../src/js/core/ai.js";

const board = (s) => [...s].map((c) => (c === "." ? null : c));

test("counts winning lines per board size", () => {
  assert.deepEqual([3, 4, 5].map((n) => getLines(n).length), [8, 10, 28]);
});

test("detects a winner", () => {
  assert.equal(findWinner(board("XXXOO...."), 3).player, "X");
  assert.equal(findWinner(createBoard(3), 3), null);
});

test("computer wins when it can, otherwise blocks", () => {
  assert.equal(chooseMove(board("OO.XX...."), 3, "O", "hard"), 2);
  assert.equal(chooseMove(board("XX..O...."), 3, "O", "medium"), 2);
});

test("hard level never loses on 3x3", () => {
  const explore = (state, turn) => {
    const won = findWinner(state, 3);
    if (won) return assert.equal(won.player, "O");
    if (!emptyCells(state).length) return;
    const moves = turn === "O" ? [chooseMove(state, 3, "O", "hard")] : emptyCells(state);
    for (const i of moves) {
      const next = [...state];
      next[i] = turn;
      explore(next, other(turn));
    }
  };
  explore(createBoard(3), "X");
});
