const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium, firefox, webkit } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".webmanifest":"application/manifest+json", ".svg":"image/svg+xml" };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  const target = path.resolve(root, "." + pathname);
  if (!target.startsWith(root + path.sep) && target !== root) { res.writeHead(403).end(); return; }
  let file = target;
  if (pathname.endsWith("/")) file = path.join(target, "index.html");
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end("Not found"); return; }
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream", "Cache-Control":"no-store" });
    res.end(data);
  });
});

(async () => {
  await new Promise(resolve => server.listen(4173, "127.0.0.1", resolve));
  const browserName = process.env.BROWSER || "chromium";
  const browser = await ({ chromium, firefox, webkit })[browserName].launch({ headless: true });
  const errors = [];
  try {
    for (const viewport of [
      { name:"laptop", width:1440, height:900 },
      { name:"tablet", width:820, height:1180 },
      { name:"phone", width:390, height:844 }
    ]) {
      const page = await browser.newPage({ viewport: { width:viewport.width, height:viewport.height }, isMobile: viewport.name === "phone", hasTouch: viewport.name !== "laptop" });
      page.on("pageerror", error => errors.push(viewport.name + ": " + error.message));
      await page.goto("http://127.0.0.1:4173/", { waitUntil:"networkidle" });
      if (!(await page.title()).includes("Mundo Mágico")) throw new Error(viewport.name + ": page title missing");
      if (await page.locator(".world-card").count() !== 6) throw new Error(viewport.name + ": expected six learning worlds");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overflow) throw new Error(viewport.name + ": horizontal page overflow");
      const routes = [
        ["abecedario", "#alphabetGrid"],
        ["palabras", "#wordSlots"],
        ["ahorcado", "#hangmanKeyboard"],
        ["pintar", "#paintCanvas"],
        ["memoria", "#memoryGrid"],
        ["aventuras", "#quizOptions"]
      ];
      for (const [route, selector] of routes) {
        await page.goto("http://127.0.0.1:4173/#" + route, { waitUntil:"domcontentloaded" });
        await page.waitForSelector(selector, { timeout:5000 });
        if (!(await page.locator(selector).isVisible())) throw new Error(viewport.name + ": " + route + " not visible");
      }
      await page.close();
      console.log("PASS " + browserName + " / " + viewport.name + " / home + six learning worlds + no horizontal overflow");
    }
    if (errors.length) throw new Error(errors.join("\n"));
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exit(1); });
