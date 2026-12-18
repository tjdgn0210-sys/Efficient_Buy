import {
  productLink,
  day,
  isPurchased,
  categoryOf,
  isWish,
  regretReview,
} from "./model.js";

export function parseShare(text) {
  const fields = {};
  const raw =
    text
      .match(/(?:https?:\/\/|www\.)[^\s<>]+/i)?.[0]
      ?.replace(/[.,!?)]+$/, "") || "";
  const link = productLink(raw || text.trim());
  if (link) fields.link = link;
  if (!raw && link) return fields;
  const clean = [
    ...new Set(
      text
        .replace(/(?:https?:\/\/|www\.)[^\s<>]+/gi, "")
        .trim()
        .split(/\r?\n/),
    ),
  ].join("\n");
  const prices = [...clean.matchAll(/(?:[₩￦]\s*\d[\d,]*|\d[\d,]*\s*원)/g)];
  if (prices.length === 1) {
    const digits = prices[0][0].replace(/\D/g, "");
    if (digits.length <= 12) fields.price = digits;
  }
  const name = clean
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^(상품명|제품명|가격|판매가|링크|URL)\s*[:：]\s*/i, "")
        .replace(/(?:[₩￦]\s*\d[\d,]*|\d[\d,]*\s*원)/g, "")
        .replace(/[\s|·:-]+$/, "")
        .trim(),
    )
    .find(Boolean);
  if (name) fields.name = name.slice(0, 80);
  return fields;
}

function top(items, key) {
  const counts = new Map();
  for (const item of items) {
    const value = key(item);
    if (value) counts.set(value, (counts.get(value) || 0) + 1);
  }
  const sorted = [...counts].sort((a, b) => b[1] - a[1]);
  return sorted.filter((row) => row[1] === sorted[0][1]);
}
export function habits(records) {
  const decided = records.filter(
    (i) => !i.sample && (isPurchased(i) || i.status === "passed"),
  );
  const bought = decided.filter(isPurchased);
  const passed = decided.filter((i) => i.status === "passed");
  const duration = (i) => Math.max(0, i.closed - i.created) / day;
  const wishes = decided
    .map((i) => i.checks.filter(isWish))
    .filter((a) => a.length > 1);
  const rated = bought.filter((i) => i.review);
  return {
    count: decided.length,
    bought: bought.length,
    passed: passed.length,
    average: decided.length
      ? (decided.reduce((s, i) => s + duration(i), 0) / decided.length).toFixed(
          1,
        )
      : null,
    early: bought.filter((i) => i.closed < i.start + i.days * day).length,
    cooled: wishes.filter((a) => a.at(-1).score < a[0].score).length,
    checked: wishes.length,
    reasons: [bought, passed].map((group) =>
      top(group, (i) => i.decisionReason),
    ),
    regrets: top(
      rated.filter((i) => i.review === regretReview),
      categoryOf,
    ),
    periods: [true, false].map((short) => {
      const group = rated.filter((i) => duration(i) < 7 === short);
      return [
        group.filter((i) =>
          ["매일 잘 쓰고 있어요", "사길 잘했어요"].includes(i.review),
        ).length,
        group.length,
      ];
    }),
  };
}
