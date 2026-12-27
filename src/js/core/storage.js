const KEY = "tictactoe";

export function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
}

export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
}
