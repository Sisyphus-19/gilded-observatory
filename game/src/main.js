// main.js — The Gilded Observatory: a one-room escape game.
// Search the room, open three locks, escape before the dawn timer ends.
import { draw } from './render.js';
import { applyShot } from './shots.js';
import { sfx, ensureAudio } from './audio.js';

export const W = 1280;
export const H = 720;
export const CODE = '314';

export const HOTSPOTS = [
  { id: 'drawer', x: 120, y: 492, w: 270, h: 92, label: 'Desk drawer' },
  { id: 'painting', x: 656, y: 100, w: 178, h: 158, label: 'Star painting' },
  { id: 'safe', x: 660, y: 282, w: 168, h: 182, label: 'Keypad safe' },
  { id: 'books', x: 452, y: 118, w: 186, h: 330, label: 'Bookshelf' },
  { id: 'telescope', x: 452, y: 438, w: 210, h: 178, label: 'Telescope' },
  { id: 'window', x: 78, y: 92, w: 340, h: 368, label: 'Arched window' },
  { id: 'door', x: 884, y: 88, w: 330, h: 540, label: 'Brass door · 3 locks' },
];

export function freshState() {
  return {
    mode: 'title', // title | play | keypad | win | lose
    timeLeft: 300,
    elapsed: 0,
    score: 1000,
    locks: [false, false, false],
    inventory: [], // 'key' | 'gear' | 'crank'
    drawerOpen: false,
    paintingMoved: false,
    safeOpen: false,
    booksSearched: false,
    dial: 0, // 0..7, sun aligns at 3
    codeEntry: '',
    message: 'Find a way out before dawn.',
    messageKind: 'info',
    messageUntil: 0,
    hover: null,
    shake: 0,
    sparkle: 0,
    clicks: 0,
    hintUsed: 0,
    startedAt: 0,
  };
}

const state = freshState();
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let view = { scale: 1, ox: 0, oy: 0, dpr: 1 };

function resize() {
  view.dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * view.dpr);
  canvas.height = Math.floor(innerHeight * view.dpr);
  view.scale = Math.min(innerWidth / W, innerHeight / H);
  view.ox = (innerWidth - W * view.scale) / 2;
  view.oy = (innerHeight - H * view.scale) / 2;
}
addEventListener('resize', resize);
resize();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left - view.ox) / view.scale,
    y: (ev.clientY - r.top - view.oy) / view.scale,
  };
}

function say(text, kind = 'info', seconds = 3.4) {
  state.message = text;
  state.messageKind = kind;
  state.messageUntil = performance.now() / 1000 + seconds;
  statusEl.textContent = text;
}

function has(item) { return state.inventory.includes(item); }
function give(item, text) {
  if (!has(item)) state.inventory.push(item);
  state.score += 150;
  state.sparkle = 1;
  sfx('pickup');
  say(text, 'good', 4);
}
function wrong(text) {
  state.score = Math.max(0, state.score - 25);
  state.shake = 1;
  sfx('wrong');
  say(text, 'bad');
}

export function objective() {
  if (state.mode === 'win') return 'ESCAPED!';
  if (!has('key') && !state.locks[0]) return '1 · SEARCH THE DESK';
  if (!state.locks[0]) return '1 · UNLOCK THE BRASS LOCK';
  if (!has('gear') && !state.locks[1]) return state.paintingMoved ? '2 · SAFE CODE: 3 · 1 · 4' : '2 · CHECK THE PAINTING, THEN THE SAFE';
  if (!state.locks[1]) return '2 · FIT THE CRYSTAL GEAR';
  if (!has('crank')) return '3 · SEARCH THE BOOKSHELF';
  if (state.dial !== 3) return '3 · TURN THE SUN DIAL TO THE TOP';
  return 'OPEN THE DOOR!';
}

function startGame() {
  const keepMode = 'play';
  Object.assign(state, freshState());
  state.mode = keepMode;
  state.startedAt = performance.now();
  say('Locked in! Search the room — click anything that glows.', 'info', 4.5);
  sfx('unlock');
}

function unlock(i, text) {
  state.locks[i] = true;
  state.score += 300;
  state.sparkle = 1;
  sfx('unlock');
  say(text, 'good', 4.5);
  if (state.locks.every(Boolean)) {
    state.mode = 'win';
    state.score += Math.round(state.timeLeft) * 2;
    sfx('win');
    say('The door swings open into the sunrise!', 'good', 99);
  }
}

function clickDoor() {
  if (!state.locks[0]) {
    if (has('key')) unlock(0, 'CLICK! Lock 1 open — the brass key turns.');
    else wrong('Three locks. The top one wants a brass key.');
    return;
  }
  if (!state.locks[1]) {
    if (has('gear')) unlock(1, 'WHIRR! Lock 2 open — the crystal gear spins.');
    else wrong('Lock 2 is an empty crystal-gear socket.');
    return;
  }
  if (!state.locks[2]) {
    if (!has('crank')) { wrong('Lock 3 is a sun dial with no crank handle.'); return; }
    state.dial = (state.dial + 1) % 8;
    sfx('dial');
    if (state.dial === 3) unlock(2, 'CLUNK! The sun points up — lock 3 open!');
    else say(`The dial clicks… sun is ${3 - state.dial > 0 ? 3 - state.dial : 8 - (state.dial - 3)} turns from the top.`, 'info');
  }
}

function clickHotspot(id) {
  state.clicks++;
  if (id === 'drawer') {
    if (!state.drawerOpen) {
      state.drawerOpen = true;
      give('key', 'Found the BRASS KEY in the desk drawer!');
    } else say('The drawer is empty now. A star chart reads: “π opens what π sealed.”');
  } else if (id === 'painting') {
    if (!state.paintingMoved) {
      state.paintingMoved = true;
      state.score += 100;
      sfx('pickup');
      say('Behind the painting: glowing numbers  3 · 1 · 4', 'good', 5);
    } else say('The hidden clue glows: 3 · 1 · 4 — like π.');
  } else if (id === 'safe') {
    if (state.safeOpen) say('The safe is open and empty.');
    else { state.mode = 'keypad'; state.codeEntry = ''; sfx('key'); }
  } else if (id === 'books') {
    if (!state.booksSearched) {
      state.booksSearched = true;
      give('crank', 'Behind the red books: the SUN CRANK!');
    } else say('Astronomy, tides, lock mechanisms… nothing else hidden.');
  } else if (id === 'telescope') {
    say(state.paintingMoved
      ? 'Through the telescope: three stars, one moon, four comets. 3·1·4.'
      : 'Through the telescope: 3 bright stars, 1 moon, 4 comets… a clue?');
    sfx('key');
  } else if (id === 'window') {
    say('Dawn is coming. The window is barred — the door is the only way.');
    sfx('key');
  } else if (id === 'door') clickDoor();
}

// Keypad overlay geometry (shared with render.js)
export const KEYPAD = { x: 440, y: 120, w: 400, h: 480 };
export function keypadButton(x, y) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
  for (let i = 0; i < 12; i++) {
    const bx = KEYPAD.x + 42 + (i % 3) * 112;
    const by = KEYPAD.y + 168 + Math.floor(i / 3) * 72;
    if (x >= bx && x <= bx + 92 && y >= by && y <= by + 58) return keys[i];
  }
  if (x >= KEYPAD.x + KEYPAD.w - 58 && x <= KEYPAD.x + KEYPAD.w - 14 &&
      y >= KEYPAD.y + 14 && y <= KEYPAD.y + 58) return 'X';
  return null;
}

function pressKey(k) {
  sfx('key');
  if (k === 'X') { state.mode = 'play'; return; }
  if (k === 'C') { state.codeEntry = ''; return; }
  if (k === '✓') {
    if (state.codeEntry === CODE) {
      state.safeOpen = true;
      state.mode = 'play';
      give('gear', 'SAFE OPEN! Found the CRYSTAL GEAR!');
    } else {
      state.codeEntry = '';
      wrong('BZZT — wrong code. The clue is hidden in plain sight.');
    }
    return;
  }
  if (state.codeEntry.length < 3) state.codeEntry += k;
  if (state.codeEntry.length === 3) {
    // auto-check after a beat so the player sees the digits
    const entered = state.codeEntry;
    setTimeout(() => { if (state.mode === 'keypad' && state.codeEntry === entered) pressKey('✓'); }, 350);
  }
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  state.hover = null;
  if (state.mode === 'play') {
    for (const h of [...HOTSPOTS].reverse()) {
      if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) { state.hover = h.id; break; }
    }
  }
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  ensureAudio();
  const p = toGame(ev);
  if (state.mode === 'title') {
    if (p.x >= 490 && p.x <= 790 && p.y >= 500 && p.y <= 584) startGame();
    return;
  }
  if (state.mode === 'win' || state.mode === 'lose') {
    if (p.x >= 490 && p.x <= 790 && p.y >= 520 && p.y <= 604) startGame();
    return;
  }
  if (state.mode === 'keypad') {
    const k = keypadButton(p.x, p.y);
    if (k) pressKey(k);
    return;
  }
  if (state.mode !== 'play') return;
  // Hint button (top right of HUD, left of timer)
  if (p.x >= 1010 && p.x <= 1094 && p.y >= 12 && p.y <= 54) {
    state.hintUsed++;
    state.score = Math.max(0, state.score - 50);
    say('Hint: ' + objective().replace(/^\d · /, '').toLowerCase() + '.', 'info', 5);
    sfx('key');
    return;
  }
  for (const h of [...HOTSPOTS].reverse()) {
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
      clickHotspot(h.id);
      return;
    }
  }
});

addEventListener('keydown', (ev) => {
  if (state.mode === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { ensureAudio(); startGame(); }
  else if (state.mode === 'keypad') {
    if (/^[0-9]$/.test(ev.key)) pressKey(ev.key);
    else if (ev.key === 'Enter') pressKey('✓');
    else if (ev.key === 'Escape') pressKey('X');
    else if (ev.key === 'Backspace') pressKey('C');
  } else if ((state.mode === 'win' || state.mode === 'lose') && ev.key === 'Enter') startGame();
});

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(state, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.mode === 'play' || state.mode === 'keypad') {
    if (!shot) {
      state.elapsed += dt;
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.mode = 'lose';
        sfx('wrong');
        say('Dawn breaks — the observatory seals for another day.', 'bad', 99);
      }
    }
  }
  state.shake = Math.max(0, state.shake - dt * 2.4);
  state.sparkle = Math.max(0, state.sparkle - dt * 0.9);
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.fillStyle = '#06202b';
  ctx.fillRect(0, 0, innerWidth, innerHeight);
  ctx.translate(view.ox, view.oy);
  ctx.scale(view.scale, view.scale);
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * state.shake, (Math.random() - 0.5) * 6 * state.shake);
  draw(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for automated playthrough checks.
window.__escape = { state, startGame, clickHotspot, pressKey };
