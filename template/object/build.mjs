import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../kit/iso-kit.mjs";
import { turnScript } from "../scripts/inline-kit.mjs";
import { scene, PAGE_HELPERS } from "./scene.mjs";
import * as OBJECT from "./film.mjs";
const { FILM, FIGURE, FEATURE_KEYS, BOM = [] } = OBJECT;

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";
const W = 640;
const H = 600;
const S = scene({ W, H, radius: FILM.radius, pad: 4 });
const counts = { parts: S.out.report.parts, assemblies: S.obj.explode.length, ...(S.obj.counts ?? {}) };
const fill = (text) => text.replace(/\{(\w+)\}/g, (_, key) => counts[key] ?? `{${key}}`);
const keyList = FEATURE_KEYS.map((f) => f.key.toUpperCase()).join(" · ");
const keySpeech = FEATURE_KEYS.map((f) => `${f.key.toUpperCase()} ${f.verb}`).join(", ");
const css = `${S.out.css}
.ar-stage{cursor:grab;outline:none;touch-action:none}
.ar-stage:active{cursor:grabbing}
.ar-stage:focus-visible{box-shadow:0 0 0 1px var(--anatomy-mid)}
.ar-stage g[data-name]{pointer-events:visiblePainted}
.ar-scrub{display:flex;align-items:center;gap:12px;margin:12px 4px 0;font:11px ui-monospace,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase}
.ar-scrub input{flex:1;min-width:0;height:24px;margin:0;cursor:pointer;accent-color:var(--anatomy-mid)}
.ar-scrub output{width:4.5ch;text-align:right;font-variant-numeric:tabular-nums}
.ar-apart{padding:6px 16px;font:11px ui-monospace,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase;color:inherit;background:transparent;border:1px solid var(--anatomy-mid);cursor:pointer}
.iso-face-text[data-tone="lit"]{fill:var(--anatomy-lit)}
.iso-face-text[data-tone="mid"]{fill:var(--anatomy-mid)}
.ar-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px;align-items:start}
.ar-grid .iso-figure{margin:0}
.ar-side{display:flex;flex-direction:column;gap:14px}
.ar-card{padding:16px 18px;background:var(--anatomy-card);box-shadow:0 0 0 1px var(--anatomy-faint)}
.ar-card h2,.ar-inv h2{margin:0 0 10px;font:600 12px var(--anatomy-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--anatomy-strong)}
.ar-card h3{margin:0 0 6px;font-size:14px;color:var(--anatomy-strong)}
.ar-card p{margin:4px 0}
.ar-empty{color:var(--anatomy-muted)}
.ar-row{display:flex;flex-wrap:wrap;gap:8px}
.ar-btn{padding:6px 12px;font:12.5px ui-sans-serif,system-ui,"Segoe UI",sans-serif;color:var(--anatomy-strong);background:transparent;border:1px solid var(--anatomy-lo);cursor:pointer}
.ar-btn:hover{border-color:var(--anatomy-mid)}
.ar-btn[aria-pressed="true"]{background:var(--anatomy-strong);border-color:var(--anatomy-strong);color:var(--anatomy-card)}
.ar-zoom{position:absolute;top:44px;right:16px;display:flex;flex-direction:column;gap:6px;z-index:2}
.ar-zoom .ar-btn{width:34px;height:34px;padding:0;font-size:18px;background:var(--anatomy-card)}
.ar-stage g[data-name][data-dim]{opacity:.12}
/* a zoomed model stays inside its plate */
.ar-stage,.ar-stage>.iso-svg,.ar-stage .iso-svg{overflow:hidden}
.ar-stage .ar-labels{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.ar-labels text{font:11px var(--anatomy-mono);fill:var(--anatomy-strong);stroke:var(--anatomy-card);stroke-width:3.5;paint-order:stroke}
.ar-labels .lead{fill:none;stroke:var(--anatomy-mid);stroke-width:.9}
.ar-labels circle{fill:var(--anatomy-strong)}
.ar-inv{margin-top:36px;overflow-x:auto}
.ar-inv table{width:100%;border-collapse:collapse;background:var(--anatomy-card)}
.ar-inv th,.ar-inv td{padding:8px 12px;text-align:left;vertical-align:top;border-bottom:1px solid var(--anatomy-faint)}
.ar-inv th{font:600 11px var(--anatomy-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--anatomy-muted)}
.ar-inv tbody tr{cursor:pointer}
.ar-inv tbody tr[aria-pressed="true"]{background:var(--anatomy-faint);color:var(--anatomy-strong)}
.ar-inv p{margin:10px 0 0;color:var(--anatomy-muted)}
@media(max-width:900px){.ar-grid{grid-template-columns:minmax(0,1fr)}}`;
const halo = `<ellipse cx="${W / 2}" cy="${H * 0.72}" rx="${W * 0.17}" ry="${H * 0.022}" class="iso-halo" style="filter:blur(8px)"/>`;
const aria = `${FIGURE.title}: ${FIGURE.click ? "click parts to press them, " : ""}drag to turn it; arrow keys turn it, A takes it apart${keySpeech ? `, ${keySpeech}` : ""}`;
const stage = `<div class="iso-stage iso-turn ar-stage" tabindex="0" role="slider" aria-label="${aria}" aria-valuetext="assembled">${k.figureSvg({ width: W, height: H, label: fill(FIGURE.label), body: halo })}${S.out.layerSvg("live", { width: W, height: H })}</div>`;
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const button = (attr, label, extra = "") => `<button type="button" class="ar-btn" ${attr}${extra}>${esc(label)}</button>`;
const title = (f) => f.button ?? f.verb.charAt(0).toUpperCase() + f.verb.slice(1);
// every BOM item must match real parts, or its chip and table row would do nothing
for (const item of BOM)
  if (!S.T.parts.some((p) => [].concat(item.match).some((m) => p.name.startsWith(m)))) throw new Error(`BOM item ${item.key} "${item.label}" matches no part`);
const card = (heading, inner) => `<div class="ar-card"><h2>${heading}</h2>${inner}</div>`;
const side = [
  card("Assembly", `<div class="ar-row">${button("data-assembled", "Assembled", ' aria-pressed="true"')}${button("data-exploded", "Exploded", ' aria-pressed="false"')}${BOM.length ? button("data-labels", "Leader labels", ' aria-pressed="false"') : ""}${button("data-reset", "Reset view")}</div>`),
  FEATURE_KEYS.length ? card("Mechanisms", `<div class="ar-row">${FEATURE_KEYS.map((f) => button(`data-feature="${f.channel}"`, title(f))).join("")}</div>`) : "",
  card("Component", '<div data-info aria-live="polite"></div>'),
  BOM.length ? card("Highlight", `<div class="ar-row">${BOM.map((i) => button(`data-item="${esc(i.key)}"`, `${i.key} · ${i.label}`, ' aria-pressed="false"')).join("")}</div>`) : "",
].join("");
const table = BOM.length
  ? `<section class="ar-inv"><h2>Parts</h2><table><thead><tr><th>Item</th><th>Qty</th><th>Material</th><th>Purpose</th></tr></thead><tbody>${BOM.map((i) => `<tr data-item="${esc(i.key)}" tabindex="0" aria-pressed="false"><td>${esc(i.key)} · ${esc(i.label)}</td><td>${i.qty ?? ""}</td><td>${esc(i.material ?? "")}</td><td>${esc(i.purpose ?? "")}</td></tr>`).join("")}</tbody></table><p>${esc(FIGURE.note ?? "Materials and purposes describe a typical design and may be assumptions, not a maker's bill of materials.")}</p></section>`
  : "";
const zoom = `<div class="ar-zoom">${button("data-zoom-in", "+", ' aria-label="Zoom in"')}${button("data-zoom-out", "−", ' aria-label="Zoom out"')}</div>`;
const plateBody = k.plateHtml({
  fig: "Fig 1",
  title: FIGURE.title,
  hint: `${FIGURE.click ? "Click parts · " : ""}Drag to turn${keyList ? ` · ${keyList}` : ""}`,
  readout: "",
  keys: FIGURE.keys,
  caption: fill(FIGURE.caption),
  body: `<style>${css}</style>${stage}${zoom}<div class="ar-scrub"><label for="ar-amount">Exploded</label><input id="ar-amount" type="range" min="0" max="100" step="1" value="0" data-scrub><output for="ar-amount" data-amount>0%</output></div>`,
});
const body = `<div class="ar-grid"><div>${plateBody}</div><aside class="ar-side">${side}</aside></div>${table}`;
const film = readFileSync(join(HERE, "film.mjs"), "utf8").replace(/^export /gm, "");
const DATA = { turn: S.out.data, explode: S.obj.explode, basis: S.basis, parts: counts.parts };
const LIVE = readFileSync(join(HERE, "live.js"), "utf8")
  .replace("__DATA__", JSON.stringify(DATA))
  .replace("__HELPERS__;", PAGE_HELPERS)
  .replace("__FILM__;", film);
const PANEL = readFileSync(join(HERE, "page.js"), "utf8");
const page = k.pageHtml({ title: FIGURE.title, theme, body, script: turnScript() + LIVE + PANEL, width: 1180 });
const name = `figure${theme === "light" ? "-light" : ""}.html`;
writeFileSync(join(HERE, name), page);
console.log(`wrote ${name} · ${(page.length / 1024).toFixed(0)} KB · ${counts.parts} parts · ${counts.assemblies} assemblies · build ${S.seconds.toFixed(1)} s`);
