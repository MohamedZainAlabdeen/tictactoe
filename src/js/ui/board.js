const boardEl = document.getElementById("board");
const lineEl = document.getElementById("winLine");
const MARKS = {
  X: '<svg class="mark mark--x" viewBox="0 0 100 100"><path pathLength="1" d="M24 24 76 76"/><path pathLength="1" d="M76 24 24 76"/></svg>',
  O: '<svg class="mark mark--o" viewBox="0 0 100 100"><circle pathLength="1" cx="50" cy="50" r="30"/></svg>',
};

export function renderBoard(board, size, winner) {
  if (boardEl.children.length !== board.length) {
    boardEl.style.setProperty("--size", size);
    boardEl.replaceChildren(...board.map((_, i) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cell";
      cell.dataset.index = i;
      return cell;
    }));
  }
  [...boardEl.children].forEach((cell, i) => {
    const value = board[i] ?? "";
    if (cell.dataset.value !== value) {
      cell.dataset.value = value;
      cell.innerHTML = MARKS[value] ?? "";
    }
    cell.setAttribute("aria-label", `Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}: ${value || "empty"}`);
  });

  lineEl.replaceChildren();
  if (!winner) return;
  lineEl.setAttribute("viewBox", `0 0 ${size} ${size}`);
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  [winner.line[0], winner.line.at(-1)].forEach((index, n) => {
    line.setAttribute(`x${n + 1}`, (index % size) + 0.5);
    line.setAttribute(`y${n + 1}`, Math.floor(index / size) + 0.5);
  });
  line.setAttribute("pathLength", 1);
  lineEl.append(line);
}

export function onCellSelect(handler) {
  boardEl.addEventListener("click", (e) => {
    const cell = e.target.closest(".cell");
    if (cell) handler(Number(cell.dataset.index));
  });
}

export function enableKeyboard(getSize, handler) {
  const STEPS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey) return;
    const size = getSize();
    if (size === 3 && /^[1-9]$/.test(e.key)) return handler(e.key - 1);
    if (!STEPS[e.key]) return;
    e.preventDefault();
    const current = Number(document.activeElement.dataset?.index ?? 0);
    const [dr, dc] = STEPS[e.key];
    const row = (Math.floor(current / size) + dr + size) % size;
    const col = ((current % size) + dc + size) % size;
    boardEl.children[row * size + col].focus();
  });
}
