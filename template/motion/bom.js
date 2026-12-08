// Parts-list callouts for the exploded hold. Inlined into the film page by motion/build.mjs.
//
// BOM (object/film.mjs):  [{ key: "A", label: "Boilers", qty: 2, match: ["boiler."] }, …]
//   match: part-name prefixes. qty: the real count of that item (not the number of solids); optional.
// The `bom` timeline channel (0…1) is their opacity.
//
// Each leader ends on a spot where its item can actually be seen, so no anchors are needed. The spot
// and the columns are fixed once, at the middle of the exploded hold: the leader then follows that
// piece and the text never jumps. An item hidden behind other parts is left out and reported.
// Landscape: two columns of labels. Square and portrait: letter markers and a legend at the bottom.
function bomOverlay(root, stage, items, W, H) {
  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent?.appendChild(el);
    return el;
  };
  const svg = make("svg", { class: "mo-bom", width: W, height: H, viewBox: `0 0 ${W} ${H}` }, root);
  svg.style.display = "none";
  const wide = W / H >= 1.2;
  const nodes = [...stage.querySelectorAll("g[data-name]")];
  const list = items.map((item) => {
    const match = [].concat(item.match);
    const parts = nodes.filter((el) => match.some((m) => el.getAttribute("data-name").startsWith(m)));
    const g = make("g", {}, svg);
    return {
      ...item,
      parts,
      g,
      text: `${item.label}${item.qty ? ` ×${item.qty}` : ""}`,
      lead: make("path", { class: "lead" }, g),
      dot: make("circle", { class: "dot", r: wide ? 2 : 7.5 }, g),
      mark: wide ? null : make("text", { class: "mark", "text-anchor": "middle" }, g),
      name: make("text", {}, g),
    };
  });
  for (const it of list) {
    it.name.textContent = `${it.key} · ${it.text}`;
    if (it.mark) it.mark.textContent = it.key;
  }

  // on screen, in film units: the box of one piece
  function boxOf(el) {
    const origin = stage.getBoundingClientRect();
    const k = W / origin.width;
    const r = el.getBoundingClientRect();
    return { x: (r.left - origin.left) * k, y: (r.top - origin.top) * k, w: r.width * k, h: r.height * k };
  }

  // pick the biggest piece of the item that shows on screen, and a spot on it that nothing covers
  const SPOTS = [0.5, 0.35, 0.65, 0.2, 0.8, 0.08, 0.92];
  function pinOf(it) {
    const origin = stage.getBoundingClientRect();
    const k = W / origin.width;
    const pieces = it.parts.map((el) => ({ el, box: boxOf(el) })).filter((p) => p.box.w && p.box.h);
    pieces.sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h);
    for (const { el, box } of pieces)
      for (const v of SPOTS)
        for (const u of SPOTS) {
          const x = box.x + u * box.w;
          const y = box.y + v * box.h;
          const hit = document.elementFromPoint(origin.left + x / k, origin.top + y / k)?.closest("g[data-name]");
          if (hit === el) return { el, u, v };
        }
    return null;
  }

  function anchorOf(it) {
    if (!it.pin) return null;
    const b = boxOf(it.pin.el);
    return b.w ? { x: b.x + it.pin.u * b.w, y: b.y + it.pin.v * b.h } : null;
  }

  let laid = false;
  function layout() {
    for (const it of list) {
      it.pin = pinOf(it);
      if (!it.pin) console.error(`parts list: ${it.key} "${it.label}" is hidden in the exploded view, so it is left out. Change the view or the explode.`);
    }
    const seen = list.map((it) => ({ it, at: anchorOf(it) })).filter((s) => s.at);
    if (wide) {
      const byX = seen.slice().sort((a, b) => a.at.x - b.at.x);
      const half = Math.ceil(byX.length / 2);
      for (const [side, column] of [[-1, byX.slice(0, half)], [1, byX.slice(half)]]) {
        column.sort((a, b) => a.at.y - b.at.y);
        const gap = 24;
        const top = H * 0.14;
        const bottom = H * 0.86;
        let y = top - gap;
        for (const s of column) y = s.it.y = Math.max(s.at.y, y + gap);
        y = bottom + gap;
        for (let i = column.length - 1; i >= 0; i--) y = column[i].it.y = Math.max(top, Math.min(column[i].it.y, y - gap));
        for (const s of column) s.it.side = side;
      }
    } else {
      const rows = Math.ceil(list.length / 2);
      list.forEach((it, i) => {
        it.lx = i < rows ? W * 0.07 : W * 0.53;
        it.y = H - 62 - (rows - 1 - (i % rows)) * 17;
      });
    }
    laid = true;
  }

  function draw(opacity) {
    if (!(opacity > 0.004)) {
      svg.style.display = "none";
      return;
    }
    svg.style.display = "";
    svg.style.opacity = opacity.toFixed(3);
    if (!laid) layout();
    for (const it of list) {
      const at = anchorOf(it);
      it.g.style.display = at && it.y !== undefined ? "" : "none";
      if (!at || it.y === undefined) continue;
      it.dot.setAttribute("cx", at.x.toFixed(2));
      it.dot.setAttribute("cy", at.y.toFixed(2));
      if (wide) {
        const x = it.side < 0 ? 42 : W - 42;
        it.name.setAttribute("x", x);
        it.name.setAttribute("y", (it.y + 3.6).toFixed(2));
        it.name.setAttribute("text-anchor", it.side < 0 ? "start" : "end");
        const edge = x - it.side * (it.name.getComputedTextLength() + 8);
        it.lead.setAttribute("d", `M${edge.toFixed(2)} ${it.y.toFixed(2)}H${(edge - it.side * 16).toFixed(2)}L${at.x.toFixed(2)} ${at.y.toFixed(2)}`);
      } else {
        it.mark.setAttribute("x", at.x.toFixed(2));
        it.mark.setAttribute("y", (at.y + 3.4).toFixed(2));
        it.name.setAttribute("x", it.lx);
        it.name.setAttribute("y", it.y);
      }
    }
  }
  // seeing what covers what needs the whole frame inside the window
  draw.ready = () => laid;
  draw.canLayout = () => window.innerWidth >= W && window.innerHeight >= H;
  return draw;
}
