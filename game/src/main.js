// Boot and the one loop: Nara walks where she is told, the island paints itself
// behind her, and the story moves one puzzle at a time until the lamp is lit.
//
// ?shot=cover|dialogue|puzzle|ending stages that scene for a screenshot instead
// of running the loop, and sets window.__shotReady. ?selftest=1 plays the whole
// game through its own real actions and writes PASS or FAIL into #selftest-result.
import { createDialoguePlayer } from './dialogue.js';
import { createInventory } from './inventory.js';
import { createSounds } from './audio.js';
import { createInput } from './input.js';
import { activateHotspot, objectiveFor, visibleHotspots } from './puzzles.js';
import { drawDarma, drawDarmaSpectacles, drawMochi, drawNara } from './characters.js';
import { paintScene } from './scene.js';
import { stageShot, runSelfTest } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const elements = {
  objective: document.getElementById('objective'),
  mute: document.getElementById('mute'),
  hoverLabel: document.getElementById('hover-label'),
  dialogueBox: document.getElementById('dialogue'),
  speaker: document.getElementById('speaker'),
  dialogueText: document.getElementById('dialogue-text'),
  inventorySlots: document.getElementById('inventory-slots'),
  titleCard: document.getElementById('title-card'),
  beginButton: document.getElementById('begin'),
  endingCard: document.getElementById('ending-card'),
  endingText: document.getElementById('ending-text'),
  endingStats: document.getElementById('ending-stats'),
  againButton: document.getElementById('again'),
  toast: document.getElementById('toast'),
  status: document.getElementById('status'),
  selftestResult: document.getElementById('selftest-result'),
};

export function freshState() {
  return {
    flags: {
      talked: false,
      spectaclesFound: false,
      spectaclesGiven: false,
      keyGiven: false,
      crateOpened: false,
      doorOpen: false,
      lampOiled: false,
      lampLit: false,
      catPetted: false,
    },
    catFollows: false,
    dawn: 0,
    moves: 0,
    startedAt: null,
  };
}

const game = {
  state: freshState(),
  // Nara's walk: she walks to a point, then the pending action answers at once.
  nara: { x: 620, y: 640, facing: 1, phase: 0, walking: false, targetX: null, pending: null },
  cat: { x: 392, y: 606, phase: 0 },
  hover: null,
  ending: false,
  endingShown: false,
  started: false,
  time: 0,
  dialogue: null,
  inventory: null,
  sounds: null,
  input: null,
};

game.dialogue = createDialoguePlayer({
  box: elements.dialogueBox,
  speakerEl: elements.speaker,
  textEl: elements.dialogueText,
});
game.inventory = createInventory(elements.inventorySlots);
game.sounds = createSounds();
game.input = createInput(canvas, game, { hoverLabel: elements.hoverLabel, status: elements.status });

let toastTimer = 0;
game.toast = (text) => {
  elements.toast.textContent = text;
  elements.toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { elements.toast.hidden = true; }, 3200);
};

game.toggleMute = () => {
  game.sounds.start();
  game.sounds.setMuted(!game.sounds.muted);
  elements.mute.classList.toggle('off', game.sounds.muted);
  elements.mute.textContent = game.sounds.muted ? '♪̸' : '♪';
};
elements.mute.addEventListener('click', () => game.toggleMute());

function updateObjective() {
  elements.objective.textContent = objectiveFor(game.state);
}

game.walkToPoint = (x, y) => {
  const nara = game.nara;
  nara.targetX = Math.max(70, Math.min(1200, x));
  nara.pending = null;
  nara.walking = true;
  nara.facing = nara.targetX >= nara.x ? 1 : -1;
};

game.walkToHotspot = (hotspot) => {
  const nara = game.nara;
  nara.targetX = Math.max(70, Math.min(1200, hotspot.standX));
  nara.pending = hotspot;
  nara.walking = true;
  nara.facing = nara.targetX >= nara.x ? 1 : -1;
};

game.beginEnding = () => {
  if (game.ending) return;
  game.ending = true;
  game.sounds.success();
  const seconds = game.state.startedAt ? Math.round((Date.now() - game.state.startedAt) / 1000) : 0;
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  window.setTimeout(() => {
    elements.endingText.textContent =
      'Nara watches the beam turn over the dark water, and one by one the fishing boats turn for home. ' +
      'Pak Darma is asleep in his chair, spectacles on, smiling. The light is home — and so is she.';
    elements.endingStats.textContent =
      `Finished in ${minutes > 0 ? `${minutes}m ` : ''}${secs}s · ${game.state.moves} things touched · every puzzle solved from the story`;
    elements.endingCard.hidden = false;
    game.endingShown = true;
    game.input.clearHover();
  }, 2600);
};

function resetGame() {
  game.state = freshState();
  game.state.startedAt = Date.now();
  game.nara = { x: 620, y: 640, facing: 1, phase: 0, walking: false, targetX: null, pending: null };
  game.cat = { x: 392, y: 606, phase: 0 };
  game.hover = null;
  game.ending = false;
  game.endingShown = false;
  game.dialogue.close();
  game.inventory.clear();
  elements.endingCard.hidden = true;
  elements.titleCard.hidden = true;
  updateObjective();
}

elements.beginButton.addEventListener('click', () => {
  game.sounds.start();
  game.started = true;
  resetGame();
  game.dialogue.say([
    { who: 'Nara', text: 'Dusk on Pulau Sari. The lamp is out, the boats come home at dawn — and Pak Darma cannot find his spectacles.' },
    { who: 'Nara', text: 'I will find them. I will light the lamp. One night, one light.' },
  ]);
});
elements.againButton.addEventListener('click', () => {
  game.sounds.click();
  resetGame();
  updateObjective();
});

/** One frame: advance the walk, the cat, the dawn, and paint the island. */
function frame(dt, time) {
  const nara = game.nara;
  if (nara.walking && nara.targetX !== null) {
    const speed = 270;
    const dx = nara.targetX - nara.x;
    const step = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
    nara.x += step;
    nara.phase += dt * 9;
    if (Math.abs(dx) <= 1.5) {
      nara.walking = false;
      nara.targetX = null;
      const pending = nara.pending;
      nara.pending = null;
      if (pending) activateHotspot(game, pending);
    }
    if (Math.floor(nara.phase * 2) !== Math.floor((nara.phase - dt * 9) * 2)) game.sounds.step();
  } else {
    nara.phase += dt * 0.6;
  }
  // Mochi trots after Nara once petted, keeping a little distance.
  if (game.state.catFollows) {
    const want = nara.x - nara.facing * 52;
    const dx = want - game.cat.x;
    if (Math.abs(dx) > 4) {
      game.cat.x += Math.sign(dx) * Math.min(Math.abs(dx), 200 * dt);
      game.cat.phase += dt * 8;
    }
  } else {
    game.cat.phase += dt * 0.6;
  }
  // Dawn breaks slowly once the lamp burns.
  if (game.state.flags.lampLit && game.state.dawn < 1) {
    game.state.dawn = Math.min(1, game.state.dawn + dt * 0.12);
  }
  game.dialogue.tick(dt);
  paintScene(ctx, game.state, time);
  // Darma, seated by the door, spectacles on once Nara returns them.
  drawDarma(ctx, 905, 600, time, game.dialogue.active);
  if (game.state.flags.spectaclesGiven) drawDarmaSpectacles(ctx, 905, 600);
  // Mochi, curled by the crate or following Nara.
  drawMochi(ctx, game.cat.x, game.cat.y, time, game.state.catFollows, game.cat.phase);
  // Nara herself, walking the island.
  drawNara(ctx, nara.x, nara.y, nara.facing, nara.phase, nara.walking);
  // A soft glint marks every hotspot, so three of them always look usable.
  if (game.started && !game.ending) {
    const spots = visibleHotspots(game.state);
    for (let i = 0; i < spots.length; i += 1) {
      const h = spots[i];
      const gx = h.x + h.w / 2;
      const gy = h.y - 8;
      const twinkle = 0.45 + 0.3 * Math.sin(time * 2.2 + i * 1.7);
      ctx.save();
      ctx.globalAlpha = twinkle;
      ctx.strokeStyle = '#ffcf6e';
      ctx.fillStyle = '#ffe9a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 9); ctx.lineTo(gx, gy + 9);
      ctx.moveTo(gx - 9, gy); ctx.lineTo(gx + 9, gy);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(gx, gy, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // A soft glow ring marks the hovered hotspot — the cursor says what answers.
  if (game.hover && !game.ending) {
    const h = game.hover;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,207,110,0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 24;
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 + 8, h.h / 2 + 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  frame(dt, game.time);
  if (!shot) window.requestAnimationFrame(loop);
}

// The title card shows over the live island; the loop runs behind it.
updateObjective();
if (shot) {
  stageShot(game, { frame, ctx, elements, shot, resetGame });
} else if (selftest) {
  window.addEventListener('load', () => {
    // Let the first frame paint, then play the game through its own actions.
    window.setTimeout(() => runSelfTest(game, { frame, elements }), 300);
  });
  window.requestAnimationFrame(loop);
} else {
  window.requestAnimationFrame(loop);
}
