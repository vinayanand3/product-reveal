# Product Reveal

An agent skill that turns a physical product into an **interactive teardown page** (dark and light) and a
**short reveal film** (MP4), built part by part from real dimensions.

By **Vinay Bhaskarla**, adapted from [anatomy-reveal](https://github.com/annnguyentt/anatomy-reveal-skill)
by **Ann Nguyen** (MIT). The drawing kit is from [Anatomy](https://github.com/wheresryan22/anatomy) by **Ryan** (MIT).
See `THIRD_PARTY_NOTICES.md` for what changed.

## What this version adds

- A scrub bar under the product to set how far it is exploded, from 0 to 100 %
- A take-apart button in place of taking apart on hover
- Click-to-press parts, set per product
- A parts list in the film: named items and quantities while the product is held apart
- A side panel on the page: assembly, mechanisms, component details, highlighting, a parts table and zoom
- Film captions that stay readable over close-ups
- 16:9 by default, a warning for cloud-synced project folders, and lessons from a real build

## Requirements

- Node.js 20+
- Chrome, Chromium or Edge (set `CHROME_PATH` if it is not found)
- ffmpeg
- ImageMagick 7 (`magick`)

## Install (Claude Code)

Copy this repository into your skills folder, then start a new session.

Windows (PowerShell):

```powershell
git clone https://github.com/vinayanand3/product-reveal.git "$HOME\.claude\skills\product-reveal"
```

macOS or Linux:

```sh
git clone https://github.com/vinayanand3/product-reveal.git ~/.claude/skills/product-reveal
```

## Use

```
/product-reveal
- Product: [maker, model, variant]
- Reference: [attached photo / drawing / datasheet, or "research from the name"]
- Feature to show working: [lid opens / key presses / dial turns]
- Film: [10] seconds, [16:9]
- Parts list: [name the items and quantities, or "you propose them", or "none"]
- Project folder: [a local folder, not cloud-synced]
```

Agents without skill support: "Read `SKILL.md` in this folder and follow it."

## The interactive page

Drag to turn, scroll to zoom, and click a part to read what it is. The side panel has Assembled, Exploded,
Leader labels and Reset view, a button for each moving feature, and highlight chips; a parts table sits below.

Materials and purposes in the table are usually assumptions: check them in the spec. Signal or power-flow
overlays are not built in. Projects made before this update don't get the panel automatically.

## Parts list in the film

On by default. While the product is held apart, the film names 6 to 9 main items.

- Check the names and quantities in the spec before the render.
- 16:9 shows labels with leader lines; square and tall films show letters with a legend.
- For a clean film with no labels, say "no parts list".
- To edit it later, change `BOM` in the project's `object/film.mjs`, then rebuild and render again.

The same list drives the page's labels, highlighting and table. Projects made before this update don't get it automatically.

## Remember

- The result is an illustration, not CAD. Some sizes will be estimates: read the project's `SPEC.md`.
- Do not use unreleased designs or other companies' logos without permission.

## Licence

MIT. See `LICENSE`.
