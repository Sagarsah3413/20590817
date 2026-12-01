# Kathmandu Birthday World

A small 3D birthday world set in a Kathmandu-style courtyard, built with React, React Three Fiber, drei and Vite. The player walks around four zones (entrance, memory corner, message corner, birthday corner), reads photo and message boards, and opens a birthday letter.

## Install, run, build, test

Requires Node.js and npm.

```bash
npm install        # install dependencies
npm run dev        # start the Vite dev server
npm run build      # production build into dist/
npm run preview    # serve the built dist/ locally
npm test           # run the Vitest suite once (vitest --run)
```

## Controls

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` or Arrow keys | Walk (relative to the camera) |
| `E` | Interact with the nearest interactable in range |
| Mouse click | Click the Start button, the music toggle and modal buttons. Clicking an in-range interactable in the world also activates it |
| `Esc`, backdrop click, close button | Close an open message, photo or letter modal |

Movement is blocked while a modal is open. The camera follows the player from a fixed angle; there is no mouse camera control.

## Configuration

All personal content lives in `src/config/birthdayConfig.js` (exported as both a named and a default `birthdayConfig`).

| Field | Type | Description |
| --- | --- | --- |
| `recipientName` | string | Heading on the start screen and the name on the birthday corner sign. |
| `welcomeMessage` | string | Text on the start screen and on the welcome sign in the entrance zone. |
| `birthdayMessage` | string | Title of the final letter modal, text on the birthday sign, and the message shown after the candles are lit. |
| `finalLetter` | string | Body of the final letter modal. `\n` creates line breaks. |
| `musicPath` | string | URL of the background music file. Default `/audio/music.mp3`. If empty or the file is missing, the music button is hidden. |
| `photos` | array of `{ src, caption }` | Photos shown on the billboards in the memory corner. `src` is a URL under `public/`, `caption` is shown in the photo modal. Items are spread round-robin across the billboards. |
| `messageBoards` | array of `{ title, body }` | Message boards in the message corner. Items are spread round-robin across the boards. |
| `birthdayBoardText` | string | Text opened by the "Read birthday note" interactable in the birthday corner. |

## Project structure

```
public/
  photos/photo1.jpg … photo4.jpg   placeholder photos
  audio/music.mp3                  optional, you add this
src/
  App.jsx, main.jsx, styles.css
  config/birthdayConfig.js         all editable content
  components/
    player/
      CharacterModule.jsx          replaceable character model
      Player.jsx                   input, movement, collision use
      FollowCamera.jsx             camera that follows the player
    systems/InteractionSystem.jsx  picks the nearest interactable and handles the E key
    ui/                            start screen, modals, music toggle, prompt, zone banner, celebration
    world/                         scene, ground, lighting, pagoda, stupa, buildings, brick path,
                                   Interactable, Confetti, ZoneTracker, zones/ and decor/
  data/
    colliders.js                   collision shapes and world boundary
    zones.js, decorLayout.js
  systems/
    collision.js                   collision resolution (resolveAxis)
    movement.js, camera.js, interaction.js, confetti.js, distribute.js
  state/                           WorldStore, playerRef, interactionStore
  shared/                          shared geometries and materials
```

Unit and property tests sit next to their sources as `*.test.js` (config shape, confetti, interaction, movement, camera, colliders, collision).

## Replacing the character (Character_Module)

The character model is `src/components/player/CharacterModule.jsx`. Its contract:

- It is a default-exported React component with one prop, `isMoving` (boolean, default `false`).
- The model faces +Z at rotation 0 and its feet sit at `y = 0`.
- `Player.jsx` positions and rotates the parent group; the module only draws the model and animates it.

To replace it:

1. Edit `CharacterModule.jsx` (or point `Player.jsx` at a new component file that keeps the same default export).
2. Keep the `isMoving` prop and use it to switch between idle and walk animation. The current version blends limb swing in and out with `useFrame`.
3. Keep the facing direction (+Z) and feet at `y = 0`, or the character will face the wrong way or float or sink.
4. Do not move or rotate the root in the module. Position, rotation and collision are handled elsewhere (`Player.jsx`, `src/systems/collision.js`, `src/data/colliders.js`).

## Replacing the placeholder photos

1. Put your images in `public/photos/` (for example `public/photos/us.jpg`). Files in `public/` are served from the site root.
2. Edit `photos` in `src/config/birthdayConfig.js`:
   ```js
   photos: [
     { src: "/photos/us.jpg", caption: "Our favourite day." },
   ],
   ```
3. Keep the leading `/` and use `/photos/...`, not `public/photos/...`.

The four placeholders are `public/photos/photo1.jpg` to `photo4.jpg`. Replace the files in place or change the `src` values.

## Adding background music

1. Place your file at `public/audio/music.mp3`. The `public/audio/` folder does not exist by default, so create it.
2. To use another file or name, set `musicPath` in `src/config/birthdayConfig.js`, for example `musicPath: "/audio/my-song.mp3"`.
3. The page checks `musicPath` with a `HEAD` request. If the file is found, a **Music: Off / On** button appears at the top right. Music starts stopped and loops once switched on. If the file is missing or `musicPath` is empty, the button is hidden.

## Deployment

Both hosts use the same settings:

- Build command: `npm run build`
- Output directory: `dist`

### Vercel

1. Push the project to a Git repository (GitHub, GitLab or Bitbucket).
2. In Vercel choose **Add New → Project** and import the repository.
3. Vercel detects Vite. Confirm the build command is `npm run build` and the output directory is `dist`.
4. Click **Deploy**.

CLI alternative: `npm i -g vercel`, then run `vercel` in the project folder and accept the settings above (use `vercel --prod` for production).

### Netlify

1. Push the project to a Git repository.
2. In Netlify choose **Add new site → Import an existing project** and pick the repository.
3. Set the build command to `npm run build` and the publish directory to `dist`.
4. Click **Deploy site**.

CLI alternative: run `npm run build`, then `npx netlify-cli deploy --dir=dist --prod`.

## Verification Report

Source: `.kiro/specs/kathmandu-birthday-world/verification-notes.md`.

### Executed checks

| Check | Result |
| --- | --- |
| `npm test` (`vitest --run`) | Passed: 7 test files, 33 tests (config shape, confetti, interaction, movement, camera, colliders, collision) |
| `npm run build` (`vite build`) | Passed: 647 modules transformed, built in 7.22 s. Warning only: the JS chunk is about 1,263 kB (365 kB gzip), above the 500 kB advisory limit |
| No TypeScript files under `src/` | Passed: 0 `.ts` or `.tsx` files |
| Stray literal `` `n `` in `src/components/ui/StartScreen.jsx` | Not present |

### Not executed

These checks need a real browser or specific hardware and were not run:

| Check | Reason |
| --- | --- |
| Frame rate on an integrated GPU | Needs integrated-GPU hardware |
| Golden-hour look | Needs a person to judge visually in a browser |
| Music playback | Needs a browser with audio output, and `public/audio/music.mp3` is not included |
| Visual walkthrough of the stupa and welcome sign | Needs a browser and a visual check |
| Responsive layout from 320 to 1920 px | Needs a browser at several viewport sizes |
