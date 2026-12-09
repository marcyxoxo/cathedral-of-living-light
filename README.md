# Cathedral of Living Light

A single-file Three.js r170 scene of a procedural Gothic cathedral, built from the source parts in `src/` by `node build.mjs`. The finished file is `cathedral.html` (the same file as `cathedral-of-living-light.html`).

It is the result of four build passes on 2026-12-08 and 2026-12-09. The prompts that drove each pass are in `PROMPTS.md`; the stage checklist, build and test commands and the final flicker numbers are in `NOTES.md`.

## Controls

- **Space**: sunrise (also folds the flower back to a bud and opens it again)
- **N**: night
- **G**: glide up to the gallery and back
- **R**: reset
- **Drag**: look around
- **Wheel**: move along the nave

## Layout

| Path | What it is |
|---|---|
| `cathedral.html` | the built scene (open it in a browser) |
| `cathedral-of-living-light.html` | the same file under its delivered name |
| `src/` | the source parts, concatenated in the order listed in `build.mjs` |
| `build.mjs` | concatenates `src/p*.js` and `src/p*.html` into `cathedral.html` |
| `shot.mjs` | headless-Chrome screenshot and interaction driver (no dependencies) |
| `mksteps.mjs`, `flick.mjs`, `diag.mjs` | write `steps.json` for camera views, the flicker test and feature tests |
| `diff.mjs`, `png.mjs`, `crop.mjs` | image tools used by the flicker test |
| `patches/` | the one-off patch scripts from passes 3 and 4, kept as a record; they were already applied and do not re-run on the current `src/` |
| `backups/` | `cathedral-v1.html` (before pass 2), `cathedral-v2.html` (before pass 3), `cathedral-v3.html` (pass 3, before pass 4) |
| `docs/project-memory.md` | project notes: where things live, test hooks, standing rules |
| `docs/screenshots/` | six screenshots of the final build |
| `photo_*.jpg` | the nine reference images the scene was built from |

## Build and test

```
node build.mjs
node mksteps.mjs check west=0.4,1.7,30,0,0.16 mid=0.4,1.7,-4,0,0.2
node shot.mjs steps.json > run.log 2>&1
```

Screenshots land in `shots/`. The page needs network access for Three.js, which it loads from jsDelivr through an import map.

For the flicker test:

```
node flick.mjs fin gal galfar pier floor west
node shot.mjs steps.json > run.log 2>&1
node diff.mjs shots/fin_west_a.png shots/fin_west_b.png shots/fin_west_diff.png 8
```

## Notes

- Run the build and the tests from a copy of this folder outside your Downloads folder. Nothing here has been run from inside the Telegram downloads directory.
- `shots/`, `chrome-profile/`, `run.log`, `steps.json`, `dbg.json` and `check.mjs` are test output and are listed in `.gitignore`.
- There are no external images or models: every texture and mesh is generated in code.
