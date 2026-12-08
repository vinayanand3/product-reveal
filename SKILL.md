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
| Parts list in the film | on: 6 to 9 named items while the product is held apart |
| Length / ratio | 10 s / 16:9 (also 9:16, 4:5, 1:1; 3 to 60 s) |
| Project folder | local, **not** cloud-synced, for example `C:\Projects\<name>` |
| Logos, brand names | off unless asked for and the user has the right to use them |

For unreleased or confidential products, ask before using web search or any outside service.
Ask before installing any tool.

## Workflow

1. **Spec.** Write `SPEC.md` in the project with three lists: published facts, estimates, simplifications.
   Show it to the user when much of it is estimated.
   Include the parts list the film will show.
2. **Scaffold:** `node <skill>/scripts/new-project.mjs <dir>`. The template is a working espresso machine.
3. **Build** `object/geometry.mjs`. Check each step by looking at images:
   `node object/test-page.mjs --light`, `node object/shots.mjs object/test-light.html out/t/a '{"yaw":-35,"pitch":15}'`,
   and `node object/scan-apart.mjs <yaw> <pitch>` from five views until clean.
4. **Describe** it in `object/film.mjs`: titles, bounds, features, `FIGURE.click` and the `BOM` parts list (below).
5. **Pages:** `node object/build.mjs` and `node object/build.mjs --light`, then `node object/test-controls.mjs`
   (every control, both themes, desktop and phone width). Look at the screenshots in `out/ui`. Add your own
   checks for any product-specific click behaviour.
6. **Direct** `motion/timeline.mjs`. Build with `node motion/build.mjs --duration 10 --ratio 16:9`. Frame with
   `node motion/render.mjs poses '[...]' out/p`, check with `node motion/render.mjs stills 0,2,4,6,8,10 out/s`.
7. **Check:** `node motion/scan.mjs` must report every frame clean.
8. **Render** in the background, then encode:
   `node motion/render.mjs blur out/blur --step 4 --most 40`, `node motion/encode.mjs out/blur out/<name>.mp4`.
   Give the user a time estimate (about 3 to 4 minutes per second of film for a few hundred parts).
9. **Verify** the MP4 itself: extract frames, contact-sheet a dozen, look. Include two from the exploded hold and
   check every parts-list leader ends on the item it names.
10. **Deliver** the MP4, both pages and the project folder. Say what was estimated and what was not checked.
    The film is silent. Offer to delete `out/blur` (gigabytes); ask first.

## The figure page

Every page has the model with a scrub bar (exploded 0 to 100 %), and a side panel:

| Panel | What it does | What it needs |
|---|---|---|
| Assembly | Assembled, Exploded, Leader labels, Reset view | labels need `BOM` |
| Mechanisms | one button per moving feature | `FEATURE_KEYS`; set `button: "Unlock portafilter"` for a good label |
| Component | what the clicked part is, its material and purpose | `BOM` with `material` and `purpose` |
| Highlight | lights one item and fades the rest | `BOM` |
| Parts table | below the model: item, quantity, material, purpose | `BOM` |

Plus zoom (buttons, scroll wheel, + and -). Cards without data are not drawn. Keep the scrub bar, and check
at 0, 50 and 100 % that nothing passes through anything else.

- Cover **every** part with some `BOM` item on the page; `motion/build.mjs` prints the ones left out. Use
  `film: false` for items that belong in the table but not in the film's short list.
- `material` and `purpose` are usually engineering assumptions. List them as estimates in `SPEC.md`. Leave a
  field out rather than guess a specific alloy, grade or supplier. `FIGURE.note` replaces the footnote under
  the table.
- Not built in: signal, light or power-flow overlays. Draw those per product, only when asked, and label
  them as conceptual.

## Parts list in the film

While the film holds the product apart, it names the main items: leader labels in two columns (16:9), or
letter markers with a legend (1:1, 4:5, 9:16). Declare them in `object/film.mjs`:

```js
export const BOM = [
  { key: "A", label: "Steel shackle", qty: 1, match: ["shackle."], material: "Hardened steel", purpose: "Closes the loop." },
  { key: "B", label: "Key pins", qty: 5, match: ["keypin."], material: "Brass", purpose: "Read the key cuts." },
  { key: "C", label: "Cam", qty: 1, match: ["cam"], film: false },
];
```

- 6 to 9 items in the film, named as a person would name them. Group small hardware; do not list every solid.
  The page can carry more: mark the extras `film: false`.
- `match`: part-name prefixes. Name parts with this in mind from the start (`keypin.0.tip`, `spring.0.1`).
- `qty`: the real number of that item, never the number of solids that draw it. Leave it out if unsure.
- `motion/build.mjs` stops if an item matches nothing, and prints the parts no item covers.
- An item that cannot be seen in the exploded view is left out with a console error from `render.mjs`.
  Fix the view or the explode; never ship with that message.
- Timing: the `bom` channel in `motion/timeline.mjs` fades the list in and out. Keep it fully visible for at least
  1.5 s (2 s or more for 8 items or more). When retiming, trim other beats rather than this hold.
- No `BOM` export (or an empty one) means no list. Use that when the user asks for a clean film.

Show the item list in `SPEC.md` so the user can correct names and counts before the render.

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
