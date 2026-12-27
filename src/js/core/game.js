export const winLength = (size) => (size === 3 ? 3 : 4);
export const other = (p) => (p === "X" ? "O" : "X");
export const createBoard = (size) => Array(size * size).fill(null);
export const emptyCells = (board) => board.flatMap((v, i) => (v ? [] : [i]));

const cache = {};
export const getLines = (size) => (cache[size] ??= buildLines(size));

function buildLines(size) {
  const need = winLength(size), lines = [];
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++)
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const endR = r + dr * (need - 1), endC = c + dc * (need - 1);
        if (endR >= size || endC < 0 || endC >= size) continue;
        lines.push(Array.from({ length: need }, (_, i) => (r + dr * i) * size + c + dc * i));
      }
  return lines;
}

export function findWinner(board, size) {
  const line = getLines(size).find(([a, ...rest]) => board[a] && rest.every((i) => board[i] === board[a]));
  return line ? { player: board[line[0]], line } : null;
}
