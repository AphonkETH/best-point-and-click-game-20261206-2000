// The puzzles of Pulau Sari: every hotspot, what it answers, and how the story
// moves when Nara uses the right thing on the right place. The chain is the
// story itself — spectacles, key, oil, fire — never "combine everything".
import { darmaLines, narrate } from './dialogue.js';
import { ITEM_BRASS_KEY, ITEM_MATCHES, ITEM_OIL_CAN, ITEM_SPECTACLES } from './inventory.js';

// Where Nara stands to reach each hotspot, on the 1280x720 scene.
export const HOTSPOTS = [
  {
    id: 'darma', label: 'Talk to Pak Darma', verb: 'Talk to',
    x: 872, y: 470, w: 90, h: 140, standX: 800, standY: 606,
  },
  {
    id: 'door', label: 'Lighthouse door', verb: 'Open',
    x: 1016, y: 466, w: 74, h: 100, standX: 1000, standY: 606,
  },
  {
    id: 'lamp', label: 'The great lamp', verb: 'Light',
    x: 1036, y: 488, w: 34, h: 40, standX: 1000, standY: 606,
    visible: (state) => state.flags.doorOpen,
  },
  {
    id: 'crate', label: 'Old crate', verb: 'Open',
    x: 280, y: 516, w: 84, h: 64, standX: 380, standY: 606,
  },
  {
    id: 'grass', label: 'Tall grass', verb: 'Search',
    x: 92, y: 520, w: 150, h: 90, standX: 250, standY: 606,
  },
  {
    id: 'cat', label: 'Mochi the cat', verb: 'Pet',
    x: 380, y: 566, w: 60, h: 44, standX: 448, standY: 606,
  },
  {
    id: 'boats', label: 'The fishing boats', verb: 'Look at',
    x: 240, y: 356, w: 480, h: 30, standX: 560, standY: 606,
  },
  {
    id: 'window', label: 'Lamp-room window', verb: 'Look at',
    x: 1036, y: 232, w: 32, h: 36, standX: 960, standY: 606,
  },
];

export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => !h.visible || h.visible(state));
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** What the game should do when Nara reaches a hotspot. `game` carries the live
 *  state, the dialogue player, the inventory, the sounds and the toast. */
export function activateHotspot(game, hotspot) {
  const { state, dialogue, inventory, sounds, toast } = game;
  const f = state.flags;
  const item = inventory.selected;
  state.moves += 1;

  // Using a carried object on a hotspot.
  if (item) {
    const used = useItemOn(game, item, hotspot);
    if (used) inventory.select(null);
    return;
  }

  switch (hotspot.id) {
    case 'darma': {
      sounds.talk();
      const lines = darmaLines(state);
      dialogue.say(lines, () => {
        if (f.spectaclesFound && !f.spectaclesGiven) {
          // Darma takes the spectacles and hands over the brass key.
          f.spectaclesGiven = true;
          f.keyGiven = true;
          inventory.remove(ITEM_SPECTACLES);
          inventory.add(ITEM_BRASS_KEY);
          sounds.pickup();
          toast('Pak Darma gives you the Brass Key.');
        }
        if (!f.talked) f.talked = true;
      });
      break;
    }
    case 'door': {
      if (f.doorOpen) {
        dialogue.say([{ who: 'Nara', text: 'The door stands open, warm light spilling out. The great lamp waits inside.' }]);
      } else {
        sounds.locked();
        dialogue.say(narrate(state, 'door-locked'));
      }
      break;
    }
    case 'lamp': {
      if (f.lampLit) {
        dialogue.say([{ who: 'Nara', text: 'The great lamp burns bright and steady. Dawn will find the boats safe.' }]);
      } else if (!f.lampOiled) {
        dialogue.say(narrate(state, 'lamp-dry'));
      } else {
        dialogue.say([{ who: 'Nara', text: 'The lamp is oiled and ready. One match — steady hands.' }]);
      }
      break;
    }
    case 'crate': {
      if (!f.crateOpened) {
        f.crateOpened = true;
        sounds.crate();
        inventory.add(ITEM_OIL_CAN);
        inventory.add(ITEM_MATCHES);
        dialogue.say(narrate(state, 'crate-open'));
      } else {
        dialogue.say(narrate(state, 'crate-empty'));
      }
      break;
    }
    case 'grass': {
      if (!f.spectaclesFound) {
        f.spectaclesFound = true;
        sounds.pickup();
        inventory.add(ITEM_SPECTACLES);
        dialogue.say(narrate(state, 'grass-search'));
      } else {
        dialogue.say(narrate(state, 'grass-empty'));
      }
      break;
    }
    case 'cat': {
      sounds.meow();
      if (!f.catPetted) {
        f.catPetted = true;
        state.catFollows = true;
        dialogue.say(narrate(state, 'cat-pet'));
      } else if (!f.lampLit) {
        dialogue.say(narrate(state, 'cat-hint'));
      } else {
        dialogue.say([{ who: '', text: 'Mochi curls up in the warm light of the lamp room, purring. A lighthouse cat knows when the work is done.' }]);
      }
      break;
    }
    case 'boats': {
      dialogue.say(narrate(state, 'boats'));
      break;
    }
    case 'window': {
      dialogue.say(narrate(state, 'window'));
      break;
    }
    default:
      break;
  }
}

/** Using a carried object on a hotspot. Returns true when the object was used. */
export function useItemOn(game, item, hotspot) {
  const { state, dialogue, inventory, sounds, toast } = game;
  const f = state.flags;
  const wrong = (key) => { dialogue.say(narrate(state, key)); return false; };

  if (hotspot.id === 'door') {
    if (item === ITEM_BRASS_KEY) {
      if (f.doorOpen) { dialogue.say([{ who: 'Nara', text: 'The door is already open.' }]); return false; }
      f.doorOpen = true;
      sounds.door();
      inventory.remove(ITEM_BRASS_KEY);
      toast('The brass key turns. The lighthouse door swings open.');
      dialogue.say([
        { who: 'Nara', text: 'The key turns — and the door swings open on its hinges. Warm air, lamp oil, and the great lamp waiting inside.' },
        { who: 'Pak Darma', text: 'There it is, Nara! Oil first, then fire. You know the way of it.' },
      ]);
      return true;
    }
    if (item === ITEM_OIL_CAN) return wrong('oil-on-door');
    if (item === ITEM_MATCHES) return wrong('matches-on-door');
    if (item === ITEM_SPECTACLES) return wrong('spectacles-on-door');
  }
  if (hotspot.id === 'lamp') {
    if (item === ITEM_OIL_CAN) {
      if (f.lampOiled) { dialogue.say([{ who: 'Nara', text: 'The lamp is already oiled. It only wants fire now.' }]); return false; }
      f.lampOiled = true;
      sounds.pour();
      dialogue.say(narrate(state, 'lamp-oiled'));
      return true;
    }
    if (item === ITEM_MATCHES) {
      if (!f.lampOiled) { dialogue.say(narrate(state, 'lamp-dry')); return false; }
      f.lampLit = true;
      sounds.ignite();
      dialogue.say(narrate(state, 'lamp-lit'), () => { game.beginEnding(); });
      return true;
    }
    if (item === ITEM_BRASS_KEY) return wrong('key-on-lamp');
    if (item === ITEM_SPECTACLES) return wrong('spectacles-on-lamp');
  }
  if (hotspot.id === 'darma') {
    if (item === ITEM_SPECTACLES) {
      // Handing the spectacles over starts Darma's own exchange.
      activateHotspot({ ...game, inventory: { ...inventory, selected: null } }, hotspot);
      return true;
    }
    if (item === ITEM_OIL_CAN) return wrong('oil-on-darma');
    if (item === ITEM_MATCHES) return wrong('matches-on-darma');
  }
  // Anything else: Nara answers with a story shrug, and the object stays selected.
  dialogue.say([{ who: 'Nara', text: `The ${inventory.nameOf(item).toLowerCase()} does not belong there.` }]);
  return false;
}

/** The objective line, following the story's next step. */
export function objectiveFor(state) {
  const f = state.flags;
  if (f.lampLit) return 'The lamp burns — dawn is coming home.';
  if (f.doorOpen && f.lampOiled) return 'Light the lamp — use the matches on the great lamp.';
  if (f.doorOpen) return 'Oil the great lamp — use the oil can on it.';
  if (f.keyGiven) return 'Unlock the lighthouse door with the brass key.';
  if (f.spectaclesFound) return 'Take the spectacles back to Pak Darma.';
  if (f.crateOpened) return 'Find Pak Darma’s spectacles in the tall grass.';
  if (f.talked) return 'Find Pak Darma’s spectacles — and mind the crate by the wall.';
  return 'Talk to Pak Darma by the lighthouse door.';
}
