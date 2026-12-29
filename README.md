# desktop

[![desktop, my home office in 3D, half by day and half at night](public/og.jpg)](https://desktop.thibaut-lefrancois.com)

My home office, rebuilt in 3D for the browser: **[desktop.thibaut-lefrancois.com](https://desktop.thibaut-lefrancois.com)**.

The name plays on both meanings of "desktop": the piece of furniture, and the computer screen, since the monitor in the scene shows my real portfolio, live. The scene follows the real room: when the setup changes in real life, it changes here.

## The room

Two walls of the room, seen nearly isometric. On the brick-red desk wall: the desk and everything on it, two skate decks, the floating shelves with a LEGO Porsche, all five Hunger Games books, two LEGO roses, Piplup in crochet and my Three.js Conf badge, the chair, and at the end of the desk a turntable with a crate of my favourite albums, the IKEA VARMBLIXT lamp and three posters by [Special Studio](https://specialstudio.fr) on the wall above it. On the sage-green right wall: a canvas painted by my uncle above the radiator, a Gentle Mates flag, three more posters of the same set, a cabinet of the game boxes that shaped me, and the cat tree with my cat on top. Most objects are smooth low-poly volumes built in code with React Three Fiber; the more curved ones are modelled in Blender.

What can be used:

- **the monitor**: a click sits you at the desk, in front of my portfolio, live;
- **the crate**: hovering flips through the records, a click puts one on the turntable and plays a 30 s Deezer preview, through the sound of a real record player;
- **the game cabinet**: a click brings the camera in front of it, the arrows go through the boxes;
- **the badge**: a click turns it round;
- **the lamps**: the lightbar's knob and the VARMBLIXT switch their lamp; the switch on the title picks day or night;
- **the camera**: pinch or scroll to zoom toward the finger or the pointer, drag to move around once zoomed in (or to turn the room from afar; right-drag turns it anywhere), double-click or double-tap to zoom in, as on a map. Zoomed in, a "Whole room" label (or Escape) brings the whole room back, as does a double tap from the closest.

There are no instructions on the page but one: on a first visit with a touch screen, a label says how to zoom and move about, and peels off at the first zoom. The objects that answer a click glint now and then, until they have been used. On a phone, the crate brings the camera close too, and once seated the portfolio opens flat over the scene.

The room is a colourful cartoon; the interface around it is paper labels held on the scene by masking tape. The default is the Brique palette with the baked light. In development (or with `?settings`), the panel at the bottom right switches palettes and finishes (its × hides it, the S key shows or hides it again), as do `?palette=brique|tomate|shader|framboise|sapin` and `?finish=baked|soft`.

## Run it

```bash
pnpm install
pnpm dev
```

## Checks

```bash
pnpm lint   # oxlint
pnpm test   # Vitest: the light mix, the game niche, the camera's bounds and its double tap, the record's noises, every image in public/
pnpm build  # tsc -b (strict), then vite build
```

`.github/workflows/ci.yml` runs all three on every pull request and every push to `develop`.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages, at [desktop.thibaut-lefrancois.com](https://desktop.thibaut-lefrancois.com) (`.github/workflows/deploy.yml`). The baked light and the models are committed, so the deploy needs no Blender: bake and model locally, commit, push.

Work goes to `develop`. `main` only receives batches of changes, through a pull request from `develop` merged with a merge commit. Before each release, bring what describes the room up to date: `pnpm bake` at full quality, `pnpm og` for the link preview, and the text about the room in `index.html` (the hidden `.about` section and `og:image:alt`).

Visits are counted with [Umami](https://umami.is/), without cookies, on the production domain only (`src/analytics.ts`).

## Baked light

The room's light is computed in Blender (Cycles) and stored in lightmaps, as in [Three.js Journey](https://threejs-journey.com/): soft shadows, contact shadows, light bouncing off the coloured walls. The lightmaps hold light only, no colour, so the palettes still work on the baked room.

The room is shown by day or at night: it follows the visitor's system theme (dark is night) until they pick one with the switch on the title; `?light=day` or `?light=night` forces one. The light is baked in four layers on the same UVs: the sun and the sky (`light-sun.webp`), the desk (`light-desk.webp`: the screen, the LED strips behind the desk, in the game cabinet and over the painting and the flag), the lightbar (`light-lightbar.webp`) and the VARMBLIXT over the turntable (`light-lamp.webp`). The page adds them up (`src/light/light.ts`): by day the sun at full and the lamps faint; at night a faint blue moonlight and the lamps strong. A click on the lightbar's knob or on the VARMBLIXT switches that lamp, its layer fading out or in.

```bash
pnpm bake
```

1. Vite and headless Chrome open the page with `?bake=export`, which sends every static part, with its transform applied and its role (tint, texture, glow…) as glTF extras, to `bake/scene.glb`.
2. Blender runs `scripts/bake.py`: it drops the faces the camera can never see, unwraps a second UV set, sets the sun and the sky, then each lamp, bakes direct and indirect diffuse light once for each layer, denoises them and writes `public/bake/room.glb` (Draco, without normals: the page draws it unlit) and the four `public/bake/light-*.webp`.
3. The page draws the baked room from those files, merged by look into a few dozen meshes, and keeps live only what moves (the cat, the records, the game boxes, the badge), the small objects on the cabinet, the lamp's glass and the portfolio on the monitor. `index.html` preloads these files, so they download while the script does.

Bake once a change is decided, not to try one out: try it in the soft render (`?finish=soft`), which updates at once. On an M1 Pro, `pnpm bake --quick` bakes at 1024 px and 32 samples in about 30 s, enough to check a change in the room; `pnpm bake --draft` at 2048 px and 128 samples in about 2 min 20, to look closely; `pnpm bake` at full quality (2048 px, 512 samples, about 2 min 30) before publishing. 2048 px is enough: the light is soft, and at 4096 px nobody could tell the difference, while the four layers took 256 MB of GPU memory once decoded (64 MB at 2048, about 1 MB to download). Blender is skipped when the exported room, `scripts/bake.py`, the quality and the files it wrote are the same as at the last bake (`bake/stamp.json`; `--force` bakes anyway): the cat holds still during the export so the same room exports the same file. It bakes on the GPU only, so the Mac stays usable. It needs Blender 5.1 (`BLENDER` to point elsewhere) and Chrome (`CHROME`); `BAKE_SIZE` and `BAKE_SAMPLES` override the quality, `BAKE_PORT` the port of its own Vite server (5199) when another dev server holds it.

### Christmas

From 1 December to 6 January, by the visitor's calendar, the room dresses up for Christmas (`src/season.ts`; `?season=xmas` or `?season=off` forces it): a small tree stands at the left end of the desk, presents peek out from under it, and a wire of big retro bulbs hangs in swags along the top of both walls (`src/scene/christmas/`). The dressed-up room has its own bake, `pnpm bake --xmas`, in `public/bake/xmas/` (`pnpm bake` alone always bakes the usual room, whatever the date), and `index.html` preloads the season's files by the same rule. Each bulb, on the garland and on the tree, is a small point light in the desk layer: at night they light the walls.

## Modelled objects

Most of the room is built from rounded boxes, spheres and cylinders in code. Objects too curved for that are modelled in Blender, by script: a cage smoothed with a subdivision surface, details sat on the curved surface by casting onto it, or a profile turned on a lathe for round objects like the bottle.

```bash
pnpm model tiplouf             # writes public/models/tiplouf.glb
pnpm model tiplouf --preview   # also renders three close-ups to check it
```

With `--preview`, each close-up that has a reference image in `refs/models/<name>/<view>.png` (product photos, not committed) is also set beside it, in `<name>-<view>-vs-ref.png`, to compare the two before the object enters the room.

Each material is named after a palette role or a hex colour, so `<Model>` dresses it like any other part and the bake lights it with the rest. A model can also carry an image on its own UVs: `<Model maps={{ graphic: 'deck0' }}>` dresses the material named `graphic`, as on the skate decks. The baked render shows the new model after the next `pnpm bake`; until then, check it in the soft render (`?finish=soft`).

## Images

The covers of the records in the crate (`public/covers`), the graphics of the skate decks (`public/decks`) and the covers of the game boxes in the cabinet (`public/games`) are fetched from their sources, noted in `src/data/records.ts`, `src/data/decks.ts` and `src/data/games.ts`, so the room does not depend on other sites:

```bash
pnpm images
```

Covers come from Deezer's image CDN; each deck graphic is cropped from the maker's flat render, each game cover from a scan of the real box, French or European when there is one (with `ffmpeg`), and all are saved as WebP at quality 80 (with `cwebp`: `brew install ffmpeg webp`). Run it again after adding an album, a deck or a game. It rewrites the existing files too: keep only the new ones.

The other images are made by hand from photos of the real objects and committed as they are: the mouse mat's print, the painting, the flag, the six posters (`public/posters`, The Big 6 by Special Studio), both faces of the badge, and the worktop's walnut, built by `node scripts/worktop.mjs` from a swatch of the real laminate. `pnpm snapshot` photographs the portfolio as the monitor shows it while the live page is hidden, from afar and while the camera moves (`public/portfolio.jpg`).

These images belong to their owners and are not covered by the licence: see `LICENSE`.

## Link preview

`index.html` carries the Open Graph and Twitter tags, and a short text about the room for search engines, screen readers and browsers without JavaScript (visually hidden, never drawn over the scene). The preview image, `public/og.jpg` (1200 × 630), is made from the scene itself:

```bash
pnpm og          # the room by day and at night, then the card
pnpm og --card   # the card again, from the last rooms
```

Headless Chrome opens the default view (Brique palette, baked light) by day, then at night, in a square window, with the labels hidden and the page see-through, so the room comes out cut out (`bake/og/`, not committed). Then it captures `scripts/og/card.html` at twice the size: the two rooms cut along the room's corner, the room's own taped labels around them. macOS `sips` scales it down and writes the JPEG. Run it again when the room changes visibly. `CHROME` points elsewhere; `OG_WAIT` (ms, default 10000) gives the portfolio on the monitor more time to load.

## Stack

Vite, React, TypeScript, [React Three Fiber](https://r3f.docs.pmnd.rs/) and [drei](https://drei.docs.pmnd.rs/). A perspective camera with a long lens (12°) for the nearly isometric view, three's `OrbitControls` (it zooms toward the pinch), a light rounded box of its own for the rounded corners, drei `<Html transform>` with an iframe for the live portfolio on the monitor, Web Audio for the turntable.

| Path                        | What                                                                       |
| --------------------------- | -------------------------------------------------------------------------- |
| `src/App.tsx`               | The canvas, the providers and the labels over it                           |
| `src/params.ts`             | What the address asks for (`?palette=`, `?finish=`, `?light=`, `?settings`) |
| `src/season.ts`             | Christmas or not: by the date, or `?season=`                               |
| `src/ui/`                   | The paper labels: the title and its day/night switch, the record and game labels, the settings |
| `src/loader/`               | The loader: the title label taped on letter by letter                      |
| `src/theme/themes.ts`       | The palettes (colour by role), the two finishes and their lighting         |
| `src/light/`                | Day or night, the lamp switches, the weight of each baked layer            |
| `src/data/`                 | The records, the games, the skate decks; Deezer previews                   |
| `src/audio/`                | The turntable's sound: the record player's colour, the noises of a record  |
| `src/analytics.ts`          | The events sent to Umami                                                   |
| `src/scene/Experience.tsx`  | The scene: the room, its objects, the lights, the camera                   |
| `src/scene/view.tsx`        | Where the visitor is: the room, the desk, the crate, the cabinet           |
| `src/scene/CameraRig.tsx`   | The camera: the overview, the zoom, the moves to the desk, the crate, the cabinet |
| `src/scene/roam.ts`         | Where the camera may look once zoomed in                                   |
| `src/scene/hints.tsx`       | The glints over the objects that answer a click                            |
| `src/scene/flatScreen.tsx`  | The portfolio opened flat over the scene on phones and tablets             |
| `src/scene/Part.tsx`        | One piece of the room, dressed by the current style                        |
| `src/scene/dims.ts`         | The room's measurements, in metres                                         |
| `src/scene/*.tsx`           | The room, the desk and its setup, the monitor, the shelves, the badge, the chair, the right wall |
| `src/scene/cabinet/`        | The game cabinet: where each box sits, the niche, the objects on top       |
| `src/scene/textures/`       | Canvas textures drawn at load (the laptop, the spines, the lanyard, the cabinet's objects); image files for the covers, decks, painting, flag, posters, badge, mat and worktop |
| `src/scene/Model.tsx`       | An object modelled in Blender, dressed like a part                         |
| `src/scene/SetAside.tsx`    | Real objects not drawn for now (headset, 3DS, notebook, controller, cans)  |
| `src/bake/`                 | The export to Blender and the baked room                                   |
| `scripts/bake.mjs`          | `pnpm bake`: export from the browser, then Blender                         |
| `scripts/bake.py`           | The Blender side: unwrap, light, bake, denoise, export                     |
| `scripts/models/`           | `pnpm model <name>`: the objects modelled in Blender                       |
| `scripts/images.mjs`        | `pnpm images`: the album covers, deck graphics and game covers             |
| `scripts/og.mjs`, `scripts/og/` | `pnpm og`: the link preview image and its card                        |
| `scripts/snapshot.mjs`      | `pnpm snapshot`: the portfolio as the monitor shows it from afar           |
| `scripts/worktop.mjs`       | The worktop's walnut texture, from a swatch of the real laminate           |

## Licence

The code is under the MIT licence (`LICENSE`). The images the room displays (album covers, deck graphics, game covers, the painting, the flag, the posters, the badge…) and the marks it evokes belong to their owners and are excluded from it: see `LICENSE`.
