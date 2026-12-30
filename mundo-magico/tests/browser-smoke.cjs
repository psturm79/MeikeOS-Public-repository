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
      { name:"tablet-portrait", width:820, height:1180 },
      { name:"tablet-landscape", width:1024, height:768 },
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
        if (route === "abecedario") {
          await page.getByRole("button", { name:"Ñ", exact:true }).click();
          if ((await page.locator("#bigLetter").textContent()).trim() !== "Ñ") throw new Error("alphabet letter selection failed");
          await page.locator("#letterQuiz").click();
          const prompt = await page.locator("#letterHint").textContent();
          const target = prompt.match(/Busca la letra (.)/)[1];
          await page.getByRole("button", { name:target, exact:true }).click();
          if ((await page.locator("#bigLetter").textContent()).trim() !== target) throw new Error("alphabet practice challenge failed");
        }
        if (route === "palabras") {
          await page.locator(".bank-letter").first().click();
          if ((await page.locator(".word-slot").first().textContent()).trim() === "·") throw new Error("word letter selection failed");
          await page.locator("#wordReset").click();
        }
        if (route === "ahorcado") {
          await page.locator(".key-button").first().click();
          if (!(await page.locator(".key-button").first().isDisabled())) throw new Error("hangman keyboard did not register a guess");
        }
        if (route === "pintar") {
          const canvas = page.locator("#paintCanvas");
          const rect = await canvas.boundingBox();
          await page.mouse.move(rect.x + 30, rect.y + 30);
          await page.mouse.down();
          await page.mouse.move(rect.x + 120, rect.y + 90, { steps:5 });
          await page.mouse.up();
          const painted = await canvas.evaluate(el => {
            const data = el.getContext("2d").getImageData(0, 0, el.width, el.height).data;
            let changed = 0;
            for (let i = 0; i < data.length; i += 4) {
              if (data[i] !== 255 || data[i + 1] !== 255 || data[i + 2] !== 255) changed++;
            }
            return changed > 20;
          });
          if (!painted) throw new Error("canvas drawing interaction failed");
        }
        if (route === "memoria") {
          await page.locator(".memory-card").first().click();
          if ((await page.locator(".memory-card").first().textContent()).trim() === "❔") throw new Error("memory card did not flip");
        }
        if (route === "aventuras") {
          await page.locator(".quiz-option").first().click();
          if (!(await page.locator("#quizFeedback").textContent()).trim()) throw new Error("quiz answer did not produce feedback");
        }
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
