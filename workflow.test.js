import test from "node:test";
import assert from "node:assert/strict";
import { ordered, insight } from "./src/assist.js";
import { day } from "./src/model.js";
const item = {
  id: "new",
  category: "식품",
  status: "active",
  days: 3,
  checks: [{ score: 5, at: 0 }],
  start: 0,
};
test("결정일, 중간 확인, 가까운 마감 순으로 정렬한다", () => {
  const mid = { ...item, start: day * 2 },
    soon = { ...item, start: day * 3 },
    later = { ...soon, days: 7 };
  assert.deepEqual(ordered([later, soon, mid, item], day * 3), [
    item,
    mid,
    soon,
    later,
  ]);
});
test("이전 기록 4개부터 하트 변화 안내, 반품 제외", () => {
  const prev = Array.from({ length: 4 }, (_, id) => ({
    ...item,
    id,
    status: "bought",
    closed: day * 3,
    checks: [...item.checks, { score: 2, kind: "wish" }],
  }));
  assert.match(insight(item, prev), /4개 중 4개/);
  prev[0].returnInfo = { amount: 3 };
  assert.equal(insight(item, prev), "");
});
