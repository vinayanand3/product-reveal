---
name: product-reveal
description: Turn any physical product into an interactive teardown page (drag, scrub the exploded amount, click parts) and a product-reveal film (MP4), built part by part from real dimensions. Works from a name, photo, drawing or datasheet. Use when someone asks for a product reveal, exploded view, teardown or anatomy animation, or an interactive dissection of a product.
license: MIT
compatibility: Node.js 20+, Chrome / Chromium / Edge (set CHROME_PATH if not found), ffmpeg, ImageMagick 7 (magick). Any agent that can run shell commands and write files.
---

# Product Reveal

Adapted from **anatomy-reveal** by Ann Nguyen (MIT). The drawing kit in `template/kit` is from **Anatomy** by Ryan
(MIT). Keep `LICENSE`, `THIRD_PARTY_NOTICES.md` and `template/kit/LICENSE` with every copy.

The product is never a stock 3D model or a traced picture. It is built from convex solids in real millimetres,
so one model turns through any angle, comes apart, and drives both outputs.

## Read before building

- `references/lessons.md`: what went wrong on a real build and how it was fixed. Read this first.
- `references/inputs.md`: from a photo or a name to dimensions and a parts list.
- `references/objects.md`: how each kind of product comes apart.
- `references/object.md`: building parts that turn and explode cleanly.
- `references/shots.md`: film beats, timeline format, framing.
- `references/look.md`: paper look and materials.

## Brief

Ask for what is missing, or state the default you took.

| Item | Default |
|---|---|
| Product (maker, model, variant) | required |
| Reference (photo, drawing, datasheet) | research from the name |
| Feature shown working | what a person does with it most |
| Length / ratio | 10 s / 16:9 (also 9:16, 4:5, 1:1; 3 to 60 s) |
| Project folder | local, **not** cloud-synced, for example `C:\Projects\<name>` |
| Logos, brand names | off unless asked for and the user has the right to use them |

For unreleased or confidential products, ask before using web search or any outside service.
Ask before installing any tool.

## Workflow

1. **Spec.** Write `SPEC.md` in the project with three lists: published facts, estimates, simplifications.
   Show it to the user when much of it is estimated.
2. **Scaffold:** `node <skill>/scripts/new-project.mjs <dir>`. The template is a working espresso machine.
3. **Build** `object/geometry.mjs`. Check each step by looking at images:
   `node object/test-page.mjs --light`, `node object/shots.mjs object/test-light.html out/t/a '{"yaw":-35,"pitch":15}'`,
   and `node object/scan-apart.mjs <yaw> <pitch>` from five views until clean.
4. **Describe** it in `object/film.mjs`: titles, bounds, features, and `FIGURE.click` (below).
5. **Pages:** `node object/build.mjs` and `node object/build.mjs --light`. Open both, check the console,
   and test every control with a script.
6. **Direct** `motion/timeline.mjs`. Build with `node motion/build.mjs --duration 10 --ratio 16:9`. Frame with
   `node motion/render.mjs poses '[...]' out/p`, check with `node motion/render.mjs stills 0,2,4,6,8,10 out/s`.
7. **Check:** `node motion/scan.mjs` must report every frame clean.
8. **Render** in the background, then encode:
   `node motion/render.mjs blur out/blur --step 4 --most 40`, `node motion/encode.mjs out/blur out/<name>.mp4`.
   Give the user a time estimate (about 3 to 4 minutes per second of film for a few hundred parts).
9. **Verify** the MP4 itself: extract frames, contact-sheet a dozen, look.
10. **Deliver** the MP4, both pages and the project folder. Say what was estimated and what was not checked.
    The film is silent. Offer to delete `out/blur` (gigabytes); ask first.

## Exploded-amount bar

Every page has a scrub bar under the product that sets how far it is exploded, from 0 to 100 %, plus a
take-apart button. It needs no setup: it drives the same `apart` value as the film. Keep it, and check at
0, 50 and 100 % that nothing passes through anything else.

## Clickable parts

Add to `FIGURE` in `object/film.mjs`:

```js
click: { match: "cap.", travel: 4, axis: [0, 0, -1], channels: { "cap.esc": "press" } },
```

- `match`: parts whose names start with this can be clicked. They slide `travel` mm along `axis`.
- `channels` (optional): for a part that is built in full, drive its real feature (0 to 1) instead.
- Leave `click` out if nothing on the product presses.

## Rules

- Geometry only. No pictures from the user, web or a generator inside the figure or film.
- Real millimetres and real counts. Never present an estimate as a fact.
- Convex parts only, never overlapping.
- One continuous take; subject changes are whips of about 0.24 s; only the end is still.
