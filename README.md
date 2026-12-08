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
- Project folder: [a local folder, not cloud-synced]
```

Agents without skill support: "Read `SKILL.md` in this folder and follow it."

## Remember

- The result is an illustration, not CAD. Some sizes will be estimates: read the project's `SPEC.md`.
- Do not use unreleased designs or other companies' logos without permission.

## Licence

MIT. See `LICENSE`.
