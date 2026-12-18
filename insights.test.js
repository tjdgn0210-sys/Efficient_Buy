import test from "node:test";
import assert from "node:assert/strict";
import { habits, parseShare } from "./src/insights.js";
import { day, reopen } from "./src/model.js";
test("공유 문구의 모델 번호와 원화 가격, 링크 구분", () => {
  assert.deepEqual(
    parseShare("뉴발란스 530\n129,000원\nhttps://example.com/530"),
    { name: "뉴발란스 530", price: "129000", link: "https://example.com/530" },
  );
  assert.deepEqual(parseShare("https://example.com/530"), {
    link: "https://example.com/530",
  });
  assert.equal(parseShare("정가 30000원 할인가 20000원").price, undefined);
});
test("반품 제외, 하트 변화와 만족도, 결정 되돌리기", () => {
  const item = {
    status: "bought",
    decisionReason: "선물",
    start: 0,
    created: 0,
    closed: day,
    days: 3,
    review: "사길 잘했어요",
    checks: [{ score: 5 }, { kind: "wish", score: 2 }],
  };
  const result = habits([
    item,
    { ...item, returnInfo: { amount: 1 } },
    { ...item, status: "passed", closed: 3 * day },
  ]);
  assert.equal(result.count, 2);
  assert.equal(result.cooled, 2);
  assert.equal(result.early, 1);
  assert.equal(result.average, "2.0");
  assert.deepEqual(result.periods[0], [1, 1]);
  assert.equal(reopen(item).decisionReason, undefined);
});
