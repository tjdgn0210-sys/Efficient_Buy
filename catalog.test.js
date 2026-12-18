import test from "node:test";
import assert from "node:assert/strict";
import { createCatalog } from "./catalog.js";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("같은 상품 요청 병합, 서버 재시작 후 복원, 옵션 구분, 가격 재조회", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "samala-test-"));
  const path = join(dir, "db.sqlite");
  let n = 0,
    time = 0;
  const open = () =>
    createCatalog(
      path,
      async () => ({ name: "스툴", price: String(++n * 1000), img: "fixture" }),
      () => time,
    );
  let db = open();
  t.after(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const link =
    "https://www.coupang.com/vp/products/123?itemId=456&vendorItemId=7";
  const rows = await Promise.all([
    db.lookup(link),
    db.lookup(link + "&searchId=abc"),
  ]);
  assert.equal(n, 1);
  assert.equal(rows[0].category, "가구·인테리어");
  db.close();
  db = open();
  assert.equal((await db.lookup(link)).source, "cache");
  assert.equal((await db.lookup(link + "8")).price, "2000");
  time += 16 * 60000;
  assert.equal((await db.lookup(link)).price, "3000");
});
test("조회 실패 시 최근 정보만 반환하고 삭제된 상품은 제외", async (t) => {
  let time = 0,
    status = 0;
  const db = createCatalog(
    ":memory:",
    async () => {
      if (status) throw Object.assign(Error(), { status });
      return { name: "이어폰", price: "5000", img: "fixture" };
    },
    () => time,
  );
  t.after(() => db.close());
  const link = "https://example.com/product/1";
  await db.lookup(link);
  time += 16 * 60000;
  status = 403;
  assert.equal((await db.lookup(link)).source, "stale");
  await assert.rejects(db.lookup(link + "2"));
  status = 404;
  await assert.rejects(db.lookup(link));
  status = 403;
  await assert.rejects(db.lookup(link));
});
