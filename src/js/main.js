import { createBoard, emptyCells, findWinner, other } from "./core/game.js";
import { chooseMove } from "./core/ai.js";
import { load, save } from "./core/storage.js";
import { renderBoard, onCellSelect, enableKeyboard } from "./ui/board.js";
import { play } from "./ui/sound.js";

const $ = (id) => document.getElementById(id);
const saved = load();
const settings = { mode: "cpu", level: "medium", size: 3, symbol: "X", muted: false, ...saved.settings };
const scores = saved.scores ?? {};
let round = saved.round?.board?.length === settings.size ** 2 ? saved.round : newRound("X");
let cpuTimer, resultTimer;

function newRound(starter) {
  return { board: createBoard(settings.size), starter, turn: starter, history: [] };
}

const winnerNow = () => findWinner(round.board, settings.size);
const isOver = () => Boolean(winnerNow()) || emptyCells(round.board).length === 0;
const isCpuTurn = () => settings.mode === "cpu" && round.turn !== settings.symbol;
const score = () => (scores[`${settings.mode}-${settings.size}`] ??= { one: 0, two: 0, ties: 0 });
const persist = () => save({ settings, scores, round });

function nameOf(symbol) {
  const first = symbol === settings.symbol;
  if (settings.mode === "cpu") return first ? "You" : "CPU";
  return first ? "Player 1" : "Player 2";
}

function statusText() {
  const winner = winnerNow();
  if (winner) return `${nameOf(winner.player)} won the round`;
  if (isOver()) return "It’s a draw";
  return `${nameOf(round.turn)} to move (${round.turn})`;
}

function render() {
  renderBoard(round.board, settings.size, winnerNow());
  $("status").textContent = statusText();
  $("oneLabel").textContent = `${nameOf(settings.symbol)} · ${settings.symbol}`;
  $("twoLabel").textContent = `${nameOf(other(settings.symbol))} · ${other(settings.symbol)}`;
  for (const key of ["one", "two", "ties"]) $(`${key}Score`).textContent = score()[key];
  $("undoBtn").hidden = settings.mode !== "cpu";
  $("undoBtn").disabled = isOver() || !round.history.some((i) => round.board[i] === settings.symbol);
  $("soundBtn").textContent = settings.muted ? "Sound off" : "Sound on";
}

const sound = (name) => { if (!settings.muted) play(name); };

function place(index) {
  if (round.board[index] !== null || isOver()) return;
  round.board[index] = round.turn;
  round.history.push(index);
  const winner = winnerNow();
  if (winner) score()[winner.player === settings.symbol ? "one" : "two"]++;
  else if (isOver()) score().ties++;
  sound(winner ? "win" : isOver() ? "draw" : round.turn);
  round.turn = other(round.turn);
  render();
  persist();

  if (isOver()) {
    resultTimer = setTimeout(() => {
      $("resultText").textContent = statusText();
      $("resultDialog").showModal();
    }, 800);
  } else scheduleCpu();
}

function scheduleCpu() {
  clearTimeout(cpuTimer);
  if (!isCpuTurn() || isOver()) return;
  cpuTimer = setTimeout(() => place(chooseMove(round.board, settings.size, round.turn, settings.level)), 450);
}

const humanMove = (index) => { if (!isCpuTurn()) place(index); };

function start(starter) {
  clearTimeout(cpuTimer);
  clearTimeout(resultTimer);
  round = newRound(starter);
  render();
  persist();
  scheduleCpu();
}

function undo() {
  clearTimeout(cpuTimer);
  let index;
  do {
    index = round.history.pop();
    round.turn = round.board[index];
    round.board[index] = null;
  } while (round.turn !== settings.symbol);
  render();
  persist();
  scheduleCpu();
}

function openSettings() {
  clearTimeout(cpuTimer);
  const { elements } = $("settingsForm");
  for (const key of ["mode", "level", "size", "symbol"]) elements[key].value = settings[key];
  $("settingsDialog").showModal();
}

$("settingsDialog").addEventListener("close", () => {
  if ($("settingsDialog").returnValue !== "start") return scheduleCpu();
  const data = Object.fromEntries(new FormData($("settingsForm")));
  Object.assign(settings, data, { size: Number(data.size) });
  start("X");
});

onCellSelect(humanMove);
enableKeyboard(() => settings.size, humanMove);
$("undoBtn").addEventListener("click", undo);
$("newBtn").addEventListener("click", () => start(isOver() ? other(round.starter) : round.starter));
$("nextBtn").addEventListener("click", () => { $("resultDialog").close(); start(other(round.starter)); });
$("settingsBtn").addEventListener("click", () => { $("settingsDialog").returnValue = ""; openSettings(); });
$("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset the scores for this mode and board size?")) return;
  Object.assign(score(), { one: 0, two: 0, ties: 0 });
  render();
  persist();
});
$("soundBtn").addEventListener("click", () => { settings.muted = !settings.muted; render(); persist(); });
$("themeBtn").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});
$("devBtn").addEventListener("click", () => $("devDialog").showModal());

render();
if (saved.settings) scheduleCpu();
else openSettings();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
