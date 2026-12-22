// shots.js — deterministic screenshot states (?shot=play|title|keypad|win).
// Each preset is a real game state rendered by the same code as live play.
export function applyShot(state, name) {
  if (!name) return false;
  if (name === 'title') {
    state.mode = 'title';
    return true;
  }
  if (name === 'play') {
    state.mode = 'play';
    state.drawerOpen = true;
    state.paintingMoved = true;
    state.inventory = ['key', 'crank'];
    state.booksSearched = true;
    state.locks = [true, false, false];
    state.timeLeft = 212;
    state.elapsed = 88;
    state.score = 1750;
    state.message = 'Lock 1 open! Now crack the keypad safe — 3 · 1 · 4';
    state.messageKind = 'good';
    state.messageUntil = 9999999999;
    state.hover = 'safe';
    return true;
  }
  if (name === 'keypad') {
    state.mode = 'keypad';
    state.drawerOpen = true;
    state.paintingMoved = true;
    state.inventory = ['key'];
    state.locks = [true, false, false];
    state.codeEntry = '31';
    state.timeLeft = 196;
    state.elapsed = 104;
    state.score = 1600;
    return true;
  }
  if (name === 'win') {
    state.mode = 'win';
    state.drawerOpen = true;
    state.paintingMoved = true;
    state.safeOpen = true;
    state.booksSearched = true;
    state.inventory = ['key', 'gear', 'crank'];
    state.locks = [true, true, true];
    state.dial = 3;
    state.timeLeft = 141;
    state.elapsed = 159;
    state.score = 2432;
    state.clicks = 14;
    state.message = 'The door swings open into the sunrise!';
    state.messageKind = 'good';
    state.messageUntil = 9999999999;
    return true;
  }
  return false;
}
