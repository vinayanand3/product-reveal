# Third-party notices

`template/kit/` contains files from **Anatomy** (https://github.com/wheresryan22/anatomy), MIT licensed, copyright (c) 2026 Ryan. The full licence is in `template/kit/LICENSE`.

Changes made here: `turn.mjs` has extra material ramps (glass, pcb, sensor, signal, porcelain, lavender, knit) and two optional debug collectors (`globalThis.__t3forced`, `globalThis.__t3unsep`) that the checking scripts read. Only the kit files this skill uses are included.

## anatomy-reveal

This skill is an adaptation of **anatomy-reveal** by Ann Nguyen (https://github.com/annnguyentt/anatomy-reveal-skill),
MIT licensed. The original licence is in `LICENSE`.

Changes in this adaptation: an exploded-amount scrub bar; click-to-press on the interactive page and a take-apart button in place of hover;
readable film captions; a parts list in the film (`template/motion/bom.js`) with a longer exploded hold; a side panel on the figure page (`template/object/page.js`) with a control test; 16:9 as the default ratio; a `slate` material in `template/kit/turn.mjs`;
a cloud-sync warning in `scripts/new-project.mjs`; rewritten SKILL.md and README with added lessons.
