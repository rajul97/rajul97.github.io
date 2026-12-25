// Checks the built site in Edge. Serve out/ first, then: node tools/check.mjs [stills|og|desktop|mobile|still3d] [folder]
import { chromium } from "playwright-core";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [job = "desktop", dir = "check-shots"] = process.argv.slice(2);
const url = process.env.SITE || "http://127.0.0.1:4181/";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });

async function open(options) {
  const page = await browser.newPage(options);
  const problems = [];
  page.on("console", m => ["error", "warning"].includes(m.type()) && problems.push(`${m.type()}: ${m.text().slice(0, 220)}`));
  page.on("pageerror", e => problems.push(`crash: ${e.message}`));
  page.on("response", r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await page.goto(url, { waitUntil: "load" });
  return { page, problems };
}
const beads = async page => { await page.waitForSelector(".track", { state: "attached", timeout: 15000 }); await page.evaluate(() => { const t = document.querySelector('.track'); scrollTo({ top: t.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }); await page.waitForSelector('.beads canvas', { state: 'attached', timeout: 15000 }); await page.waitForTimeout(3500); };
const ready = (page, at) => page.locator(".view").nth(at).and(page.locator('[data-ready="true"]')).waitFor({ state: "attached", timeout: 15000 });

async function toWebp(page, png, file, type = "image/webp") {
  const data = await page.evaluate(async ([src, kind]) => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL(kind, 0.86);
  }, [`data:image/png;base64,${png.toString("base64")}`, type]);
  writeFileSync(file, Buffer.from(data.split(",")[1], "base64"));
}

if (job === "stills") {
  for (const [selector, name] of [[".view", "lab-light"], [".beads", "lab-dark"]]) {
    const { page } = await open({ viewport: { width: 1400, height: 1000 } });
    if (name === "lab-dark") await beads(page);
    await page.evaluate(s => {
      document.querySelector(s).id = "shot";
      const css = document.createElement("style");
      css.textContent = "body *{visibility:hidden} html,body,.skills,.hero{background:transparent!important} .stage{position:static!important} .top{display:none!important} #shot{position:fixed!important;inset:0;width:1400px;height:1000px!important;max-height:none!important;margin:0!important;z-index:99} #shot canvas{visibility:visible}";
      document.head.append(css);
    }, selector);
    if (name === "lab-light") await ready(page, 0);
    await page.waitForTimeout(2500);
    await toWebp(page, await page.screenshot({ omitBackground: true }), `public/${name}.webp`);
    await page.close();
  }
} else if (job === "tools") {
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    const { page, problems } = await open({ viewport: { width: w, height: h } });
    await beads(page);
    for (let i = 0; i <= 7; i++) {
      if (i) { await page.locator(".names button").nth(i - 1).click(); await page.waitForTimeout(2300); }
      await page.screenshot({ path: `${dir}/tools-${w}-${i}.png` });
    }
    const fps = await page.evaluate(() => new Promise(done => { let n = 0; const t = performance.now(); const tick = now => { n++; now - t > 1500 ? done(Math.round(n / ((now - t) / 1000))) : requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
    console.log(w, "fps", fps, problems);
    await page.close();
  }
} else if (job === "og") {
  const { page } = await open({ viewport: { width: 1200, height: 630 } });
  const lab = readFileSync("public/lab-light.webp").toString("base64");
  await page.evaluate(src => { document.body.innerHTML = `<div style="height:630px;display:grid;grid-template-columns:500px 1fr;align-items:center;padding-left:60px;overflow:hidden"><div><p style="font:600 104px/.9 var(--head);letter-spacing:-.05em">Rajul Gupta</p><p style="font:500 36px/1.2 var(--head);margin-top:28px">Junior SOC analyst</p></div><img style="width:760px;max-width:none;margin-left:-60px" src="data:image/webp;base64,${src}"></div>`; }, lab);
  await page.waitForTimeout(500);
  await toWebp(page, await page.screenshot(), "public/og.jpg", "image/jpeg");
} else {
  const mobile = job === "mobile";
  const { page, problems } = await open({ viewport: mobile ? { width: 375, height: 812 } : { width: 1440, height: 900 }, reducedMotion: job === "still3d" ? "reduce" : "no-preference", hasTouch: mobile, deviceScaleFactor: 1 });
  if (job !== "still3d") await ready(page, 0);
  await page.waitForTimeout(1200);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const high = page.viewportSize().height;
  for (let y = 0, i = 0; y < total && i < 40; y += Math.round(high * 0.88), i++) {
    await page.evaluate(top => scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(job === "still3d" ? 150 : 700);
    await page.screenshot({ path: `${dir}/${job}-${String(i).padStart(2, "0")}.png` });
  }
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const report = await page.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ["violations"] });
    return {
      canvases: document.querySelectorAll("canvas").length,
      overflow: document.documentElement.scrollWidth - innerWidth,
      small: [...document.querySelectorAll("a,button")].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height < 24; }).map(e => e.textContent),
      broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src),
      axe: r.violations.map(v => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map(n => n.target).join(" | ")}`),
    };
  });
  console.log(job, JSON.stringify({ total, ...report, problems: [...new Set(problems)] }, null, 1));
}
await browser.close();
