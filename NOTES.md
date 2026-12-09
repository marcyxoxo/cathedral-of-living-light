# Cathedral of Living Light - pass 4 (final fix pass) - finished 2026-12-09
Backups: cathedral-v1.html (before pass 2), cathedral-v2.html (before pass 3), cathedral-v3.html (pass 3, start of pass 4). Never edit the backups.
Build: node build.mjs   (concatenates src/p*.js into cathedral.html)
Syntax check: extract the module script to check.mjs, then node --check check.mjs
Screenshots: node mksteps.mjs <prefix> label=x,y,z,yaw,pitch ... ; node shot.mjs steps.json > run.log 2>&1   (label can also be statK)
Flicker test: node flick.mjs <prefix> [gal galfar pier floor west] ; node diff.mjs shots/<prefix>_<view>_a.png shots/<prefix>_<view>_b.png out.png 8
  (two shots 0.002 m apart with time frozen; diff.mjs prints mean difference and "speckle" = isolated strongly differing pixels per 10k)
Night shot: set window.__cathedral.NIGHT.target = 1 and wait about 4 s.

## What changed in pass 4
- Stage 1 flicker: camera near/far 0.25/260; overlays pushed off the walls (0.05) with polygonOffset; sun shadow bias -0.0006, normalBias 0.1, depth fitted; chandelier light bias; full anisotropy; stone shader calms detail with distance; 8x MSAA; FXAA pass after tone mapping; AO fades with distance.
- Stage 2 floor: new marble texture (ivory/taupe checker, slate corner diamonds, crisp joints), slate inlay mask (labyrinth medallion, border lines), soft veining that fades, sharper fresnel reflection, no floor mist, clean burgundy carpet, marble gallery floors.
- Stage 3 piers: painted band system (terracotta / ultramarine / forest fields, gold stencil bands) replaces the spiral stripes; stone capitals with gilded leaves and astragal; calmer ordered brickwork; gallery wainscot and friezes.
- Stage 4 bloom: 10 m flower of five smooth petal rings above a basin, opens on load and again on SPACE, god-ray fan, no white shaft, lower bloom.
- Stage 5 statues: deep crimson matte cloth, cross-folds, almost no self-light, dark stone plinths with gold edge.
- Stage 6 gallery: 22 sculptures on plinths, framed paintings, tapestries, niches, benches, stanchions, candle stands, lanterns, vases, rug, end pieces, accent cones and glows (p45_gallery_art.js, p46_gallery_dress.js).
- Stage 7: night check, brick-angel eyes removed (no faces anywhere), final flicker test.

## Final flicker numbers (speckle per 10k px, whole frame / centre; 0.002 m sideways)
gallery near 4.99/6.53 -> 2.57/4.45 ; pier 27.45/14.34 -> 9.10/6.81 ; floor 1.58/0.00 -> 0.50/0.00 ; west door 43.42/93.91 -> 12.01/32.39
Frame time 1280x720 headless: 6.05 ms (pass 3: 7.55 ms).
