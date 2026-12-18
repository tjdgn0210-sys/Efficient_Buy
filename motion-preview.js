import { chromium } from "playwright-core";
import sharp from "sharp";
import assert from "node:assert/strict";
import { loadFixture } from "./browser-fixtures.js";
import { sample } from "./src/model.js";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:5173/");
  await loadFixture(
    p,
    sample(Date.now()).map((item) => ({ ...item, sample: false })),
  );
  await p.waitForSelector(".swimmer");
  for (const width of [320, 360, 375, 390, 395, 430, 600, 740]) {
    await p.setViewportSize({ width, height: 844 });
    const xs = await p.locator("nav button").evaluateAll((bs) =>
      bs.map((b) => {
        const r = b.getBoundingClientRect();
        return r.left + r.width / 2;
      }),
    );
    xs.forEach((x, i) =>
      assert.ok(Math.abs(x - ((i + 0.5) * width) / 5) < 0.1),
    );
  }
  console.log("Even spacing at 8 mobile widths");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("마음 확인하기");
  const sprites = [];
  for (const [i, name] of [
    "고민 중",
    "구매했어요",
    "안 사기로 했어요",
  ].entries()) {
    if (i)
      await click(
        i === 1 ? "미니 블루투스 스피커 상세 보기" : "무선 키보드 상세 보기",
      );
    sprites.push([
      name,
      await p.locator(".fish-replay svg").evaluate((s) => s.outerHTML),
    ]);
    await click("닫기");
    if (!i) await click("기록");
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  await click("홈");
  assert.equal(
    await p
      .locator(".sea")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  );
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.setViewportSize({ width: 768, height: 274 });
  await p.evaluate((sprites) => {
    const art = document.createElement("section");
    art.style =
      "position:fixed;inset:0;z-index:1000;display:flex;background:white";
    sprites.forEach(([name, sprite], i) => {
      const el = document.createElement("div");
      el.style =
        "width:256px;text-align:center;padding-top:53px;background:" +
        "#ffffff";
      el.innerHTML = sprite + "<h2>" + name + "</h2>";
      el.querySelector("svg").style = "width:92px;margin:0 auto 23px";
      el.querySelector("h2").style = "font-size:23px";
      art.append(el);
    });
    document.body.append(art);
    window.anims = art.getAnimations({ subtree: true });
    window.anims.forEach((a) => a.pause());
  }, sprites);
  await p.evaluate(() => document.fonts.ready);
  const frames = [];
  for (let i = 0; i < 74; i++) {
    await p.evaluate(
      (t) => window.anims.forEach((a) => (a.currentTime = t)),
      i * 62.16,
    );
    const frame = await p.screenshot({
      path: [8, 24, 42].includes(i) ? "test-fish" + i + ".png" : undefined,
    });
    frames.push(frame);
  }
  await sharp(frames, { join: { animated: true } })
    .gif({ delay: 62, loop: 0, effort: 3 })
    .toFile("samal-fish.gif");
} finally {
  await b.close();
}
