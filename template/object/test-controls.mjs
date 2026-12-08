// Drives both figure pages with a real mouse and checks every control. Run after object/build.mjs.
// Screenshots go to out/ui. Product-specific click behaviour still needs its own checks.
import { launch } from "../scripts/browser.mjs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
mkdirSync("out/ui", { recursive: true });
const browser = await launch();
let fails = 0;
const wait = (ms = 1800) => new Promise((r) => setTimeout(r, ms));
for (const [name, width] of [["figure-light", 1300], ["figure", 1300], ["figure-light", 420]]) {
  const tag = `${name} @${width}`;
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.setViewport({ width, height: 1000 });
  await page.goto(pathToFileURL(resolve(`object/${name}.html`)).href);
  await page.waitForFunction(() => window.__page);
  const check = (label, ok, detail = "") => {
    if (!ok) fails++;
    if (!ok || process.env.VERBOSE) console.log(`  ${ok ? "ok  " : "FAIL"} ${tag} · ${label} ${detail}`);
  };
  const state = () =>
    page.evaluate(() => ({
      ...window.__anatomy.drawn,
      zoom: window.__page.zoom(),
      selected: window.__page.selected(),
      dimmed: document.querySelectorAll(".ar-stage [data-dim]").length,
      labels: [...document.querySelectorAll(".ar-labels > g")].filter((g) => g.style.display !== "none" && window.__page.labels()).length,
      info: document.querySelector("[data-info]").textContent,
    }));
  const press = async (sel) => {
    await page.$eval(sel, (e) => e.scrollIntoView({ block: "center" }));
    await page.click(sel);
  };
  const shot = async (file) => {
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `out/ui/${name}-${width}-${file}.png` });
  };
  await press("[data-reset]");
  await wait();
  await shot("start");

  await press("[data-exploded]");
  await wait();
  check("Exploded", (await state()).apart > 0.98);
  await shot("exploded");
  const items = await page.$$eval("button[data-item]", (b) => b.map((x) => x.dataset.item));
  if (items.length) {
    await press("[data-labels]");
    await wait();
    await page.$eval(".ar-stage", (e) => e.scrollIntoView({ block: "center" }));
    await page.evaluate(() => window.__anatomy.paint());
    const s = await state();
    check("Leader labels", s.labels >= Math.ceil(items.length / 2), `${s.labels} of ${items.length} visible`);
    await shot("labels");
    await press("[data-labels]");
  }
  await press("[data-assembled]");
  await wait();
  check("Assembled", (await state()).apart < 0.02);

  for (const key of items) {
    await press(`button[data-item="${key}"]`);
    const s = await state();
    check(`highlight ${key}`, s.selected === key && s.dimmed > 0 && s.info.startsWith(key), s.info.slice(0, 40));
    await press(`button[data-item="${key}"]`);
    check(`clear ${key}`, (await state()).dimmed === 0);
  }
  if (items.length) {
    await press(`tr[data-item="${items[0]}"]`);
    check("table row", (await state()).selected === items[0]);
    await press("[data-zoom-in]");
    await press("[data-zoom-in]");
    await wait(600);
    await shot("zoomed");
    check("Zoom in", (await state()).zoom > 1.5);
    await press("[data-zoom-out]");
    check("Zoom out", (await state()).zoom < 1.5);
  }

  for (const channel of await page.$$eval("[data-feature]", (b) => b.map((x) => x.dataset.feature))) {
    const before = (await state())[channel];
    await press(`[data-feature="${channel}"]`);
    await wait(1400);
    check(`mechanism ${channel}`, Math.abs((await state())[channel] - before) > 0.2);
  }

  await press("[data-reset]");
  await wait(2400);
  const r = await state();
  check("Reset view", r.apart < 0.02 && r.zoom === 1 && r.selected === null && r.dimmed === 0);

  // click the model itself
  await page.$eval(".ar-stage", (e) => e.scrollIntoView({ block: "center" }));
  const point = await page.evaluate(() => {
    const box = document.querySelector(".ar-stage").getBoundingClientRect();
    for (const [u, v] of [[0.5, 0.5], [0.45, 0.45], [0.55, 0.55], [0.5, 0.35], [0.5, 0.65], [0.4, 0.5], [0.6, 0.5]]) {
      const x = box.left + u * box.width;
      const y = box.top + v * box.height;
      if (document.elementFromPoint(x, y)?.closest("g[data-name]")) return [x, y];
    }
    return null;
  });
  if (point) {
    await page.mouse.click(...point);
    await wait(300);
    const s = await state();
    check("click a part", /Part: |Not in the parts list/.test(s.info) || !items.length, s.info.slice(0, 60));
    await shot("part");
  } else check("click a part", false, "no part found under the probe points");

  await page.$eval("[data-scrub]", (e) => {
    e.value = 50;
    e.dispatchEvent(new Event("input"));
  });
  await wait();
  check("slider", Math.abs((await state()).apart - 0.5) < 0.02);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check("no sideways scroll", overflow <= 1, `${overflow}px`);
  check("no console errors", !errors.length, errors.join(" | "));
  await page.close();
}
console.log(fails ? `${fails} FAILURES` : "all controls passed");
await browser.close();
