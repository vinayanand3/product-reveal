# Lessons from a real build

A 75 % mechanical keyboard: 317 parts, 35 assemblies, 10 s film at 16:9, 2,874 sub-frames, about 35 minutes to render.

## Building

- Check that your write succeeded before building. A failed write leaves the template in place and it still "passes".
- Frame: `+y` is the front, `+z` up, `+x` is screen-left. Lay out with `X` = screen-right and use `x = -X`.
- Repeated items (81 switches) get one or two solids each. Build one in full as the hero.
- Work out heights in the pressed and opened states before writing parts. A pressed part needs room for its whole
  travel (our hero keycap had to be hollow, and two contacts inside the switch had to be shortened).
- For a wedge-shaped product, keep the working face level and slope the underside.

## Debugging overlaps and paint order

- On the test page set `globalThis.__t3unsep = []`, call `window.set(pose)`, read `[nameA, nameB, margin]`.
- `forced` picks are paint-order cycles; `globalThis.__t3forced` holds part indices in creation order.
- Cycles were between hidden parts. Merging a split hidden slab into one piece fixed them.
  Changing the camera angle did not.

## Framing

- Positive `panY` makes the object rise; negative moves it down.
- At 16:9, zooms under 2.6 are multiplied by about 0.71, blending to 1.0 by 4.6. Whole-product shots need larger
  values than expected (hero 3.35, exploded 2.2, macros 5.5 to 9.5). Aim for the hero at about 70 % of the width.
- If neighbours hide an opened mechanism, lift all of its layers clear, then re-frame so the top is not cut off.

## Rendering

- Run it in the background and log to a file. It works offline; the computer must stay awake.
- Keep commands chained after the render trivial. A bad log command made a good render report "failed".

## Sharing

- PowerPoint and PDF exports of web slide decks may keep only a still of a video. Embed the MP4 in PowerPoint
  (Insert > Video) when the deck is sent as a file.

## Parts list in the film

- A leader that ends on a hidden item points at whatever is in front of it, which is a false label. The overlay now
  only pins to spots where the item is on top, and reports items it cannot see. A pump behind a side panel did this.
- A one-second exploded hold is too short to read eight names. Give it about two seconds.
- In a square frame the legend sat on the product; the timeline shrinks and lifts the explode to make room.

## The figure page's side panel

- A zoomed model spilled over the panel until the stage was clipped.
- On a phone the buttons sit below the model, so a pressed mechanism moved off screen. The page now scrolls back.
- A feature channel with no button broke the page (no easing for it). Channels now get a default.
