---
name: project_cathedral
description: "Cathedral of Living Light — Three.js r170 Gothic cathedral interior; where the source parts, build script, test driver, backups and delivered HTML live"
metadata:
  node_type: memory
  type: project
  originSessionId: b18b7626-abca-4a79-a51a-b565f37899bf
  modified: 2026-12-09T08:12:20.156Z
---

"Cathedral of Living Light" was built on 2026-12-08 from the user's 9 reference images in `C:\Users\ALIENWARE\Downloads\Telegram Desktop\cathedral\`, then upgraded three times (pass 2: seven stages; pass 3: statues, blooming flower, unique windows, upper gallery, night mode, door/pews/pillars/floor, creative details; pass 4 on 2026-12-09: flicker fix, marble floor, painted piers, 10 m self-opening bloom, statue cloth, gallery of art, night check). Pass 4 is the latest delivered version.

- Source is split into parts in `C:\Users\ALIENWARE\cathedral-build\src\` (`p00_head.html`, `p10_core.js` … `p39_statues.js`, `p40_glass.js`, `p42_gallery.js` … `p46_gallery_dress.js`, `p50_light.js` … `p90_main.js`, `p99_tail.html`).
- `node build.mjs` (in `cathedral-build`) concatenates them into `cathedral-build\cathedral.html`.
- The delivered copy is `C:\Users\ALIENWARE\Downloads\Telegram Desktop\cathedral\cathedral-of-living-light.html`. It must be re-copied there after any rebuild.
- Backups the user asked to keep: `cathedral-v1.html` (before pass 2), `cathedral-v2.html` (before pass 3), `cathedral-v3.html` (pass 3, before pass 4). Never edit them.
- `shot.mjs` is a dependency-free headless-Chrome CDP driver (step JSON: eval / wait / shot / save / key / drag / wheel; `SHOT_HTML` env var picks another HTML file); `mksteps.mjs` writes `steps.json` for named camera views. The page exposes `window.__cathedral` (`SEQ`, `CAM`, `NIGHT`, `CLOCK` (set `frozen` to stop time), `FX`, `applyNight`, `flower` (`B.t` is the bloom clock) …).
- Flicker test tools: `flick.mjs` (A/B shots 0.002 m apart, time frozen), `diff.mjs` (difference image plus a "speckle" count), `png.mjs`, `crop.mjs`.
- Keys: SPACE sunrise (also re-opens the bloom), N night, G glide to the gallery, R reset, drag, wheel.
- `NOTES.md` in the build folder has the stage checklist, build/test commands and the final flicker numbers.

**Why:** the user asked for the finished HTML to be placed in the reference folder alongside the images, and for the backups to be kept.

**How to apply:** for follow-up changes, edit the `src` parts, run `node build.mjs`, test with `node shot.mjs steps.json > run.log 2>&1`, then copy `cathedral.html` over the delivered file. The user's standing rules for this project: no people or faces anywhere, no em dashes in on-screen text, keep frame time within about 20 percent of the previous pass, look at screenshots after each stage.
