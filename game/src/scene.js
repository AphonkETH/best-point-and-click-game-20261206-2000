// The painted island: dusk sky, sea, rocks and the lighthouse of Pulau Sari.
// Everything is drawn in code — no image files — and the picture changes with the
// story: the door opens, the lamp room glows, and dawn breaks when the lamp is lit.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HORIZON_Y = 368;
export const GROUND_Y = 478;

/** Deterministic pseudo-random numbers, so a staged screenshot is the same every run. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rand = mulberry32(20261206);
  const out = [];
  for (let i = 0; i < 110; i += 1) {
    out.push({ x: rand() * VIEW_W, y: rand() * 300, r: 0.5 + rand() * 1.3, tw: rand() * Math.PI * 2 });
  }
  return out;
})();

const GRASS_BLADES = (() => {
  const rand = mulberry32(77);
  const out = [];
  for (let i = 0; i < 46; i += 1) out.push({ x: 92 + rand() * 150, h: 26 + rand() * 34, lean: (rand() - 0.5) * 22 });
  return out;
})();

const ROCKS = [
  { x: 30, y: 640, rx: 90, ry: 42, c: '#3a3348' },
  { x: 120, y: 690, rx: 130, ry: 48, c: '#2e2a3e' },
  { x: 1180, y: 660, rx: 110, ry: 52, c: '#332f42' },
  { x: 1240, y: 600, rx: 70, ry: 34, c: '#3a3348' },
  { x: 660, y: 690, rx: 60, ry: 22, c: '#2e2a3e' },
];

function sky(ctx, dawn, time) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 40);
  if (dawn <= 0) {
    g.addColorStop(0, '#171d38'); g.addColorStop(0.55, '#46386b'); g.addColorStop(1, '#e8863a');
  } else {
    g.addColorStop(0, '#7fa8c9'); g.addColorStop(0.55, '#e8b07a'); g.addColorStop(1, '#ffd98f');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, HORIZON_Y + 40);
  // Stars fade as dawn comes.
  if (dawn < 0.7) {
    for (const s of STARS) {
      const a = (0.35 + 0.65 * Math.abs(Math.sin(time * 0.7 + s.tw))) * (1 - dawn);
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Moon, and a low sun once dawn breaks.
  ctx.save();
  ctx.globalAlpha = 1 - dawn;
  ctx.fillStyle = '#f7ead0';
  ctx.shadowColor = '#f7ead0'; ctx.shadowBlur = 34;
  ctx.beginPath(); ctx.arc(168, 108, 34, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e8d9b4';
  ctx.beginPath(); ctx.arc(156, 100, 7, 0, Math.PI * 2); ctx.arc(180, 120, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (dawn > 0) {
    ctx.save();
    ctx.globalAlpha = dawn;
    ctx.fillStyle = '#ffdf8a';
    ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 50;
    ctx.beginPath(); ctx.arc(1120, 150 - dawn * 40, 30, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Slow clouds.
  ctx.fillStyle = dawn > 0.5 ? 'rgba(255,240,210,0.5)' : 'rgba(70,56,107,0.75)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((time * 6 + i * 430) % 1500) - 120;
    const cy = 96 + i * 62;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 84, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sea(ctx, dawn, time) {
  const g = ctx.createLinearGradient(0, HORIZON_Y, 0, GROUND_Y);
  g.addColorStop(0, dawn > 0.5 ? '#7fa8b8' : '#2c4a6b');
  g.addColorStop(1, dawn > 0.5 ? '#4a7d8f' : '#16283f');
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON_Y, VIEW_W, GROUND_Y - HORIZON_Y);
  // Moon path on the water.
  ctx.save();
  ctx.globalAlpha = 0.28 * (1 - dawn);
  ctx.fillStyle = '#f7ead0';
  for (let i = 0; i < 9; i += 1) {
    const w = 60 + i * 26;
    ctx.fillRect(168 - w / 2 + Math.sin(time + i) * 8, HORIZON_Y + 6 + i * 11, w, 3);
  }
  ctx.restore();
  // Rolling wave strokes.
  ctx.strokeStyle = dawn > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(190,220,255,0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = HORIZON_Y + 22 + row * 22;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + time * 1.4 + row * 1.7) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Two fishing boats waiting out at sea.
  drawBoat(ctx, 300, HORIZON_Y + 8, 1, dawn);
  drawBoat(ctx, 640, HORIZON_Y + 14, 0.7, dawn);
}

function drawBoat(ctx, x, y, scale, dawn) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = dawn > 0.5 ? '#3a2c22' : '#101623';
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(24, 12); ctx.lineTo(-24, 12); ctx.closePath(); ctx.fill();
  ctx.fillRect(-2, -26, 3, 28);
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(20, -4); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function ground(ctx, dawn) {
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
  g.addColorStop(0, dawn > 0.5 ? '#8a7a5c' : '#4a3d33');
  g.addColorStop(1, dawn > 0.5 ? '#6b5c44' : '#241f2b');
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  // Sandy path from the bottom of the frame up to the lighthouse door.
  ctx.fillStyle = dawn > 0.5 ? '#c9b183' : '#6b5b45';
  ctx.beginPath();
  ctx.moveTo(560, VIEW_H); ctx.bezierCurveTo(620, 660, 760, 640, 900, 600);
  ctx.bezierCurveTo(980, 580, 1020, 570, 1050, 560);
  ctx.lineTo(1085, 560); ctx.bezierCurveTo(1060, 580, 1020, 596, 940, 616);
  ctx.bezierCurveTo(800, 652, 700, 676, 660, VIEW_H);
  ctx.closePath(); ctx.fill();
  // Grass tufts and pebbles.
  ctx.strokeStyle = dawn > 0.5 ? '#5c7a3a' : '#3d4a2c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 173) % 1240 + 20;
    const y = GROUND_Y + 30 + ((i * 97) % 190);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 12); ctx.moveTo(x + 4, y); ctx.lineTo(x + 8, y - 10);
    ctx.stroke();
  }
  for (const r of ROCKS) {
    ctx.fillStyle = r.c;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.ellipse(r.x - r.rx * 0.3, r.y - r.ry * 0.45, r.rx * 0.45, r.ry * 0.4, 0, Math.PI, 0); ctx.fill();
  }
}

/** The lighthouse tower, its lamp room and its arched door. */
function lighthouse(ctx, state, time) {
  const lit = state.flags.lampLit;
  const dawn = state.dawn;
  const doorOpen = state.flags.doorOpen;
  // Tower body: coral bands on warm white.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(986, 566); ctx.lineTo(1008, 168); ctx.lineTo(1096, 168); ctx.lineTo(1118, 566); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = dawn > 0.5 ? '#f2e3c8' : '#efe3d0';
  ctx.fillRect(980, 160, 144, 410);
  ctx.fillStyle = '#d96a4a';
  ctx.fillRect(980, 300, 144, 62);
  ctx.fillRect(980, 452, 144, 62);
  // Soft shading on the tower's left edge.
  const shade = ctx.createLinearGradient(986, 0, 1118, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.28)'); shade.addColorStop(0.25, 'rgba(0,0,0,0)');
  shade.addColorStop(0.85, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = shade; ctx.fillRect(980, 160, 144, 410);
  ctx.restore();
  // Small round window.
  ctx.fillStyle = '#2a2438';
  ctx.beginPath(); ctx.arc(1052, 250, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1052, 250, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1052, 237); ctx.lineTo(1052, 263); ctx.moveTo(1039, 250); ctx.lineTo(1065, 250); ctx.stroke();
  // Gallery railing under the lamp room.
  ctx.strokeStyle = '#3a2f28'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(996, 168); ctx.lineTo(1108, 168); ctx.stroke();
  for (let x = 1004; x <= 1100; x += 14) {
    ctx.beginPath(); ctx.moveTo(x, 168); ctx.lineTo(x, 150); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(1000, 150); ctx.lineTo(1104, 150); ctx.stroke();
  // Lamp room: glass, brass frame, the great lamp inside.
  ctx.fillStyle = '#3a2f28';
  ctx.fillRect(1006, 108, 92, 42);
  const glass = ctx.createLinearGradient(1010, 112, 1094, 112);
  if (lit) { glass.addColorStop(0, '#ffd98a'); glass.addColorStop(0.5, '#fff3c0'); glass.addColorStop(1, '#ffd98a'); }
  else { glass.addColorStop(0, '#2c3550'); glass.addColorStop(0.5, '#46507a'); glass.addColorStop(1, '#2c3550'); }
  ctx.fillStyle = glass;
  ctx.fillRect(1012, 114, 80, 30);
  ctx.strokeStyle = '#3a2f28'; ctx.lineWidth = 3;
  for (let x = 1032; x <= 1072; x += 20) { ctx.beginPath(); ctx.moveTo(x, 114); ctx.lineTo(x, 144); ctx.stroke(); }
  // Dome.
  ctx.fillStyle = '#a8433a';
  ctx.beginPath(); ctx.moveTo(1002, 110); ctx.quadraticCurveTo(1052, 66, 1102, 110); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(1052, 70, 5, 0, Math.PI * 2); ctx.fill();
  // When the lamp burns, its beam sweeps the sky and sea.
  if (lit) {
    const angle = Math.sin(time * 0.45) * 0.5;
    ctx.save();
    ctx.translate(1052, 129);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255,226,140,0.8)');
    beam.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(560, -78); ctx.lineTo(560, 78); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.65 + 0.2 * Math.sin(time * 3);
    ctx.fillStyle = '#ffe9a8';
    ctx.shadowColor = '#ffcf6e'; ctx.shadowBlur = 60;
    ctx.beginPath(); ctx.arc(1052, 129, 26, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Arched wooden door at the tower's foot.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1022, 566); ctx.lineTo(1022, 500);
  ctx.quadraticCurveTo(1022, 472, 1052, 472);
  ctx.quadraticCurveTo(1082, 472, 1082, 500);
  ctx.lineTo(1082, 566); ctx.closePath();
  if (doorOpen) {
    // Warm lamp room inside, and the great lamp on its stand.
    const warm = ctx.createLinearGradient(1022, 470, 1082, 566);
    warm.addColorStop(0, '#ffdf9a'); warm.addColorStop(1, '#b97a2e');
    ctx.fillStyle = warm; ctx.fill();
    ctx.fillStyle = '#3a2f28'; ctx.fillRect(1046, 520, 12, 46);
    ctx.fillStyle = '#7a5a28'; ctx.beginPath(); ctx.ellipse(1052, 522, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#8a8a7a';
    ctx.beginPath(); ctx.arc(1052, 506, 9, 0, Math.PI * 2); ctx.fill();
    if (state.flags.lampLit) {
      ctx.save(); ctx.shadowColor = '#ffcf6e'; ctx.shadowBlur = 30;
      ctx.fillStyle = '#fff3c0'; ctx.beginPath(); ctx.arc(1052, 506, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // The open door leaf, swung out to the right.
    ctx.fillStyle = '#5a3d24';
    ctx.beginPath(); ctx.moveTo(1082, 566); ctx.lineTo(1082, 500); ctx.quadraticCurveTo(1082, 472, 1106, 480);
    ctx.lineTo(1112, 566); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,223,154,0.25)';
    ctx.beginPath(); ctx.ellipse(1052, 566, 90, 10, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#5a3d24'; ctx.fill();
    ctx.strokeStyle = '#3a2716'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1052, 476); ctx.lineTo(1052, 566); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1022, 520); ctx.lineTo(1082, 520); ctx.stroke();
    // Brass handle and keyhole.
    ctx.fillStyle = '#d8a84a';
    ctx.beginPath(); ctx.arc(1072, 522, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1a08';
    ctx.beginPath(); ctx.arc(1064, 540, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(1062, 540, 4, 7);
  }
  ctx.restore();
  // Stone step.
  ctx.fillStyle = '#6b5b45';
  ctx.fillRect(1008, 562, 92, 10);
}

function props(ctx, state, time) {
  const dawn = state.dawn;
  // Crate by the wall, lid ajar once opened.
  ctx.save();
  ctx.translate(320, 552);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(-36, -26, 72, 52);
  ctx.strokeStyle = '#4a3418'; ctx.lineWidth = 3;
  ctx.strokeRect(-36, -26, 72, 52);
  ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(36, 0); ctx.moveTo(0, -26); ctx.lineTo(0, 26); ctx.stroke();
  if (state.flags.crateOpened) {
    ctx.fillStyle = '#8a6a40';
    ctx.beginPath(); ctx.moveTo(-36, -26); ctx.lineTo(-30, -48); ctx.lineTo(42, -48); ctx.lineTo(36, -26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a3418'; ctx.stroke();
  } else {
    ctx.fillStyle = '#8a6a40'; ctx.fillRect(-38, -32, 76, 8);
    ctx.strokeStyle = '#4a3418'; ctx.strokeRect(-38, -32, 76, 8);
  }
  ctx.restore();
  // Tall grass where the spectacles fell.
  ctx.strokeStyle = dawn > 0.5 ? '#6b8a3a' : '#4a5c2e';
  ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const b of GRASS_BLADES) {
    const sway = Math.sin(time * 0.9 + b.x) * 3;
    ctx.beginPath();
    ctx.moveTo(b.x, 606);
    ctx.quadraticCurveTo(b.x + b.lean * 0.4 + sway, 606 - b.h * 0.6, b.x + b.lean + sway, 606 - b.h);
    ctx.stroke();
  }
  if (state.flags.spectaclesFound && !state.flags.spectaclesGiven) {
    // A glint where the spectacles lie, before Nara picks them up — handled by the flag:
    // they sit in the grass until the search, then move to the satchel.
  }
  // A standing harbour lantern on the path, lit once the great lamp burns.
  ctx.save();
  ctx.translate(760, 556);
  ctx.fillStyle = '#2a2438'; ctx.fillRect(-3, -64, 6, 64);
  ctx.fillStyle = '#3a2f28'; ctx.fillRect(-13, -84, 26, 22);
  ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#46507a';
  ctx.fillRect(-9, -80, 18, 14);
  if (state.flags.lampLit) {
    ctx.save(); ctx.shadowColor = '#ffcf6e'; ctx.shadowBlur = 26;
    ctx.fillStyle = '#fff3c0'; ctx.fillRect(-9, -80, 18, 14); ctx.restore();
  }
  ctx.fillStyle = '#a8433a';
  ctx.beginPath(); ctx.moveTo(-15, -84); ctx.lineTo(0, -98); ctx.lineTo(15, -84); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Fireflies drifting over the grass until dawn.
  if (dawn < 0.8) {
    for (let i = 0; i < 14; i += 1) {
      const fx = 120 + ((i * 137 + time * 12) % 900);
      const fy = 500 + Math.sin(time * 0.8 + i * 2.1) * 26;
      ctx.globalAlpha = (0.4 + 0.6 * Math.abs(Math.sin(time * 1.6 + i))) * (1 - dawn);
      ctx.fillStyle = '#e8ffb0';
      ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/** Paint one frame of the island. `state.dawn` is 0 at dusk, 1 at full dawn. */
export function paintScene(ctx, state, time) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  sky(ctx, state.dawn, time);
  sea(ctx, state.dawn, time);
  ground(ctx, state.dawn);
  props(ctx, state, time);
  lighthouse(ctx, state, time);
  // Warm vignette so the scene reads like a painted book illustration.
  const v = ctx.createRadialGradient(640, 340, 300, 640, 360, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(10,8,20,0.34)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
