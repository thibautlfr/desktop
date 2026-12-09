# desktop

My home office, rebuilt in 3D for the browser. The name plays on both meanings of "desktop": the piece of furniture, and the computer screen, since the monitor in the scene shows my real portfolio, live.

The scene follows the real room: when the setup changes in real life, it changes here.

## V0

The desk wall and the right wall of the room, seen in isometric view: the desk and everything on it, a canvas painted by his uncle, the floating shelves, the chair, the radiator, three framed album covers and the cat tree with the cat on top. Every object is a smooth low-poly volume built in code with React Three Fiber.

The room is a colourful cartoon; the interface around it is paper labels held on the scene by masking tape. The default is the Shader palette with the baked light. In development (or with `?settings`), the panel at the bottom right switches palettes and finishes (its × hides it, the S key shows or hides it again), as do `?palette=tomate|shader|framboise|sapin` and `?finish=baked|soft`.

## Run it

```bash
pnpm install
pnpm dev
```

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages, at [desktop.thibaut-lefrancois.com](https://desktop.thibaut-lefrancois.com) (`.github/workflows/deploy.yml`). The baked light and the models are committed, so the deploy needs no Blender: bake and model locally, commit, push.

Work goes to `develop`. `main` only receives batches of changes, through a pull request from `develop` merged with a merge commit. Before each release, bring what describes the room up to date: `pnpm bake` at full quality, `pnpm og` for the link preview, and the text about the room in `index.html` (the hidden `.about` section and `og:image:alt`).

## Link preview

`index.html` carries the Open Graph and Twitter tags, and a short text about the room for search engines, screen readers and browsers without JavaScript (visually hidden, never drawn over the scene). The preview image, `public/og.jpg` (1200 × 630), is rendered from the scene itself:

```bash
pnpm og
```

It starts Vite, opens the default view (Shader palette, baked light) in headless Chrome, hides the settings panel and writes the screenshot, scaled down with macOS `sips`. Run it again when the room changes visibly. `CHROME` points elsewhere; `OG_WAIT` (ms, default 10000) gives the portfolio on the monitor more time to load.

## Album covers, deck graphics and game covers

The covers of the records in the crate (`public/covers`), the graphics of the skate decks (`public/decks`) and the covers of the game boxes in the cabinet (`public/games`) are fetched from their sources, noted in `src/data/records.ts`, `src/data/decks.ts` and `src/data/games.ts`, so the room does not depend on other sites:

```bash
pnpm images
```

Covers come from Deezer's image CDN; each deck graphic is cropped from the maker's flat render, each game cover from a scan of the real box, French or European when there is one (with `ffmpeg`). Run it again after adding an album, a deck or a game. It rewrites the existing files too: keep only the new ones.

These images belong to their owners and are not covered by the licence: see `LICENSE`.

## Baked light

The room's light is computed in Blender (Cycles) and stored in lightmaps, as in [Three.js Journey](https://threejs-journey.com/): soft shadows, contact shadows, light bouncing off the coloured walls. The lightmaps hold light only, no colour, so the palettes still work on the baked room.

The room is shown by day or at night: it follows the visitor's system theme (dark is night) until they pick one with the switch on the title; `?light=day` or `?light=night` forces one. The light is baked in four layers on the same UVs: the sun and the sky (`light-sun.webp`), the desk (`light-desk.webp`: the screen, the LED strip behind the desk), the lightbar (`light-lightbar.webp`) and the VARMBLIXT on the right wall (`light-lamp.webp`). The page adds them up (`src/light/light.ts`): by day the sun at full and the lamps faint; at night a faint blue moonlight and the lamps strong. A click on the lightbar's knob or on the VARMBLIXT switches that lamp, its layer fading out or in.

```bash
pnpm bake
```

1. Vite and headless Chrome open the page with `?bake=export`, which sends every static part, with its transform applied and its role (tint, texture, glow…) as glTF extras, to `bake/scene.glb`.
2. Blender runs `scripts/bake.py`: it drops the faces the camera can never see, unwraps a second UV set, sets the sun and the sky, then each lamp, bakes direct and indirect diffuse light once for each layer, denoises them and writes `public/bake/room.glb` (Draco) and the four `public/bake/light-*.webp`.
3. The page draws the baked room from those files, merged by look into a few dozen meshes, and keeps live only what moves (the cat), the lamp's glass and the portfolio on the monitor.

Bake once a change is decided, not to try one out: try it in the soft render (`?finish=soft`), which updates at once. On an M1 Pro, `pnpm bake --quick` bakes at 1024 px and 32 samples in about 30 s, enough to check a change in the room; `pnpm bake --draft` at 2048 px and 128 samples in about 2 min 20, to look closely; `pnpm bake` at full quality (4096 px, 512 samples, about four minutes) before publishing. Blender is skipped when the exported room, `scripts/bake.py`, the quality and the files it wrote are the same as at the last bake (`bake/stamp.json`; `--force` bakes anyway): the cat holds still during the export so the same room exports the same file. It bakes on the GPU only, so the Mac stays usable. It needs Blender 5.1 (`BLENDER` to point elsewhere) and Chrome (`CHROME`); `BAKE_SIZE` and `BAKE_SAMPLES` override the quality.

## Modelled objects

Most of the room is built from rounded boxes, spheres and cylinders in code. Objects too curved for that are modelled in Blender, by script: a cage smoothed with a subdivision surface, details sat on the curved surface by casting onto it, or a profile turned on a lathe for round objects like the bottle.

```bash
pnpm model controller             # writes public/models/controller.glb
pnpm model controller --preview   # also renders three close-ups to check it
```

With `--preview`, each close-up that has a reference image in `refs/models/<name>/<view>.png` (product photos, not committed) is also set beside it, in `<name>-<view>-vs-ref.png`, to compare the two before the object enters the room.

Each material is named after a palette role or a hex colour, so `<Model>` dresses it like any other part and the bake lights it with the rest. The baked render shows the new model after the next `pnpm bake`; until then, check it in the soft render (`?finish=soft`).

## Stack

Vite, React, TypeScript, [React Three Fiber](https://r3f.docs.pmnd.rs/) and [drei](https://drei.docs.pmnd.rs/). An orthographic camera for the isometric view, a light rounded box of its own for the rounded corners, drei `<Html transform>` with an iframe for the live portfolio on the monitor.

| Path                     | What                                                                  |
| ------------------------ | --------------------------------------------------------------------- |
| `src/theme/themes.ts`    | The palettes (colour by role), the two finishes and their lighting    |
| `src/scene/Part.tsx`     | One piece of the room, dressed by the current style                   |
| `src/scene/dims.ts`      | The room's measurements, in metres                                    |
| `src/scene/*.tsx`        | The room, the desk, the setup, the shelves, the chair, the right wall |
| `src/scene/textures.ts`  | Canvas textures drawn at load (the mat, the prints, the game boxes); image files for the covers, decks and painting         |
| `src/scene/Model.tsx`    | An object modelled in Blender, dressed like a part                    |
| `src/scene/SetAside.tsx` | Real objects not drawn for now (headset, 3DS, notebook, controller)   |
| `src/bake/`              | The export to Blender and the baked room                              |
| `scripts/bake.mjs`       | `pnpm bake`: export from the browser, then Blender                    |
| `scripts/bake.py`        | The Blender side: unwrap, light, bake, denoise, export                |
| `scripts/models/`        | `pnpm model <name>`: the objects modelled in Blender                  |
| `scripts/images.mjs`     | `pnpm images`: the album covers, deck graphics and game covers        |

## Licence

The code is under the MIT licence (`LICENSE`). The album covers, deck graphics and game covers the room displays belong to their owners and are excluded from it.
