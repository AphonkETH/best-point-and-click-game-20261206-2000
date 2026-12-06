// Screenshot staging and the self-test. Both drive the real game — staging sets
// the story flags and inventory the way play would, then paints one fixed frame;
// the self-test plays the whole game through its own hotspot actions and checks
// every puzzle, so a screenshot is never a drawing of a state the game cannot reach.
import { activateHotspot, HOTSPOTS, objectiveFor } from './puzzles.js';
import { ITEM_MATCHES, ITEM_OIL_CAN, ITEM_SPECTACLES } from './inventory.js';

const FIXED_TIME = 4.2;

function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

function dismissDialogue(game) {
  let guard = 0;
  while (game.dialogue.active && guard < 120) {
    game.dialogue.advance();
    guard += 1;
  }
}

function stageCommon(game, resetGame) {
  resetGame();
  game.started = true;
  game.state.startedAt = Date.now() - 92000;
}

/** Stage one screenshot scene, paint it once at a fixed time, and signal readiness. */
export function stageShot(game, { frame, elements, shot, resetGame }) {
  stageCommon(game, resetGame);
  const { state, dialogue, inventory, nara } = game;
  const f = state.flags;

  if (shot === 'cover') {
    // Mid-game, at its most complete: Darma is talking, the satchel holds oil
    // and matches, and the lighthouse door waits for its key.
    f.talked = true;
    f.spectaclesFound = true;
    f.spectaclesGiven = true;
    f.keyGiven = true;
    f.crateOpened = true;
    inventory.add(ITEM_OIL_CAN);
    inventory.add(ITEM_MATCHES);
    nara.x = 820; nara.y = 640; nara.facing = 1;
    game.hover = hotspotById('door');
    const label = elements.hoverLabel;
    label.textContent = 'Lighthouse door';
    label.style.left = '1052px';
    label.style.top = '452px';
    label.hidden = false;
    dialogue.say([
      { who: 'Pak Darma', text: 'The brass key opens the lighthouse door, Nara. The lamp is just inside, in the lamp room.' },
    ]);
    dialogue.finishLine();
  } else if (shot === 'dialogue') {
    // The first exchange: Nara has just found the spectacles in the tall grass.
    f.talked = true;
    f.spectaclesFound = true;
    inventory.add(ITEM_SPECTACLES);
    nara.x = 800; nara.y = 640; nara.facing = 1;
    game.hover = hotspotById('darma');
    dialogue.say([
      { who: 'Pak Darma', text: 'You found them? In the tall grass, of course — I dropped them feeding Mochi this morning.' },
    ]);
    dialogue.finishLine();
  } else if (shot === 'puzzle') {
    // The door stands open, the lamp is oiled, and the match is next.
    f.talked = true;
    f.spectaclesFound = true;
    f.spectaclesGiven = true;
    f.keyGiven = true;
    f.crateOpened = true;
    f.doorOpen = true;
    f.lampOiled = true;
    inventory.add(ITEM_OIL_CAN);
    inventory.add(ITEM_MATCHES);
    nara.x = 986; nara.y = 640; nara.facing = 1;
    game.hover = hotspotById('lamp');
    dialogue.say([
      { who: 'Nara', text: 'Oil, poured slow, the way Pak Darma showed me. The wick drinks it in.' },
    ]);
    dialogue.finishLine();
  } else if (shot === 'ending') {
    // Dawn: the lamp burns, the beam turns, the boats come home.
    f.talked = true;
    f.spectaclesFound = true;
    f.spectaclesGiven = true;
    f.keyGiven = true;
    f.crateOpened = true;
    f.doorOpen = true;
    f.lampOiled = true;
    f.lampLit = true;
    state.dawn = 1;
    state.catFollows = true;
    game.cat.x = nara.x - 52;
    inventory.add(ITEM_OIL_CAN);
    inventory.add(ITEM_MATCHES);
    nara.x = 760; nara.y = 640; nara.facing = 1;
    game.ending = true;
    elements.endingText.textContent =
      'Nara watches the beam turn over the dark water, and one by one the fishing boats turn for home. ' +
      'Pak Darma is asleep in his chair, spectacles on, smiling. The light is home — and so is she.';
    elements.endingStats.textContent = 'Finished in 1m 32s · 11 things touched · every puzzle solved from the story';
    elements.endingCard.hidden = false;
  } else {
    // Unknown ?shot=: the opening island, as a player first sees it.
    nara.x = 620; nara.y = 640; nara.facing = 1;
  }
  frame(1 / 60, FIXED_TIME);
  frame(1 / 60, FIXED_TIME);
  elements.objective.textContent = objectiveFor(state);
  window.__shotReady = true;
}

/** Play the whole game through its own hotspot actions and record PASS/FAIL. */
export function runSelfTest(game, { frame, elements }) {
  const log = [];
  const check = (name, ok) => log.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  try {
    const { state, dialogue, inventory, nara } = game;
    const f = state.flags;
    game.started = true;
    game.state.startedAt = Date.now();
    elements.titleCard.hidden = true;

    // Walk to a hotspot instantly (teleport in the test only) and use it.
    const use = (id) => {
      const h = hotspotById(id);
      nara.x = h.standX; nara.y = 640; nara.facing = 1;
      activateHotspot(game, h);
      frame(1 / 60, 4.2);
      dismissDialogue(game);
    };
    const useItem = (item, id) => {
      inventory.select(item);
      const h = hotspotById(id);
      nara.x = h.standX; nara.y = 640; nara.facing = 1;
      activateHotspot(game, h);
      frame(1 / 60, 4.2);
      dismissDialogue(game);
    };

    // 1. The door is locked before the key.
    use('door');
    check('door locked at start', !f.doorOpen);
    // 2. Darma tells the story.
    use('darma');
    check('darma tells the story', f.talked);
    // 3. The spectacles are in the tall grass.
    use('grass');
    check('spectacles found', f.spectaclesFound && inventory.has(ITEM_SPECTACLES));
    // 4. Returning them earns the brass key.
    use('darma');
    check('key given for spectacles', f.keyGiven && inventory.has('brass-key') && !inventory.has(ITEM_SPECTACLES));
    // 5. The crate holds oil and matches.
    use('crate');
    check('crate gives oil and matches', inventory.has(ITEM_OIL_CAN) && inventory.has(ITEM_MATCHES));
    // 6. The key opens the door.
    useItem('brass-key', 'door');
    check('door opens with key', f.doorOpen && !inventory.has('brass-key'));
    // 7. A match on a dry lamp is refused.
    useItem('matches', 'lamp');
    check('dry lamp refuses the match', !f.lampLit);
    // 8. Oil, then fire.
    useItem('oil-can', 'lamp');
    check('lamp oiled', f.lampOiled);
    useItem('matches', 'lamp');
    check('lamp lit', f.lampLit && game.ending);
    // 9. The cat follows once petted.
    use('cat');
    check('cat follows Nara', state.catFollows);
    // 10. Wrong ideas are answered, not ignored.
    inventory.select('oil-can');
    activateHotspot(game, hotspotById('door'));
    frame(1 / 60, 4.2);
    check('wrong use is answered with dialogue', dialogue.active);
    dismissDialogue(game);
    check('game completable end to end', f.lampLit && game.ending);
  } catch (err) {
    log.push(`FAIL exception: ${err.message}`);
  }
  const failed = log.some((line) => line.startsWith('FAIL'));
  const result = `${failed ? 'FAIL' : 'PASS'} selftest\n${log.join('\n')}`;
  elements.selftestResult.textContent = result;
  elements.selftestResult.hidden = false;
  document.title = `${failed ? 'FAIL' : 'PASS'} selftest`;
}
