# desktop

My home office, rebuilt in 3D for the browser. The name plays on both meanings of "desktop": the piece of furniture, and the computer screen, since the monitor in the scene shows my real portfolio, live.

The scene follows the real room: when the setup changes in real life, it changes here.

## V0

The desk wall and the right wall of the room, seen in isometric view: the desk and everything on it, the floating shelves, the chair, the radiator, three prints and the cat tree with the cat on top. Every object is a smooth low-poly volume built in code with React Three Fiber.

The room is a colourful cartoon; the interface around it wears the art direction of [thibaut-lefrancois.com](https://thibaut-lefrancois.com). While the palette and the finish are being chosen, both can be switched from the panel at the bottom right, or with `?palette=tomate|shader|framboise|sapin` and `?finish=soft|toon`.

## Run it

```bash
pnpm install
pnpm dev
```

## Stack

Vite, React, TypeScript, [React Three Fiber](https://r3f.docs.pmnd.rs/) and [drei](https://drei.docs.pmnd.rs/). An orthographic camera for the isometric view, `RoundedBoxGeometry` for the rounded corners, drei `<Html transform>` with an iframe for the live portfolio on the monitor.

| Path                    | What                                                                  |
| ----------------------- | --------------------------------------------------------------------- |
| `src/theme/themes.ts`   | The palettes (colour by role), the two finishes and their lighting    |
| `src/scene/Part.tsx`    | One piece of the room, dressed by the current style                   |
| `src/scene/dims.ts`     | The room's measurements, in metres                                    |
| `src/scene/*.tsx`       | The room, the desk, the setup, the shelves, the chair, the right wall |
| `src/scene/textures.ts` | Canvas textures drawn at load (the mat, the prints, the cans)         |
