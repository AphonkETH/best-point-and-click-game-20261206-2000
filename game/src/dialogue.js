// The words of Pulau Sari: Pak Darma remembers everything Nara has done, and
// Nara thinks aloud so the player always knows what the story needs next.
// A line is { who: 'Darma' | 'Nara' | '', text }.
export const SPEAKER_DARMA = 'Pak Darma';
export const SPEAKER_NARA = 'Nara';
export const SPEAKER_NONE = '';

/** What Darma says when Nara talks to him, shaped by what has already happened. */
export function darmaLines(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      { who: SPEAKER_DARMA, text: 'There she burns, Nara. Look — the boats are turning for home already.' },
      { who: SPEAKER_DARMA, text: 'Your grandmother kept this light for forty years. Tonight, you kept it. I could not be prouder.' },
      { who: SPEAKER_NARA, text: 'Then I will keep it every night, Pak. You rest now — the dawn is mine to watch.' },
    ];
  }
  if (f.doorOpen && f.lampOiled) {
    return [
      { who: SPEAKER_DARMA, text: 'The lamp is oiled and waiting. One match, Nara — steady hands, the way I showed you.' },
      { who: SPEAKER_NARA, text: 'Steady hands. I remember.' },
    ];
  }
  if (f.doorOpen) {
    return [
      { who: SPEAKER_DARMA, text: 'The door is open, good. The lamp inside is dry as old bone — it drinks oil before it drinks fire.' },
      { who: SPEAKER_DARMA, text: 'You have the oil can, yes? Pour it slow, then the match.' },
    ];
  }
  if (f.keyGiven) {
    return [
      { who: SPEAKER_DARMA, text: 'The brass key opens the lighthouse door, Nara. The lamp is just inside, in the lamp room.' },
      { who: SPEAKER_DARMA, text: 'Mind the steps are steep and the night is dark. And take the oil — a dry lamp will not catch.' },
    ];
  }
  if (f.spectaclesGiven) {
    return [
      { who: SPEAKER_DARMA, text: 'Ah — my spectacles! I can see your face again, Nara. You have your grandmother’s eyes.' },
      { who: SPEAKER_DARMA, text: 'Here, the brass key. The lamp room is just inside the door. Go on — the boats are counting on us.' },
      { who: SPEAKER_NARA, text: 'Thank you, Pak. I will not let the light go out.' },
    ];
  }
  if (f.spectaclesFound) {
    return [
      { who: SPEAKER_DARMA, text: 'You found them? In the tall grass, of course — I dropped them feeding Mochi this morning.' },
      { who: SPEAKER_NARA, text: 'Here, Pak. Now — the key to the lighthouse door?' },
      { who: SPEAKER_DARMA, text: 'A fair trade, little keeper. Take it, and mind the lamp: oil first, then fire.' },
    ];
  }
  if (f.talked) {
    return [
      { who: SPEAKER_DARMA, text: 'My spectacles, Nara — I dropped them somewhere in the tall grass by the wall. Without them I cannot see the key, let alone the lamp.' },
      { who: SPEAKER_DARMA, text: 'The crate by the wall holds the oil can and the matches. But the door stays shut until I can see to find that key.' },
    ];
  }
  return [
    { who: SPEAKER_DARMA, text: 'Nara! Good, you came. The great lamp has gone out, and the fishing boats come home at dawn.' },
    { who: SPEAKER_DARMA, text: 'I would light it myself, but I dropped my spectacles in the tall grass and I am blind as a bat without them. The brass key is somewhere in my pocket, but I cannot see to find it.' },
    { who: SPEAKER_NARA, text: 'Then I will find your spectacles, Pak. You sit — the night is mine.' },
  ];
}

/** One-off lines for the world: Nara thinking aloud, and answers to wrong ideas. */
export function narrate(state, key) {
  const f = state.flags;
  switch (key) {
    case 'door-locked':
      return [{ who: SPEAKER_NARA, text: 'Locked tight. The brass key is with Pak Darma — and he cannot find it without his spectacles.' }];
    case 'door-key-wrong':
      return [{ who: SPEAKER_NARA, text: 'That is not the key for this door.' }];
    case 'lamp-closed':
      return [{ who: SPEAKER_NARA, text: 'The lamp room is behind the lighthouse door. It is still locked.' }];
    case 'lamp-dry':
      return [{ who: SPEAKER_NARA, text: 'The lamp is dry. A match would only scare it. It needs oil first — the can in the crate.' }];
    case 'lamp-oiled':
      return [
        { who: SPEAKER_NARA, text: 'Oil, poured slow, the way Pak Darma showed me. The wick drinks it in.' },
        { who: SPEAKER_DARMA, text: 'Good, Nara! Now the match — steady hands!' },
      ];
    case 'lamp-lit':
      return [
        { who: SPEAKER_NARA, text: 'The wick catches — gold, then white. The great lamp is awake!' },
        { who: SPEAKER_DARMA, text: 'There she burns! Oh, Nara — look at her go!' },
      ];
    case 'grass-empty':
      return [{ who: SPEAKER_NARA, text: 'Just grass and fireflies. I already found the spectacles here.' }];
    case 'grass-search':
      return [
        { who: SPEAKER_NARA, text: 'Something glints between the blades... Pak Darma’s spectacles! One lens cracked, but they will do.' },
        { who: SPEAKER_NARA, text: 'I should take these back to him. He will be able to see the key then.' },
      ];
    case 'crate-open':
      return [
        { who: SPEAKER_NARA, text: 'The old crate: an oil can, still heavy, and a box of matches, dry as tinder. The keeper’s kit.' },
        { who: SPEAKER_NARA, text: 'Oil first, then fire — Pak Darma’s rule. I will keep them safe in my satchel.' },
      ];
    case 'crate-empty':
      return [{ who: SPEAKER_NARA, text: 'The crate is empty now. Just sawdust and the smell of lamp oil.' }];
    case 'cat-pet':
      return [
        { who: SPEAKER_NARA, text: 'Mochi! You kept the lamp room warm all these years, did you not?' },
        { who: SPEAKER_NONE, text: 'Mochi purrs like a small engine and decides to follow Nara. A lighthouse cat always knows where the light should be.' },
      ];
    case 'cat-hint':
      return [
        { who: SPEAKER_NONE, text: 'Mochi pads to the lighthouse door and meows at it, tail high. Even the cat knows: the lamp is waiting.' },
      ];
    case 'boats':
      return [
        { who: SPEAKER_NARA, text: 'The fishing boats, out past the reef. At dawn they turn for home — and they steer by our light.' },
        { who: SPEAKER_NARA, text: 'If the lamp stays dark, they will not find the channel. I have to hurry.' },
      ];
    case 'window':
      return [{ who: SPEAKER_NARA, text: 'The lamp-room window, high above. From up there the whole island fits in one look.' }];
    case 'oil-on-door':
      return [{ who: SPEAKER_NARA, text: 'Oil will not open a locked door. The brass key will.' }];
    case 'matches-on-door':
      return [{ who: SPEAKER_NARA, text: 'I am not burning the door down. The key, Nara. The key.' }];
    case 'spectacles-on-lamp':
      return [{ who: SPEAKER_NARA, text: 'The lamp does not need spectacles. Pak Darma does — and he has them now.' }];
    case 'key-on-lamp':
      return [{ who: SPEAKER_NARA, text: 'The lamp has no keyhole. It wants oil, then fire.' }];
    case 'oil-on-darma':
      return [{ who: SPEAKER_DARMA, text: 'Ha! Save the oil for the lamp, little keeper. My joints are old, but not that old.' }];
    case 'matches-on-darma':
      return [{ who: SPEAKER_DARMA, text: 'Careful with those, Nara. Matches are for the lamp, not for old men.' }];
    case 'spectacles-on-door':
      return [{ who: SPEAKER_NARA, text: 'The spectacles will not unlock anything. They belong on Pak Darma’s nose.' }];
    default:
      return [{ who: SPEAKER_NARA, text: 'Hmm. That does not help.' }];
  }
}

/** A typewriter dialogue player: shows lines one at a time, click or Enter to advance. */
export function createDialoguePlayer(elements) {
  const { box, speakerEl, textEl } = elements;
  let queue = [];
  let current = null;
  let shown = 0;
  let timer = 0;
  let onDone = null;
  let active = false;

  function showLine(line) {
    current = line;
    shown = 0;
    speakerEl.textContent = line.who || '—';
    textEl.textContent = '';
    box.hidden = false;
    active = true;
  }
  function nextLine() {
    const line = queue.shift();
    if (line) showLine(line);
    else {
      box.hidden = true;
      current = null;
      active = false;
      const done = onDone;
      onDone = null;
      if (done) done();
    }
  }
  return {
    get active() { return active; },
    get busy() { return active; },
    /** Start a queue of lines; `done` runs when the last line is dismissed. */
    say(lines, done) {
      queue = [...lines];
      onDone = done ?? null;
      nextLine();
    },
    /** Advance: finish the line being typed, or move to the next line. */
    advance() {
      if (!active || !current) return;
      if (shown < current.text.length) {
        shown = current.text.length;
        textEl.textContent = current.text;
      } else nextLine();
    },
    /** One tick of the typewriter. */
    tick(dt) {
      if (!active || !current) return;
      if (shown >= current.text.length) return;
      timer += dt;
      const step = 0.016;
      while (timer >= step && shown < current.text.length) {
        timer -= step;
        shown += 1;
      }
      textEl.textContent = current.text.slice(0, shown);
    },
    /** Instantly finish the current line (used to stage screenshots). */
    finishLine() {
      if (current) {
        shown = current.text.length;
        textEl.textContent = current.text;
      }
    },
    close() {
      queue = [];
      box.hidden = true;
      current = null;
      active = false;
      onDone = null;
    },
  };
}
