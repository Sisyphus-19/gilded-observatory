// render.js — draws the whole observatory in one frame, screenshot-first:
// huge brass door with 3 locks, arched star window, keypad safe, inventory.
import { W, H, HOTSPOTS, KEYPAD, objective } from './main.js';

const GOLD = '#f6c453';
const GOLD_D = '#b97e1e';
const TEAL = '#0b3b4a';
const CREAM = '#fff3d6';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function text(c, s, x, y, size, color = CREAM, align = 'center', weight = 800) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px system-ui, "Segoe UI", sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function glow(c, x, y, r, color, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.restore();
}

// deterministic stars
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: 90 + ((i * 173) % 320),
  y: 105 + ((i * 97) % 340),
  r: 1 + (i % 3),
  p: i * 0.7,
}));

function drawWindow(c, t) {
  // arch frame
  c.fillStyle = '#5a3418';
  c.beginPath();
  c.moveTo(70, 470); c.lineTo(70, 240);
  c.arc(250, 240, 180, Math.PI, 0);
  c.lineTo(430, 470); c.closePath(); c.fill();
  c.save();
  c.beginPath();
  c.moveTo(86, 458); c.lineTo(86, 244);
  c.arc(250, 244, 164, Math.PI, 0);
  c.lineTo(414, 458); c.closePath(); c.clip();
  c.fillStyle = grad(c, 0, 80, 0, 380, [[0, '#071636'], [0.55, '#123a7a'], [1, '#7a3a8c']]);
  c.fillRect(70, 70, 360, 400);
  // aurora ribbons
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = ['rgba(64,255,190,0.5)', 'rgba(90,200,255,0.4)', 'rgba(255,110,220,0.32)'][i];
    c.lineWidth = 16 - i * 3;
    c.beginPath();
    for (let x = 70; x <= 430; x += 18) {
      const y = 150 + i * 34 + Math.sin(x / 70 + t * 0.6 + i) * 22;
      x === 70 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
  }
  for (const s of STARS) {
    c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2 + s.p);
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  // big moon
  glow(c, 340, 170, 90, '#ffe9a8', 0.55);
  c.fillStyle = '#ffeec0';
  c.beginPath(); c.arc(340, 170, 42, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f3d98b';
  c.beginPath(); c.arc(326, 158, 8, 0, Math.PI * 2); c.arc(354, 186, 6, 0, Math.PI * 2); c.fill();
  // constellation 3-1-4: three bright stars linked
  const pts = [[140, 300], [210, 250], [285, 315]];
  c.strokeStyle = 'rgba(255,230,150,0.85)'; c.lineWidth = 3;
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  pts.forEach(([x, y], i) => {
    glow(c, x, y, 34, '#ffe27a', 0.8);
    c.fillStyle = '#fff7cf';
    c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill();
    text(c, String([3, 1, 4][i]), x, y - 30, 30, '#ffe27a');
  });
  // hills
  c.fillStyle = '#0a2140';
  c.beginPath();
  c.moveTo(70, 470); c.quadraticCurveTo(180, 385, 270, 435);
  c.quadraticCurveTo(360, 480, 430, 420); c.lineTo(430, 470); c.closePath(); c.fill();
  // bars
  c.fillStyle = 'rgba(20,16,24,0.85)';
  for (const x of [150, 215, 280, 345]) c.fillRect(x, 92, 9, 378);
  c.restore();
  // curtains
  for (const side of [0, 1]) {
    const x = side ? 392 : 62;
    c.fillStyle = grad(c, x, 90, 46, 390, [[0, '#c1274d'], [1, '#7c1230']]);
    c.beginPath();
    c.moveTo(x, 92); c.lineTo(x + 46, 92);
    c.quadraticCurveTo(x + (side ? 6 : 40), 300, x + 38, 478);
    c.lineTo(x, 478); c.closePath(); c.fill();
  }
}

function drawBookshelf(c, state) {
  c.fillStyle = '#4a2a12';
  rr(c, 452, 118, 186, 332, 8); c.fill();
  c.fillStyle = '#2c1808';
  rr(c, 464, 130, 162, 308, 6); c.fill();
  const cols = ['#e63946', '#f6c453', '#2a9d8f', '#4361ee', '#9b5de5', '#f15bb5', '#00bbf9', '#80ed99'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 148 + shelf * 76;
    for (let i = 0; i < 7; i++) {
      const x = 472 + i * 21;
      const h = 52 + ((i * 13 + shelf * 7) % 14);
      const isRed = shelf === 1 && i === 3;
      c.fillStyle = isRed && !state.booksSearched ? '#ff2e4d' : cols[(i + shelf * 3) % cols.length];
      if (isRed && state.booksSearched) c.save(), c.translate(x + 9, y + 62), c.rotate(0.5), c.fillRect(-9, -h, 18, h), c.restore();
      else c.fillRect(x, y + 62 - h, 18, h);
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.fillRect(x + 3, y + 68 - h, 3, h - 12);
    }
    c.fillStyle = '#6b3d16';
    c.fillRect(464, y + 62, 162, 9);
  }
  if (!state.booksSearched) glow(c, 545, 262, 58, '#ff5a76', 0.35 + 0.15 * Math.sin(performance.now() / 300));
}

function drawPainting(c, state, t) {
  const slide = state.paintingMoved ? -152 : 0;
  // hidden clue behind
  c.fillStyle = '#12262e';
  rr(c, 656, 100, 178, 158, 8); c.fill();
  if (state.paintingMoved) {
    glow(c, 762, 178, 85, '#ffe27a', 0.5);
    text(c, '3·1·4', 762, 168, 48, '#ffe27a');
    text(c, 'π opens it', 762, 216, 23, CREAM);
  }
  // frame + canvas (slides right when moved)
  const x = 656 + slide;
  c.fillStyle = GOLD_D;
  rr(c, x, 100, 178, 158, 8); c.fill();
  c.fillStyle = grad(c, x, 112, 0, 134, [[0, '#1b2a6b'], [1, '#7a3a8c']]);
  rr(c, x + 12, 112, 154, 134, 5); c.fill();
  c.fillStyle = '#ffeec0';
  c.beginPath(); c.arc(x + 128, 142, 20, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 14; i++) {
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(x + 24 + ((i * 37) % 130), 122 + ((i * 23) % 90), 2.4, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = '#0a2140';
  c.beginPath();
  c.moveTo(x + 12, 246); c.quadraticCurveTo(x + 80, 185, x + 166, 230);
  c.lineTo(x + 166, 246); c.closePath(); c.fill();
  if (!state.paintingMoved) text(c, '?', x + 89, 272, 26, 'rgba(255,243,214,0.75)');
}

function drawSafe(c, state) {
  c.fillStyle = grad(c, 660, 282, 0, 182, [[0, '#3d5a66'], [1, '#1d323c']]);
  rr(c, 660, 282, 168, 182, 14); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 4;
  rr(c, 672, 294, 144, 158, 10); c.stroke();
  if (state.safeOpen) {
    c.fillStyle = '#0a1a20';
    rr(c, 684, 306, 120, 134, 8); c.fill();
    glow(c, 744, 370, 70, '#7af2ff', 0.35);
    text(c, 'OPEN', 744, 430, 26, '#7af2ff');
    return;
  }
  // display + mini keypad (the keypad in plain sight)
  c.fillStyle = '#07151b';
  rr(c, 688, 306, 112, 40, 7); c.fill();
  text(c, '• • •', 744, 327, 30, '#7af2ff');
  for (let i = 0; i < 9; i++) {
    const x = 692 + (i % 3) * 38, y = 358 + Math.floor(i / 3) * 32;
    c.fillStyle = '#e8f6f8';
    rr(c, x, y, 30, 25, 5); c.fill();
    text(c, String(i + 1), x + 15, y + 13, 17, '#12303c');
  }
  // (safe label is in the hover tooltip)
}

function drawDesk(c, state, t) {
  // desk top + body
  c.fillStyle = '#6b3d16';
  rr(c, 92, 468, 356, 26, 8); c.fill();
  c.fillStyle = '#4a2a12';
  rr(c, 108, 492, 324, 118, 8); c.fill();
  // drawer
  const open = state.drawerOpen;
  c.fillStyle = open ? '#2c1808' : '#7a4a1e';
  rr(c, 128, 504, 254, 82, 7); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3;
  rr(c, 128, 504, 254, 82, 7); c.stroke();
  if (open) {
    c.fillStyle = '#8a5a24';
    rr(c, 140, 548, 254, 52, 6); c.fill();
    text(c, 'star chart: π', 255, 530, 23, '#ffe27a');
  } else {
    glow(c, 255, 545, 62, '#ffe27a', 0.3 + 0.14 * Math.sin(t * 3));
    c.fillStyle = GOLD;
    c.beginPath(); c.arc(255, 545, 13, 0, Math.PI * 2); c.fill();
    text(c, 'OPEN ME', 255, 578, 20, CREAM);
  }
  // lamp
  glow(c, 412, 430, 95, '#ffd97a', 0.5);
  c.strokeStyle = GOLD_D; c.lineWidth = 7;
  c.beginPath(); c.moveTo(412, 468); c.lineTo(412, 438); c.stroke();
  c.fillStyle = '#ffb703';
  c.beginPath(); c.moveTo(382, 440); c.lineTo(442, 440); c.lineTo(426, 402); c.lineTo(398, 402); c.closePath(); c.fill();
  // papers + mug
  c.fillStyle = '#fff8e6';
  c.save(); c.translate(180, 458); c.rotate(-0.12); c.fillRect(-42, -12, 84, 24); c.restore();
  c.fillStyle = '#e63946';
  rr(c, 322, 438, 30, 32, 6); c.fill();
}

function drawTelescope(c) {
  c.save();
  c.translate(548, 520);
  c.rotate(-0.62);
  const g = c.createLinearGradient(-110, 0, 110, 0);
  g.addColorStop(0, '#8a5a10'); g.addColorStop(0.5, GOLD); g.addColorStop(1, '#ffe9a8');
  c.fillStyle = g;
  rr(c, -96, -21, 192, 42, 20); c.fill();
  c.fillStyle = '#123a7a';
  c.beginPath(); c.arc(92, 0, 17, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#7af2ff';
  c.beginPath(); c.arc(92, 0, 10, 0, Math.PI * 2); c.fill();
  c.restore();
  c.strokeStyle = '#3a2410'; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(548, 545); c.lineTo(492, 622);
  c.moveTo(548, 545); c.lineTo(606, 622);
  c.moveTo(548, 545); c.lineTo(548, 622);
  c.stroke();
}

function lockMedallion(c, x, y, open, kind, state, t) {
  glow(c, x, y, 74, open ? '#7dffb0' : '#ffe27a', open ? 0.45 : 0.3 + 0.12 * Math.sin(t * 3));
  c.fillStyle = open ? '#1d7a4a' : '#5a3418';
  c.beginPath(); c.arc(x, y, 52, 0, Math.PI * 2); c.fill();
  c.strokeStyle = open ? '#7dffb0' : GOLD; c.lineWidth = 6;
  c.beginPath(); c.arc(x, y, 52, 0, Math.PI * 2); c.stroke();
  if (kind === 'key') {
    c.strokeStyle = open ? '#d8ffe4' : GOLD; c.lineWidth = 8;
    c.beginPath(); c.arc(x - 14, y - 6, 15, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x - 2, y + 4); c.lineTo(x + 28, y + 22); c.stroke();
    c.beginPath(); c.moveTo(x + 18, y + 14); c.lineTo(x + 18, y + 28); c.stroke();
  } else if (kind === 'gear') {
    c.save(); c.translate(x, y); c.rotate(open ? t * 1.4 : 0.4);
    c.fillStyle = open ? '#a8f2ff' : '#7af2ff';
    for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-7, -38, 14, 20); }
    c.beginPath(); c.arc(0, 0, 25, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#12303c';
    c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
    c.restore();
  } else {
    // sun dial
    c.save(); c.translate(x, y); c.rotate((state.dial - 3) * Math.PI / 4);
    c.strokeStyle = open ? '#fff3b0' : GOLD; c.lineWidth = 7; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.beginPath();
      c.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
      c.lineTo(Math.cos(a) * (i === 6 ? 44 : 36), Math.sin(a) * (i === 6 ? 44 : 36));
      c.stroke();
    }
    c.fillStyle = '#ffb703';
    c.beginPath(); c.arc(0, 0, 21, 0, Math.PI * 2); c.fill();
    c.restore();
    // target marker at top
    c.fillStyle = '#7dffb0';
    c.beginPath();
    c.moveTo(x - 11, y - 70); c.lineTo(x + 11, y - 70); c.lineTo(x, y - 54);
    c.closePath(); c.fill();
  }
  text(c, open ? 'OPEN' : 'LOCKED', x, y + 72, 21, open ? '#7dffb0' : '#ffd97a');
}

function drawDoor(c, state, t) {
  const won = state.mode === 'win';
  // frame
  c.fillStyle = '#3a2410';
  rr(c, 876, 80, 346, 548, 18); c.fill();
  if (won) {
    const g = grad(c, 892, 96, 0, 516, [[0, '#fff3b0'], [0.5, '#ffb703'], [1, '#fb8500']]);
    c.fillStyle = g;
    rr(c, 892, 96, 314, 516, 12); c.fill();
    glow(c, 1049, 330, 320, '#ffe27a', 0.65);
    c.fillStyle = '#fff8dc';
    c.beginPath(); c.arc(1049, 470, 86, Math.PI, 0); c.fill();
    text(c, '☀ DAWN ☀', 1049, 210, 44, '#7a3a00');
    return;
  }
  c.fillStyle = grad(c, 892, 96, 314, 0, [[0, '#8a5a10'], [0.5, '#d99a2b'], [1, '#8a5a10']]);
  // (horizontal sheen via overlay below)
  c.fillStyle = '#a86f16';
  rr(c, 892, 96, 314, 516, 12); c.fill();
  c.fillStyle = 'rgba(255,233,168,0.28)';
  rr(c, 960, 96, 70, 516, 12); c.fill();
  c.strokeStyle = 'rgba(58,36,16,0.75)'; c.lineWidth = 5;
  for (const x of [970, 1049, 1128]) { c.beginPath(); c.moveTo(x, 104); c.lineTo(x, 604); c.stroke(); }
  for (const y of [250, 400]) { c.beginPath(); c.moveTo(900, y); c.lineTo(1198, y); c.stroke(); }
  // rivets
  c.fillStyle = GOLD;
  for (let i = 0; i < 8; i++) {
    c.beginPath(); c.arc(912, 126 + i * 66, 7, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(1186, 126 + i * 66, 7, 0, Math.PI * 2); c.fill();
  }
  text(c, '★ EXIT ★', 1049, 138, 40, '#fff3d6');
  lockMedallion(c, 1049, 218, state.locks[0], 'key', state, t);
  lockMedallion(c, 1049, 368, state.locks[1], 'gear', state, t);
  lockMedallion(c, 1049, 505, state.locks[2], 'sun', state, t);
}

function itemIcon(c, item, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (item === 'key') {
    c.strokeStyle = GOLD; c.lineWidth = 9;
    c.beginPath(); c.arc(-16, -8, 17, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-3, 3); c.lineTo(30, 24); c.stroke();
    c.beginPath(); c.moveTo(18, 15); c.lineTo(18, 32); c.stroke();
    c.beginPath(); c.moveTo(30, 24); c.lineTo(30, 38); c.stroke();
  } else if (item === 'gear') {
    c.fillStyle = '#7af2ff';
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.fillRect(-8, -40, 16, 22); c.restore(); }
    c.beginPath(); c.arc(0, 0, 27, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#12303c';
    c.beginPath(); c.arc(0, 0, 11, 0, Math.PI * 2); c.fill();
  } else if (item === 'crank') {
    c.strokeStyle = '#ffb703'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-30, 26); c.lineTo(4, -6); c.lineTo(30, -6); c.stroke();
    c.fillStyle = '#e63946';
    rr(c, 22, -26, 17, 42, 8); c.fill();
    c.fillStyle = GOLD;
    c.beginPath(); c.arc(-30, 26, 13, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
const ITEM_NAMES = { key: 'BRASS KEY', gear: 'CRYSTAL GEAR', crank: 'SUN CRANK' };

function drawHUD(c, state, t) {
  c.fillStyle = 'rgba(4,26,34,0.92)';
  c.fillRect(0, 0, W, 66);
  text(c, 'GILDED OBSERVATORY', 22, 34, 24, GOLD, 'left');
  // objective pill
  c.fillStyle = '#ffb703';
  rr(c, 392, 11, 500, 44, 22); c.fill();
  text(c, objective(), 642, 34, 25, '#3a2400');
  // hint button
  c.fillStyle = '#14586b';
  rr(c, 1010, 12, 84, 42, 12); c.fill();
  text(c, 'HINT', 1052, 34, 23, CREAM);
  // timer
  const m = Math.floor(state.timeLeft / 60);
  const s = Math.floor(state.timeLeft % 60);
  const urgent = state.timeLeft < 60 && state.mode === 'play';
  text(c, `${m}:${String(s).padStart(2, '0')}`, 1258, 34, 34, urgent && Math.sin(t * 6) > 0 ? '#ff5a76' : CREAM, 'right');
  // locks + score under objective? score right of title
  text(c, `★ ${state.score}`, 378, 34, 24, '#ffe27a', 'right');
}

function drawInventory(c, state) {
  c.fillStyle = 'rgba(4,26,34,0.95)';
  c.fillRect(0, 628, W, 92);
  text(c, '🎒 INVENTORY', 26, 674, 26, GOLD, 'left');
  const slots = ['key', 'gear', 'crank'];
  slots.forEach((item, i) => {
    const x = 300 + i * 210;
    const owned = state.inventory.includes(item);
    const used = (item === 'key' && state.locks[0]) || (item === 'gear' && state.locks[1]) || (item === 'crank' && state.locks[2]);
    c.fillStyle = owned ? '#14586b' : 'rgba(255,255,255,0.07)';
    rr(c, x, 640, 190, 68, 14); c.fill();
    c.strokeStyle = owned ? GOLD : 'rgba(255,255,255,0.22)';
    c.lineWidth = 3;
    rr(c, x, 640, 190, 68, 14); c.stroke();
    if (owned) {
      itemIcon(c, item, x + 44, 674, 0.72);
      text(c, used ? 'USED ✓' : ITEM_NAMES[item], x + 122, 674, 20, used ? '#7dffb0' : CREAM);
    } else {
      text(c, '? ? ?', x + 95, 674, 26, 'rgba(255,243,214,0.4)');
    }
  });
  const open = state.locks.filter(Boolean).length;
  text(c, `🔓 ${open} / 3 LOCKS`, 1248, 674, 30, open === 3 ? '#7dffb0' : '#ffd97a', 'right');
}

function drawMessage(c, state) {
  const now = performance.now() / 1000;
  if (!state.message || (state.messageUntil && now > state.messageUntil && state.mode !== 'win' && state.mode !== 'lose')) return;
  const colors = { info: '#14586b', good: '#1d7a4a', bad: '#a4133c' };
  c.font = '800 27px system-ui, sans-serif';
  const w = Math.min(1080, c.measureText(state.message).width + 56);
  c.fillStyle = colors[state.messageKind] || colors.info;
  rr(c, (W - w) / 2, 574, w, 48, 24); c.fill();
  c.strokeStyle = 'rgba(255,243,214,0.7)'; c.lineWidth = 2;
  rr(c, (W - w) / 2, 574, w, 48, 24); c.stroke();
  text(c, state.message, W / 2, 599, 27, '#ffffff');
}

function drawKeypad(c, state) {
  c.fillStyle = 'rgba(2,14,20,0.72)';
  c.fillRect(0, 0, W, H);
  const { x, y, w, h } = KEYPAD;
  c.fillStyle = grad(c, x, y, 0, h, [[0, '#2c4a56'], [1, '#12262e']]);
  rr(c, x, y, w, h, 24); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 5;
  rr(c, x, y, w, h, 24); c.stroke();
  text(c, '🔐 KEYPAD SAFE', x + w / 2, y + 46, 36, GOLD);
  text(c, 'Enter the 3-digit code', x + w / 2, y + 86, 23, CREAM);
  c.fillStyle = '#07151b';
  rr(c, x + 70, y + 108, w - 140, 52, 12); c.fill();
  const shown = (state.codeEntry + '•••').slice(0, 3).split('').join('  ');
  text(c, shown, x + w / 2, y + 135, 40, '#7af2ff');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];
  keys.forEach((k, i) => {
    const bx = x + 42 + (i % 3) * 112;
    const by = y + 168 + Math.floor(i / 3) * 72;
    c.fillStyle = k === '✓' ? '#1d7a4a' : k === 'C' ? '#a4133c' : '#e8f6f8';
    rr(c, bx, by, 92, 58, 14); c.fill();
    text(c, k, bx + 46, by + 30, 34, k === '✓' || k === 'C' ? '#fff' : '#12303c');
  });
  c.fillStyle = '#a4133c';
  rr(c, x + w - 58, y + 14, 44, 44, 12); c.fill();
  text(c, '✕', x + w - 36, y + 37, 26, '#fff');
}

function bigButton(c, label, y = 500) {
  glow(c, 640, y + 42, 220, '#ffb703', 0.45);
  c.fillStyle = grad(c, 490, y, 0, 84, [[0, '#ffd166'], [1, '#fb8500']]);
  rr(c, 490, y, 300, 84, 42); c.fill();
  c.strokeStyle = '#fff3d6'; c.lineWidth = 4;
  rr(c, 490, y, 300, 84, 42); c.stroke();
  text(c, label, 640, y + 44, 40, '#3a2400');
}

function drawTitle(c, state, t) {
  c.fillStyle = 'rgba(3,18,28,0.55)';
  c.fillRect(0, 66, W, 562);
  text(c, 'THE GILDED', 640, 168, 84, GOLD);
  text(c, 'OBSERVATORY', 640, 252, 96, '#ffffff');
  text(c, '🔐  ESCAPE ROOM  ·  3 LOCKS  ·  5 MINUTES  🔐', 640, 330, 34, '#7af2ff');
  text(c, 'Search the room. Crack the safe. Turn the sun dial.', 640, 392, 32, CREAM);
  text(c, 'The clue is hidden in plain sight…', 640, 438, 28, '#ffd97a');
  bigButton(c, '▶  ESCAPE!', 500);
}

function drawEnd(c, state) {
  const won = state.mode === 'win';
  c.fillStyle = won ? 'rgba(58,36,0,0.45)' : 'rgba(10,6,24,0.72)';
  c.fillRect(0, 66, W, 562);
  text(c, won ? 'YOU ESCAPED!' : 'DAWN SEALS THE DOOR', 640, 210, won ? 88 : 64, won ? '#ffe27a' : '#cdb4ff');
  const used = Math.round(state.elapsed);
  text(c, won
    ? `Out with ${Math.floor(state.timeLeft / 60)}:${String(Math.floor(state.timeLeft % 60)).padStart(2, '0')} to spare!`
    : `You opened ${state.locks.filter(Boolean).length} of 3 locks. Try again!`, 640, 292, 36, '#ffffff');
  text(c, `★ SCORE  ${state.score}     ⏱ ${used}s     👆 ${state.clicks} clicks`, 640, 356, 34, '#7af2ff');
  if (won) {
    const grade = state.score >= 2200 ? 'S — MASTER ESCAPIST' : state.score >= 1800 ? 'A — STAR SLEUTH' : 'B — DAWN RUNNER';
    text(c, grade, 640, 424, 42, GOLD);
  }
  bigButton(c, 'PLAY AGAIN', 520);
}

export function draw(c, state, t) {
  // wall + floor
  c.fillStyle = grad(c, 0, 66, 0, 562, [[0, '#0e4a5e'], [0.7, '#0b3b4a'], [1, '#072a36']]);
  c.fillRect(0, 66, W, 562);
  // wall panels
  c.strokeStyle = 'rgba(246,196,83,0.16)'; c.lineWidth = 3;
  for (let x = 60; x < W; x += 160) { c.beginPath(); c.moveTo(x, 76); c.lineTo(x, 560); c.stroke(); }
  c.fillStyle = grad(c, 0, 540, 0, 88, [[0, '#7a4a1e'], [1, '#4a2a12']]);
  c.fillRect(0, 540, W, 88);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
  for (let x = -100; x < W + 100; x += 110) {
    c.beginPath(); c.moveTo(x, 628); c.lineTo(x + 60, 540); c.stroke();
  }
  // rug
  c.fillStyle = '#a4133c';
  c.beginPath(); c.ellipse(560, 606, 330, 34, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 4;
  c.beginPath(); c.ellipse(560, 606, 300, 26, 0, 0, Math.PI * 2); c.stroke();

  drawWindow(c, t);
  drawBookshelf(c, state);
  drawPainting(c, state, t);
  drawSafe(c, state);
  drawDesk(c, state, t);
  drawTelescope(c);
  drawDoor(c, state, t);

  // hover outline + label
  if (state.mode === 'play' && state.hover) {
    const h = HOTSPOTS.find((s) => s.id === state.hover);
    if (h) {
      c.strokeStyle = '#ffe27a'; c.lineWidth = 4;
      c.setLineDash([12, 8]);
      rr(c, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 16); c.stroke();
      c.setLineDash([]);
      c.font = '800 24px system-ui, sans-serif';
      const w = c.measureText(h.label).width + 36;
      const lx = Math.min(Math.max(h.x + h.w / 2, w / 2 + 8), W - w / 2 - 8);
      const ly = Math.max(96, h.y - 26);
      c.fillStyle = 'rgba(4,26,34,0.92)';
      rr(c, lx - w / 2, ly - 22, w, 44, 22); c.fill();
      text(c, h.label, lx, ly, 24, '#ffe27a');
    }
  }

  // sparkles after a find
  if (state.sparkle > 0) {
    for (let i = 0; i < 26; i++) {
      const x = 140 + ((i * 211) % 1000);
      const y = 140 + ((i * 137) % 420) - (1 - state.sparkle) * 60;
      c.globalAlpha = state.sparkle;
      text(c, '✦', x, y, 22 + (i % 3) * 8, i % 2 ? '#ffe27a' : '#7af2ff');
    }
    c.globalAlpha = 1;
  }

  drawHUD(c, state, t);
  drawInventory(c, state);
  if (state.mode === 'play') drawMessage(c, state);
  if (state.mode === 'keypad') drawKeypad(c, state);
  if (state.mode === 'title') drawTitle(c, state, t);
  if (state.mode === 'win' || state.mode === 'lose') drawEnd(c, state);
}
