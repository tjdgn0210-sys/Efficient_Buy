import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { sample } from "./src/model.js";
import { loadFixture } from "./browser-fixtures.js";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(3800);
  await p.goto("http://127.0.0.1:5173");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const check = async (view) => {
    for (const w of [320, 360, 390, 430, 640, 740, 768, 1024, 1440]) {
      await p.setViewportSize({ width: w, height: w === 320 ? 600 : 844 });
      await p.waitForTimeout(80);
      const problems = await p.evaluate(() => {
        const failures = [];
        const rect = (s) => document.querySelector(s)?.getBoundingClientRect();
        const a = rect(".compactSea .copy"),
          b = rect(".compactSea .sea");
        if (a && b && a.right > b.left + 1) failures.push("hero");
        const c = rect("[name=link]"),
          d = rect(".entryTop");
        if (c && d && d.top - c.bottom < 10) failures.push("link");
        for (const e of document.querySelectorAll(
          "html,dialog,.categoryRow,.trashRow,.habitStats,.entryTop,.periods,.numbers,.hero,.quickAdd,.hearts",
        )) {
          if (e.scrollWidth > e.clientWidth + 1)
            failures.push(e.className || e.tagName);
        }
        return failures;
      });
      if (problems.length) errors.push([view, w, problems]);
      if (w === 390)
        await p.screenshot({ path: "test-clean-" + view + ".png" });
    }
  };
  await check("home");
  await p.click(".budget button");
  await p.fill(".budget input", "268000");
  await p.click(".budget form button");
  await click("상품 담기");
  await p.locator("[name=link]").focus();
  await check("form");
  await p.reload();
  const rows = sample(Date.now()).map((i, n) => ({
    ...i,
    id: "row" + n,
    sample: false,
    ...(n < 2
      ? { deletedAt: Date.now(), name: "삭제대상" + n + " 상품명".repeat(8) }
      : {}),
  }));
  await loadFixture(p, rows);
  await check("active");
  await click("고민함");
  await check("list");
  await click("기록");
  await check("records");
  await click("소비 분석");
  await check("analysis");
  const trash = async () => {
    await click("설정");
    await p.locator("summary").filter({ hasText: "최근 삭제한 상품" }).click();
  };
  await trash();
  await check("trash");
  const purge = () =>
    p.locator(".trashRow").first().getByText("영구 삭제").click();
  await purge();
  await click("취소");
  assert.equal(await p.locator(".trashRow").count(), 2);
  await purge();
  await p.locator("dialog button.red").click();
  await p.locator("dialog").waitFor({ state: "hidden" });
  await p.reload();
  await trash();
  assert.equal(await p.locator(".trashRow").count(), 1);
  assert.match(await p.locator(".trashRow").innerText(), /삭제대상1/);
  await p.locator(".trashRow .accent").click();
  await p.locator(".trashRow").waitFor({ state: "hidden" });
  await p.reload();
  await click("고민함");
  assert.match(await p.innerText("main"), /삭제대상1/);
  assert.doesNotMatch(await p.innerText("main"), /삭제대상0/);
  assert.deepEqual(errors, []);
  console.log("9 widths, 7 screens, purge, cancel, restore and reload OK");
} finally {
  await browser.close();
}
