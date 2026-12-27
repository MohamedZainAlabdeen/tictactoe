import { emptyCells, findWinner, getLines, other } from "./game.js";

const WIN = 1e6;
const DEPTH = { 3: 9, 4: 5, 5: 4 };
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const winningMove = (board, size, player) =>
  emptyCells(board).find((i) => {
    board[i] = player;
    const won = findWinner(board, size);
    board[i] = null;
    return won;
  });

// Rates lines that only one side can still complete
function evaluate(board, size, me) {
  let score = 0;
  for (const line of getLines(size)) {
    let mine = 0, theirs = 0;
    for (const i of line) {
      if (board[i] === me) mine++;
      else if (board[i]) theirs++;
    }
    if (!theirs && mine) score += 10 ** mine;
    if (!mine && theirs) score -= 10 ** theirs;
  }
  return score;
}

function search(board, size, me, turn, depth, alpha, beta, order) {
  const won = findWinner(board, size);
  if (won) return won.player === me ? WIN + depth : -WIN - depth;
  if (!order.some((i) => !board[i])) return 0;
  if (depth === 0) return evaluate(board, size, me);

  const maximizing = turn === me;
  let best = maximizing ? -Infinity : Infinity;
  for (const i of order) {
    if (board[i]) continue;
    board[i] = turn;
    const score = search(board, size, me, other(turn), depth - 1, alpha, beta, order);
    board[i] = null;
    best = maximizing ? Math.max(best, score) : Math.min(best, score);
    if (maximizing) alpha = Math.max(alpha, best);
    else beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

export function chooseMove(source, size, me, level) {
  const board = [...source];
  const free = emptyCells(board);
  if (level === "easy") return pick(free);

  const urgent = winningMove(board, size, me) ?? winningMove(board, size, other(me));
  if (urgent !== undefined) return urgent;

  const mid = (size - 1) / 2;
  const distance = (i) => Math.abs(Math.floor(i / size) - mid) + Math.abs((i % size) - mid);
  const order = board.map((_, i) => i).sort((a, b) => distance(a) - distance(b));
  if (level === "medium") {
    const center = order.find((i) => !board[i]);
    return Math.random() < 0.5 ? center : pick(free);
  }
  if (free.length === board.length) return order[0];

  let best = -Infinity, moves = [];
  for (const i of order) {
    if (board[i]) continue;
    board[i] = me;
    const score = search(board, size, me, other(me), DEPTH[size] - 1, best - 1, Infinity, order);
    board[i] = null;
    if (score > best) { best = score; moves = [i]; }
    else if (score === best) moves.push(i);
  }
  return pick(moves);
}

