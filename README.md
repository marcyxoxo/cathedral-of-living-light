# Cathedral of Living Light

An interactive Three.js Gothic cathedral interior: tall pointed arches and ribbed vaults, stained-glass windows throwing coloured light across the floor, a great flower that opens above the sanctuary, four crimson-cloaked statues, a crystal chandelier and an upper gallery lined with paintings and sculptures. You can watch the sunrise come in, switch to night mode and glide up to the gallery. Everything is generated in code, including the textures.

Built with MiniMax M4 (MAX).

![The nave in daylight](docs/hero.jpg)

**[Read the prompts](PROMPTS.md)** · **[Browse the code](src)**

| | |
| --- | --- |
| ![Looking back at the west door](docs/door.jpg) | ![The floor and its reflections](docs/floor.jpg) |
| ![The bloom and the statues](docs/bloom.jpg) | ![The gallery arcade](docs/gallery-right.jpg) |
| ![The gallery from the other side](docs/gallery-left.jpg) | ![Night](docs/night.jpg) |

## Run it

Open `dist/index.html` (the same file as `cathedral.html`) in a modern browser (WebGL 2). It is a single page; Three.js r170 loads from jsDelivr, so it needs an internet connection the first time.

## Build it

```bash
npm run build   # writes cathedral.html and dist/index.html from the parts in src/
```

Vercel picks up `vercel.json`, so importing the repository is enough to deploy.

## Explore

Walk the nave, watch the sunrise and the bloom, glide up to the gallery and switch to night.

| Key | Action |
| --- | --- |
| `Space` | Sunrise (also folds the flower back to a bud and opens it again) |
| `N` | Night on / off |
| `G` | Glide up to the gallery, press again to come back down |
| `R` | Reset |
| Drag | Look around |
| Wheel | Move along the nave |

Touch screens get drag to look and pinch to move.

## How it works

- **The architecture** is built from moulding profiles: clustered piers with shafts and capitals, pointed arches and rib vaults, so the bays repeat with real construction.
- **The stained glass** is painted procedurally, and each window has its own design. The sun shines through those same textures, so the coloured patches on the floor match the windows.
- **The floor** is polished marble with a reflection pass, so the windows, candles and flower show up in it.
- **The bloom** is a large flower of curved petals above a basin. It opens on load and again on `Space`.
- **The gallery** runs along the upper level on both sides, with sculptures, framed paintings, tapestries and benches.
- **Night mode** turns the sun into a cold moon, lights the glass from inside and brings up the candles and neon accent lines.
- **Light** goes through a post pipeline with volumetric shafts, bloom and colour grading.

## Layout

| Path | What lives there |
| --- | --- |
| `src/` | the source parts, from the page head to the main loop |
| `build.mjs` | joins the `src/` parts into one page |
| `dist/index.html` | the built page for static hosts |
| `cathedral.html`, `cathedral-of-living-light.html` | the built page under its working and delivered names |
| `PROMPTS.md` | every prompt from the build sessions, in order |
| `NOTES.md` | the pass 4 checklist and test results |
| `docs/` | screenshots |
| `backups/`, `patches/` | earlier versions and the patch scripts from passes 3 and 4, kept as a record |
| `photo_*.jpg` | the reference images the scene was built from |
| `shot.mjs`, `flick.mjs`, `mksteps.mjs`, `diff.mjs`, `png.mjs`, `crop.mjs`, `diag.mjs` | screenshot and flicker test tools |

## Status

Built over four passes on 2026-12-08 and 2026-12-09. The last pass fixed flicker, reworked the marble floor and painted piers, and finished the bloom and the gallery.

Built with [Three.js](https://threejs.org) r170 (MIT).
