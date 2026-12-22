# The Gilded Observatory — Escape Room

A one-room browser escape game. You are locked in a gilded observatory at
night; dawn seals the door in 5 minutes. Search the room, open three locks
and escape into the sunrise.

## How to play

- **Click / tap** anything that glows: the desk drawer, the star painting,
  the keypad safe, the bookshelf, the telescope and the great brass door.
- **Lock 1** wants a brass key. **Lock 2** wants a crystal gear from the
  safe — the 3-digit code is hidden in plain sight (look at the stars,
  the telescope, and behind the painting). **Lock 3** is a sun dial:
  find its crank, then click the door to turn the sun to the top.
- Keyboard works too: `Enter` to start, digits + `Enter` on the keypad,
  `Esc` to close it. The HINT button costs 50 points.
- Score rewards finds, unlocks and time left. Finish for a grade:
  S — Master Escapist, A — Star Sleuth, B — Dawn Runner.

## Run it

Any static server works, fully offline, no network requests:

```sh
node serve.ts   # then open http://localhost:8080
```

Or open `game/index.html` through any static file server.

## Tech

Plain HTML canvas + ES modules under `game/src/` (`main.js` game logic,
`render.js` the whole room in one frame, `audio.js` WebAudio chimes,
`shots.js` deterministic screenshot states). No dependencies, no build step.

Built for the make.fun "Make the best escape room game" bounty.
MIT licensed — see `LICENSE`.
