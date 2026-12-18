import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  p.on("pageerror", console.error);
  await p.goto("http://127.0.0.1:5173/");
  await p.waitForSelector(".hero", { timeout: 6000 });
  await p.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1440, 1000],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await p.screenshot({ path: "test-" + width + ".png" });
  }
} finally {
  await b.close();
}
