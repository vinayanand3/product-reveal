// The side panel of the figure page: assembly, view, mechanisms, parts. Appended to live.js by
// object/build.mjs, so it shares that script's state (target, drawn, view settings, paint, run).
// Everything here comes from object/film.mjs: BOM (items) and FEATURE_KEYS (mechanisms).
const ITEMS = typeof BOM !== "undefined" ? BOM : [];
const partNodes = [...stage.querySelectorAll("g[data-name]")].map((el) => ({ el, name: el.getAttribute("data-name") }));
const itemParts = new Map(ITEMS.map((it) => [it.key, partNodes.filter((p) => [].concat(it.match).some((m) => p.name.startsWith(m)))]));
const itemOf = (name) => ITEMS.find((it) => itemParts.get(it.key).some((p) => p.name === name));
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const info = $("[data-info]");
let selected = null; // item key

// once someone uses a control, the idle turn stops for good
function use() {
  settled = true;
  touring = false;
  clearTimeout(idle);
}

function show(item, part) {
  if (!info) return;
  info.textContent = "";
  const line = (tag, text, cls) => {
    const el = info.appendChild(document.createElement(tag));
    el.textContent = text;
    if (cls) el.className = cls;
  };
  if (!item && !part) return line("p", "Click any part of the model, a highlight chip or a table row to see what it is.", "ar-empty");
  if (!item) {
    line("h3", part);
    return line("p", "Not in the parts list.", "ar-empty");
  }
  line("h3", `${item.key} · ${item.label}${item.qty ? ` ×${item.qty}` : ""}`);
  if (item.material) line("p", `Material: ${item.material}`);
  if (item.purpose) line("p", item.purpose);
  if (part) line("p", `Part: ${part}`, "ar-empty");
}

function select(key, part, dim = true) {
  selected = dim ? key : null;
  const keep = new Set((itemParts.get(selected) ?? []).map((p) => p.el));
  for (const { el } of partNodes) el.toggleAttribute("data-dim", Boolean(selected) && !keep.has(el));
  for (const el of $$("[data-item]")) el.setAttribute("aria-pressed", el.dataset.item === selected);
  show(ITEMS.find((it) => it.key === key), part);
  paint();
}

// when zoomed in with something highlighted, centre on it (in viewBox units)
pageFocus = () => {
  if (!selected || userZoom <= 1.05) return null;
  const rects = itemParts.get(selected).map((p) => p.el.getBoundingClientRect()).filter((r) => r.width);
  if (!rects.length) return null;
  const x = (Math.min(...rects.map((r) => r.left)) + Math.max(...rects.map((r) => r.right))) / 2;
  const y = (Math.min(...rects.map((r) => r.top)) + Math.max(...rects.map((r) => r.bottom))) / 2;
  const m = live.getScreenCTM();
  return m ? new DOMPoint(x, y).matrixTransform(m.inverse()) : null;
};

// ---- clicking a part of the model
let down = null;
stage.addEventListener("pointerdown", (e) => {
  down = e.button === 0 ? { x: e.clientX, y: e.clientY, name: e.target.closest?.("g[data-name]")?.getAttribute("data-name") ?? null, moved: false } : null;
});
stage.addEventListener("pointermove", (e) => {
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) >= 6) down.moved = true;
});
stage.addEventListener("pointerup", () => {
  if (!down || down.moved) return;
  const { name } = down;
  down = null;
  use();
  if (!name) return select(null);
  const item = itemOf(name);
  // a part that presses keeps the whole model lit, so the movement can be seen
  const presses = Boolean(clickTarget(stage.querySelector(`g[data-name="${CSS.escape(name)}"]`)));
  if (item && item.key === selected) return select(null);
  select(item?.key ?? null, name, !presses);
});

// ---- panel buttons
// on a narrow screen the panel sits under the model: bring the model back to see what the button did
const reveal = () => {
  if (matchMedia("(max-width: 900px)").matches) stage.scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" });
};
const onClick = (sel, fn) => $$(sel).forEach((b) => b.addEventListener("click", () => (use(), fn(b), reveal(), paint(), run())));
const setApart = (v) => {
  target.apart = v;
  chosenApart = true;
};
onClick("[data-assembled]", () => setApart(0));
onClick("[data-exploded]", () => setApart(1));
onClick("[data-feature]", (b) => {
  const f = FEATURE_KEYS.find((x) => x.channel === b.dataset.feature);
  if (f.step) target[f.channel] += f.step;
  else target[f.channel] = target[f.channel] === f.values[1] ? f.values[0] : f.values[1];
});
onClick("[data-item]", (b) => select(b.dataset.item === selected ? null : b.dataset.item));
onClick("[data-labels]", () => (labelsOn = !labelsOn));

function zoomBy(factor) {
  userZoom = Math.max(0.6, Math.min(6, userZoom * factor));
}
onClick("[data-zoom-in]", () => zoomBy(1.3));
onClick("[data-zoom-out]", () => zoomBy(1 / 1.3));
stage.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    use();
    zoomBy(Math.exp(-e.deltaY * 0.0016));
    paint();
  },
  { passive: false },
);
onClick("[data-reset]", () => {
  const turns = Math.round((drawn.yaw - START.yaw) / 360) * 360;
  Object.assign(target, { yaw: START.yaw + turns, pitch: START.pitch, apart: 0, ...FEATURE_DEFAULTS });
  chosenApart = true;
  userZoom = 1;
  labelsOn = false;
  select(null);
});
stage.addEventListener("keydown", (e) => {
  if (e.key === "Escape") select(null);
  else if (e.key === "+" || e.key === "=") zoomBy(1.25);
  else if (e.key === "-") zoomBy(0.8);
  else return;
  e.preventDefault();
  use();
  paint();
});

// ---- leader labels: each ends on a spot where its item can be seen; hidden items get none
const NS = "http://www.w3.org/2000/svg";
const svgEl = (tag, parent, attrs = {}) => {
  const el = parent.appendChild(document.createElementNS(NS, tag));
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};
const overlay = svgEl("svg", stage, { class: "ar-labels" });
const tags = ITEMS.map((it) => {
  const g = svgEl("g", overlay);
  const tag = { it, g, pin: null, lead: svgEl("path", g, { class: "lead" }), dot: svgEl("circle", g, { r: 2 }), text: svgEl("text", g) };
  return tag;
});
const SPOTS = [0.5, 0.3, 0.7, 0.12, 0.88];
const onTop = (el, x, y) => document.elementFromPoint(x, y)?.closest("g[data-name]") === el;
function spotOf(tag) {
  // stay on the same spot while it can still be seen, so leaders do not jump about
  if (tag.pin) {
    const r = tag.pin.el.getBoundingClientRect();
    const p = { x: r.left + tag.pin.u * r.width, y: r.top + tag.pin.v * r.height };
    if (r.width && onTop(tag.pin.el, p.x, p.y)) return p;
    tag.pin = null;
  }
  const pieces = itemParts.get(tag.it.key).map(({ el }) => ({ el, r: el.getBoundingClientRect() })).filter((p) => p.r.width && p.r.height);
  pieces.sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height);
  for (const { el, r } of pieces.slice(0, 8))
    for (const v of SPOTS)
      for (const u of SPOTS) {
        const x = r.left + u * r.width;
        const y = r.top + v * r.height;
        if (onTop(el, x, y)) {
          tag.pin = { el, u, v };
          return { x, y };
        }
      }
  return null;
}
function drawLabels() {
  overlay.style.display = labelsOn ? "" : "none";
  if (!labelsOn) return;
  const box = stage.getBoundingClientRect();
  const compact = box.width < 560;
  const seen = [];
  for (const tag of tags) {
    const p = spotOf(tag);
    const inside = p && p.x > box.left && p.x < box.right && p.y > box.top && p.y < box.bottom;
    tag.g.style.display = inside ? "" : "none";
    if (inside) seen.push({ tag, x: p.x - box.left, y: p.y - box.top });
  }
  seen.sort((a, b) => a.x - b.x);
  const half = Math.ceil(seen.length / 2);
  for (const [side, column] of [[-1, seen.slice(0, half)], [1, seen.slice(half)]]) {
    column.sort((a, b) => a.y - b.y);
    const gap = 18;
    let y = 4;
    for (const s of column) y = s.ly = Math.max(s.y, y + gap);
    y = box.height - 4 + gap;
    for (let i = column.length - 1; i >= 0; i--) y = column[i].ly = Math.min(column[i].ly, y - gap);
    for (const { tag, x, y: ay, ly } of column) {
      tag.dot.setAttribute("cx", x);
      tag.dot.setAttribute("cy", ay);
      tag.text.textContent = compact ? tag.it.key : `${tag.it.key} · ${tag.it.label}`;
      const tx = side < 0 ? 4 : box.width - 4;
      tag.text.setAttribute("x", tx);
      tag.text.setAttribute("y", ly + 4);
      tag.text.setAttribute("text-anchor", side < 0 ? "start" : "end");
      const edge = tx - side * (tag.text.getComputedTextLength() + 6);
      tag.lead.setAttribute("d", `M${edge} ${ly}H${edge - side * 10}L${x} ${ay}`);
    }
  }
}

hooks.push(() => {
  $("[data-assembled]")?.setAttribute("aria-pressed", target.apart <= 0.001);
  $("[data-exploded]")?.setAttribute("aria-pressed", target.apart >= 0.999);
  $("[data-labels]")?.setAttribute("aria-pressed", labelsOn);
  for (const b of $$("[data-feature]")) {
    const f = FEATURE_KEYS.find((x) => x.channel === b.dataset.feature);
    if (!f.step) b.setAttribute("aria-pressed", target[f.channel] === f.values[1]);
  }
  drawLabels();
});
window.__page = { select, zoom: () => userZoom, selected: () => selected, labels: () => labelsOn };
show();
paint();
