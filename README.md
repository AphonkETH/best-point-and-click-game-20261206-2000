# Nara and the Lamp of Low Tide

A point and click adventure for the make.fun bounty
`best-point-and-click-game-20261206-2000`. Original story, art, sounds and
music — nothing copied from any existing game.

## The story

Dusk on Pulau Sari. The lighthouse lamp has gone out, the fishing boats come
home at dawn, and old Pak Darma has lost his spectacles — so he cannot find
the brass key to the lighthouse door. Nara, the keeper's apprentice, has one
night to put the light back.

Find the spectacles in the tall grass, trade them for the key, open the
crate for oil and matches, unlock the door, oil the great lamp and light it.
Pak Darma remembers everything you do, and Mochi the lighthouse cat follows
you once you pet her.

## How to play

- Click to walk, talk and touch things. Nara walks over first, then the
  action answers at once.
- Click an object in the satchel, then click where to use it.
- Tab cycles what can be touched, Enter uses it, 1–4 picks an object,
  Esc closes dialogue or puts an object away, M mutes.
- Every hotspot glints gold; hovering one names it.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

`game/` is plain static files — no build step, no network requests. Sounds
and music are synthesized with WebAudio; all art is drawn in code.

`?shot=cover|dialogue|puzzle|ending` stages a screenshot scene;
`?selftest=1` plays the whole game through its own actions and reports
PASS/FAIL.

## Layout

- `main.ts` — hands the game in (copies `game/` and `screenshots/`, writes
  the dossier with the vendored make.fun library)
- `game/index.html`, `game/style.css` — page shell and storybook UI
- `game/src/scene.js` — the painted island: dusk sky, sea, lighthouse
- `game/src/characters.js` — Nara, Pak Darma and Mochi, drawn in code
- `game/src/dialogue.js` — the words, and a typewriter player
- `game/src/puzzles.js` — hotspots and the story's puzzle chain
- `game/src/inventory.js` — the satchel and its strip
- `game/src/audio.js` — synthesized sounds and music (WebAudio)
- `game/src/input.js` — mouse, keyboard and the talking cursor
- `game/src/shots.js` — screenshot staging and the self-test
- `game/src/main.js` — boot and the one loop
