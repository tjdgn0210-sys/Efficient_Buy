import test from "node:test";
import assert from "node:assert/strict";
import {
  day,
  recommend,
  progress,
  reminders,
  statistics,
  sample,
  remainingTime,
  isWish,
  recordWish,
  categories,
  categoryOf,
  categoryReport,
  wishFeedback,
  netPrice,
  returnLabel,
  reopen,
  dateValue,
  purchaseTime,
  withRefund,
  groupRecords,
  totalDays,
  productLink,
} from "./src/model.js";
test("상품 주소는 HTTPS를 보완하고 잘못된 주소와 빈칸을 구분한다", () => {
  assert.equal(productLink(" www.example.com/item "), "https://www.example.com/item");
  assert.equal(productLink("http://example.com/a"), "http://example.com/a");
  assert.equal(productLink("invalid"), null);
  assert.equal(productLink("javascript:alert(1)"), null);
  assert.equal(productLink(" "), "");
});
test("여러 번 연장한 기간과 이전 버전의 연장 기간을 합산한다", () => {
  const item = { created: 0, start: 30 * day, days: 3 };
  assert.equal(totalDays(item), 33);
  assert.equal(totalDays({ ...item, previousDays: 33, start: 35 * day, days: 7 }), 40);
});
test("구매일만 수정하면 환불액과 만족도, 마음 기록은 유지한다", () => {
  const now = new Date(2026, 11, 18, 17).getTime();
  const purchase = {
    created: now - 4 * day,
    closed: now - day,
    status: "bought",
    review: "사길 잘했어요",
    price: 650000,
    listedPrice: 769000,
    checks: [{ score: 4, at: now - 4 * day }],
    returnInfo: { amount: 640000 },
  };
  assert.equal(purchaseTime(purchase, "2026-12-17", now), purchase.closed);
  const closed = purchaseTime(purchase, "2026-12-15", now);
  const updated = withRefund({ ...purchase, closed }, 640000);
  assert.equal(dateValue(updated.closed), "2026-12-15");
  assert.deepEqual(updated, { ...purchase, closed });
  assert.equal(netPrice(updated), 10000);
  assert.equal(reopen(updated).price, 769000);
  assert.equal(withRefund(updated, null).review, purchase.review);
  assert.equal(purchaseTime(purchase, "2026-12-14", now), purchase.created);
});
test("같은 상품도 현지 날짜가 달라지면 다른 그룹에 표시한다", () => {
  const midnight = new Date(2026, 0, 1).getTime();
  const records = [midnight + 1000, midnight, midnight - 1].map((closed) => ({
    name: "원두",
    closed,
  }));
  const groups = groupRecords(records);
  assert.deepEqual([...groups.keys()], ["2026-01-01", "2025-12-31"]);
  assert.equal(groups.get("2026-01-01").length, 2);
});
const active = { status: "active", days: 7, start: 0, checks: [{ at: 0 }] };
const buys = [
  { category: "식품", price: 5000, status: "bought", created: 10, closed: 20 },
  {
    category: "디지털·가전",
    price: 300000,
    status: "bought",
    created: 9,
    closed: 12,
    review: "조금 후회돼요",
  },
  { category: "식품", price: 2000, status: "bought", created: 1, closed: 8 },
  {
    category: "뷰티",
    price: 40000,
    status: "bought",
    created: 11,
    closed: 18,
    review: "반품했어요",
  },
  { price: 12000, status: "passed", created: 12, closed: 15 },
  {
    category: "생활용품",
    price: 9900,
    status: "active",
    created: 12,
    closed: null,
  },
  {
    category: "식품",
    price: 60000,
    status: "bought",
    created: 11,
    closed: 19,
    sample: true,
  },
];
test("분류하지 않은 상품과 기타를 구분한다", () => {
  assert.equal(categories.length, 9);
  assert.equal(categoryOf({}), "미분류");
  assert.equal(categoryOf({ category: "기타" }), "기타");
  assert.equal(categoryOf({ category: "옛 분류" }), "미분류");
});
test("횟수와 지출을 각각 정렬하고 환불 대기 금액은 실제 지출에 포함한다", () => {
  const count = categoryReport(buys, "count");
  const amount = categoryReport(buys, "amount");
  assert.deepEqual(
    count.rows.map((r) => [r.name, r.value, r.amount]),
    [
      ["식품", 2, 7000],
      ["디지털·가전", 1, 300000],
    ],
  );
  assert.equal(count.total, 3);
  assert.equal(amount.rows[0].name, "디지털·가전");
  assert.equal(amount.total, 347000);
  const stats = statistics(buys);
  assert.equal(stats.bought.length, count.total);
  assert.equal(stats.active, 1);
  assert.equal(stats.amount, 12000);
});
test("기간 시작일을 포함하고 등록일과 결정일을 구분한다", () => {
  assert.equal(categoryReport(buys, "count", 10).total, 2);
  assert.equal(categoryReport(buys, "added", 10).total, 4);
  assert.equal(categoryReport(buys, "regret", 10).rows[0].name, "디지털·가전");
  assert.equal(categoryReport(buys, "passed", 10).rows[0].name, "미분류");
  assert.deepEqual(categoryReport(buys, "count", 21), { rows: [], total: 0 });
});
test("동률은 카테고리명 순으로 정렬하며 미분류도 전체 합계에 포함한다", () => {
  const data = [undefined, "식품", "뷰티", undefined].map((category) => ({
    ...buys[0],
    category,
    price: 0,
  }));
  assert.deepEqual(
    categoryReport(data, "count").rows.map((r) => r.name),
    ["뷰티", "식품", "미분류"],
  );
  assert.equal(categoryReport(data, "count").total, 4);
  assert.equal(categoryReport(data, "amount").total, 0);
});
test("환불 대기, 일부 환불, 전액 환불과 되돌리기를 구분한다", () => {
  const original = { ...active, ...buys[3], review: "" };
  for (const [amount, label] of [
    [0, "환불 대기"],
    [33000, "일부 환불"],
    [40000, "전액 환불"],
  ]) {
    const item = { ...original, returnInfo: { amount } };
    assert.equal(returnLabel(item), label);
    assert.equal(netPrice(item), 40000 - amount);
    assert.equal(categoryReport([item], "amount").total, 40000 - amount);
    assert.equal(categoryReport([item], "count").total, 0);
    assert.deepEqual(reminders(item), []);
    const restored = reopen(item);
    assert.equal(restored.status, "active");
    assert.equal(restored.closed, null);
    assert.equal(restored.returnInfo, undefined);
    assert.deepEqual(restored.checks, original.checks);
    assert.deepEqual(reminders(restored), reminders(active));
  }
});
test("마음 변화 안내에는 처음과 마지막 구매 욕구만 반영한다", () => {
  const item = { checks: [{ score: 4 }, { score: 1 }] };
  assert.match(wishFeedback(item), /필요한지/);
  assert.match(wishFeedback(recordWish(item, 1, day)), /많이 식었/);
  assert.match(wishFeedback(recordWish(item, 4, day)), /같네요/);
  assert.match(wishFeedback(recordWish(item, 5, day)), /더 갖고/);
});
test("추천 기간은 가격 경계를 포함한다", () => {
  assert.deepEqual(
    [0, 9999, 10000, 50000, 100000, 300000, 1000000].map(recommend),
    [1, 1, 3, 5, 7, 14, 30],
  );
});
test("응답을 건너뛰어도 다음 일정만 남긴다", () => {
  assert.equal(progress(active, day - 1).due, false);
  assert.equal(progress(active, day).due, true);
  const later = { ...active, checks: [...active.checks, { at: day * 4 }] };
  assert.deepEqual(reminders(later), [day * 7]);
  assert.equal(progress(later, 7 * day).ready, true);
  const final = { ...later, checks: [...later.checks, { at: 7 * day }] };
  assert.equal(progress(final, 8 * day).due, false);
  assert.equal(progress(final, 8 * day).action, true);
  assert.deepEqual(reminders({ ...final, start: 8 * day, days: 3 }), [
    9 * day,
    11 * day,
  ]);
});
test("만족도 알림은 구매 14일 후에만 표시된다", () => {
  const bought = { ...active, status: "bought", closed: 5 * day };
  assert.equal(progress(bought, 19 * day - 1).action, false);
  assert.equal(progress(bought, 19 * day).action, true);
  assert.equal(
    progress({ ...bought, review: "좋아요" }, 20 * day).action,
    false,
  );
  assert.deepEqual(reminders({ ...active, status: "passed" }), []);
});
test("내려놓은 상품만 합산한다", () => {
  const examples = sample(Date.now());
  const s = statistics([
    ...examples,
    ...examples.map((i) => ({ ...i, sample: false })),
  ]);
  assert.equal(s.amount, 189000);
  assert.equal(s.active, 4);
  assert.equal(s.bought.length, 1);
});
test("예시만 있으면 내 통계는 비어 있다", () => {
  assert.deepEqual(statistics(sample(Date.now())), {
    active: 0,
    bought: [],
    passed: [],
    amount: 0,
  });
});
test("기존 빈도 답변은 구매 욕구와 구분하고 수정 시 일정이 바뀌지 않는다", () => {
  const old = {
    ...active,
    checks: [
      { at: 0, score: 5 },
      { at: day, score: 2 },
    ],
  };
  const added = recordWish(old, 4, 3 * day);
  assert.deepEqual(added.checks.map(isWish), [true, false, true]);
  const edited = recordWish(added, 3, 8 * day, 2);
  assert.deepEqual(edited.checks[2], { at: 3 * day, score: 3, kind: "wish" });
  assert.deepEqual(reminders(edited), [7 * day]);
  assert.deepEqual(edited.checks.slice(0, 2), old.checks);
});
test("마지막 24시간에는 남은 시간과 분을 표시한다", () => {
  const one = { ...active, days: 1 };
  const now = day - 390 * 60000;
  assert.equal(remainingTime(progress(one, now).end - now), "6시간 30분");
  assert.equal(remainingTime(60000), "1분");
  assert.equal(remainingTime(59000), "1분 미만");
  assert.equal(progress(one, day - 1).ready, false);
  assert.equal(progress(one, day).ready, true);
});
