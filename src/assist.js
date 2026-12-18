import { categoryOf, isPurchased, uncategorized, netPrice } from "./model.js";
import { progress, isWish } from "./model.js";
export function ordered(items, now) {
  const rank = (p) => (p.ready ? 0 : p.due ? 1 : 2);
  return items
    .filter((i) => i.status === "active")
    .map((i) => ({ i, p: progress(i, now) }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.p.end - b.p.end)
    .map((a) => a.i);
}
export function insight(item, items) {
  const cat = categoryOf(item);
  if (cat === uncategorized) return "";
  const past = items.filter(
    (i) =>
      i.id !== item.id &&
      !i.sample &&
      i.closed &&
      categoryOf(i) === cat &&
      (isPurchased(i) || i.status === "passed"),
  );
  const wishes = past
    .map((i) => i.checks.filter(isWish))
    .filter((w) => w.length >= 2);
  if (wishes.length >= 4)
    return (
      cat +
      " 상품 " +
      wishes.length +
      "개 중 " +
      wishes.filter((w) => w.at(-1).score < w[0].score).length +
      "개는 마지막에 처음보다 하트가 줄었어요."
    );
  const rated = past.filter((i) => isPurchased(i) && i.review);
  if (rated.length >= 4)
    return (
      cat +
      " 구매 후 평가한 " +
      rated.length +
      "개 중 " +
      rated.filter((i) =>
        ["매일 잘 쓰고 있어요", "사길 잘했어요"].includes(i.review),
      ).length +
      "개에 만족했어요."
    );
  return "";
}
const rules = [
  ["생활용품", /세제|수건|청소포|텀블러|휴지|치약|칫솔|프라이팬|도마|밀폐용기/],
  [
    "뷰티",
    /립스틱|틴트|선크림|토너|에센스|세럼|수분크림|로션|샴푸|향수|마스카라/,
  ],
  [
    "패션·잡화",
    /운동화|러닝화|뉴발란스|스니커즈|슬리퍼|샌들|가방|호보백|백팩|티셔츠|청바지|원피스|니트|재킷|자켓|패딩|지갑|목걸이/,
  ],
  [
    "디지털·가전",
    /이어폰|헤드폰|헤드셋|에어팟|아이폰|키보드|마우스|모니터|노트북|맥북|아이패드|카메라|스피커|충전기|청소기|냉장고|airpods|macbook|iphone/,
  ],
  ["가구·인테리어", /책상|의자|소파|침대|매트리스|커튼|러그|조명|수납장/],
  ["취미·여가", /캠핑|텐트|자전거|요가매트|보드게임|레고|낚싯대/],
  ["도서·문구", /다이어리|만년필|볼펜|필통|문제집|소설|교재|스케치북/],
  ["식품", /원두|생수|라면|초콜릿|시리얼|요거트|두유|단백질바|과자/],
];
const norm = (s) => s.toLowerCase().replace(/\s+/g, "");
function key(link) {
  try {
    const u = new URL(link);
    for (const k of [...u.searchParams.keys()])
      if (/^utm_|^(fbclid|gclid)$/i.test(k)) u.searchParams.delete(k);
    u.searchParams.sort();
    return u.pathname === "/" && !u.search ? "" : u.href;
  } catch {
    return "";
  }
}
export function suggest(fields, items) {
  const name = norm(fields.name),
    link = key(fields.link);
  const matches = items.filter(
    (i) =>
      !i.sample &&
      i.id !== fields.id &&
      ((link && key(i.link) === link) ||
        (name.length >= 2 && norm(i.name) === name)),
  );
  const prior = matches.find((i) => categoryOf(i) !== uncategorized);
  const category = prior
    ? prior.category
    : (rules.find(([, re]) => re.test(name))?.[0] ?? uncategorized);
  const similar = items.filter(
    (i) =>
      isPurchased(i) &&
      !i.sample &&
      i.id !== fields.id &&
      categoryOf(i) === category &&
      category !== uncategorized &&
      new Set(
        fields.name
          .toLowerCase()
          .split(/\s+/)
          .filter(
            (w) =>
              w.length >= 2 && i.name.toLowerCase().split(/\s+/).includes(w),
          ),
      ).size >= 2,
  );
  const duplicate =
    matches.find((i) => i.status === "active") ||
    matches.find(isPurchased) ||
    similar[0];
  return { category, duplicate };
}
export function monthlyReport(items, now) {
  const today = new Date(now);
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const prev = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const records = items.filter(
    (i) => !i.sample && i.closed >= prev && i.closed <= now,
  );
  const sum = (rows) =>
    rows.reduce((n, i) => n + (i.status === "bought" ? netPrice(i) : 0), 0);
  const last = records.filter((i) => i.closed < start),
    current = records.filter((i) => i.closed >= start);
  return {
    last: sum(last),
    current: sum(current),
    compare: !!last.length && !!current.length,
  };
}
