export const day = 86400000;
export function productLink(value) {
  const raw = value.trim();
  if (!raw) return "";
  if (/[\s\\]/.test(raw)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    if (
      url.username ||
      url.password ||
      !/^[^.]+(?:\.[^.]+)+$/.test(url.hostname)
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}

// Older records only keep the start of the latest extension.
export function totalDays(item) {
  return (
    item.days +
    (item.previousDays ??
      Math.max(0, Math.floor((item.start - item.created) / day) || 0))
  );
}
export const categories = [
  "패션·잡화",
  "뷰티",
  "디지털·가전",
  "가구·인테리어",
  "생활용품",
  "식품",
  "취미·여가",
  "도서·문구",
  "기타",
];
export const uncategorized = "미분류";
export const categoryOf = (item) =>
  categories.includes(item?.category) ? item.category : uncategorized;
export const returnedReview = "반품했어요";
export const regretReview = "조금 후회돼요";
export const isReturned = (i) =>
  i.status === "bought" && (!!i.returnInfo || i.review === returnedReview);
export const isPurchased = (i) => i.status === "bought" && !isReturned(i);
export function netPrice(item) {
  if (!isReturned(item)) return item.price;
  return Math.max(0, item.price - (item.returnInfo?.amount ?? 0));
}
export function returnLabel(item) {
  if (!item.returnInfo?.amount) return "환불 대기";
  return netPrice(item) === 0 ? "전액 환불" : "일부 환불";
}
export function dateValue(time) {
  const d = new Date(time);
  return new Date(time - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function purchaseTime(item, date, now) {
  // Keep the original time (and the review reminder) on price-only edits.
  if (item.closed != null && dateValue(item.closed) === date)
    return item.closed;
  if (date === dateValue(now)) return now;
  return Math.max(item.created, new Date(date + "T12:00:00").getTime());
}
export function withRefund(item, amount) {
  const { returnInfo, ...purchase } = item;
  if (purchase.review === returnedReview) purchase.review = "";
  if (amount !== null) purchase.returnInfo = { amount };
  return purchase;
}
export function groupRecords(records) {
  const groups = new Map();
  for (const record of records) {
    const key = dateValue(record.closed);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }
  return groups;
}
export function reopen(item) {
  const { returnInfo, review, listedPrice, decisionReason, ...rest } = item;
  return {
    ...rest,
    price: listedPrice ?? item.price,
    status: "active",
    closed: null,
  };
}
export function wishFeedback(item) {
  const wishes = item.checks.filter(isWish);
  if (wishes.length < 2) return "지금도 이 상품이 필요한지 생각해 보세요.";
  const first = wishes[0].score;
  const last = wishes.at(-1).score;
  if (last === first)
    return last <= 2
      ? "처음과 같이 마음이 크지 않네요. 꼭 필요한 물건인가요?"
      : "처음과 마음이 같네요. 어디에 쓰고 싶은지 떠올려 보세요.";
  if (last < first)
    return (
      "처음보다 마음이 " +
      (first - last >= 2 ? "많이 " : "조금 ") +
      "식었네요. 지금도 이 상품이 필요한가요?"
    );
  return "처음보다 더 갖고 싶어졌네요. 예산에도 잘 맞나요?";
}

// Attribute decisions to the date they were made, and additions to the date saved.
export function categoryReport(items, metric, since = 0) {
  const groups = new Map();
  for (const item of items) {
    if (item.sample) continue;
    if (metric === "added") {
      if (item.created < since) continue;
    } else {
      if (item.closed == null || item.closed < since) continue;
      if (metric === "passed") {
        if (item.status !== "passed") continue;
      } else if (metric === "amount") {
        if (item.status !== "bought" || (isReturned(item) && !netPrice(item)))
          continue;
      } else if (!isPurchased(item)) continue;
      if (metric === "regret" && item.review !== regretReview) continue;
    }
    const name = categoryOf(item);
    if (!groups.has(name)) groups.set(name, { name, items: [], amount: 0 });
    const group = groups.get(name);
    group.amount += metric === "amount" ? netPrice(item) : item.price;
    group.items.push(item);
  }
  const rows = Array.from(groups.values(), (group) => ({
    ...group,
    net: metric === "amount",
    value: metric === "amount" ? group.amount : group.items.length,
  }));
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  rows.sort(
    (a, b) =>
      Number(a.name === uncategorized) - Number(b.name === uncategorized) ||
      b.value - a.value ||
      a.name.localeCompare(b.name, "ko"),
  );
  return { rows, total };
}
export const periods = [1, 3, 5, 7, 14, 30];
export const recommend = (price) =>
  periods[
    [10000, 50000, 100000, 300000, 1000000, Infinity].findIndex(
      (limit) => price < limit,
    )
  ];
export function schedule(days) {
  return {
    1: [1],
    3: [1, 3],
    5: [1, 3, 5],
    7: [1, 3, 7],
    14: [3, 7, 14],
    30: [7, 14, 30],
  }[days];
}
export function remainingTime(ms) {
  if (ms <= 0) return "지금";
  if (ms < 60000) return "1분 미만";
  if (ms >= day) {
    const hours = Math.round(ms / 3600000);
    const days = Math.floor(hours / 24);
    return days + "일" + (hours % 24 ? " " + (hours % 24) + "시간" : "");
  }
  const minutes = Math.ceil(ms / 60000);
  const hours = Math.floor(minutes / 60);
  return [hours && hours + "시간", minutes % 60 && (minutes % 60) + "분"]
    .filter(Boolean)
    .join(" ");
}

// Before score types were stored, only the initial rating measured desire.
export function isWish(check, index) {
  return index === 0 || check.kind === "wish";
}
export function recordWish(item, score, at, index) {
  const checks = item.checks.slice();
  if (index === undefined) checks.push({ at, score, kind: "wish" });
  else checks[index] = { ...checks[index], score, kind: "wish" };
  return { ...item, checks };
}
export function reminders(item) {
  if (item.status === "bought" && !item.review && !isReturned(item))
    return [item.closed + day * 14];
  if (item.status !== "active") return [];
  const last = item.checks.at(-1).at;
  return schedule(item.days)
    .map((n) => item.start + n * day)
    .filter((t) => t > last);
}
export function progress(item, now) {
  const elapsed = Math.max(
    0,
    Math.min(item.days, Math.floor((now - item.start) / day)),
  );
  const left = item.days - elapsed;
  const due = reminders(item)[0] <= now;
  const ready = left === 0 && item.status === "active";
  return {
    elapsed,
    left,
    due,
    ready,
    action: due || ready,
    end: item.start + item.days * day,
  };
}
export function sample(now) {
  const make = (
    i,
    name,
    price,
    age,
    days,
    scores,
    reason,
    status = "active",
    end = 0,
    review = "",
  ) => {
    const start = now - age * day;
    return {
      id: "sample" + i,
      sample: true,
      name,
      price,
      days,
      start,
      created: start,
      status,
      reason,
      img: i < 4 ? "/item" + i + ".webp" : "",
      closed: status === "active" ? null : now - end * day,
      review,
      checks: scores.map((score, j) => ({
        kind: "wish",
        at: start + day * [0, ...schedule(days)][j],
        score,
      })),
    };
  };
  return [
    make(
      0,
      "에어팟 맥스 실버",
      769000,
      5,
      7,
      [5, 4],
      "출퇴근할 때 음악을 듣고 싶어요.",
    ),
    make(
      1,
      "뉴발란스 530",
      129000,
      3,
      3,
      [4, 5],
      "매일 편하게 신을 운동화가 필요해요.",
    ),
    make(
      2,
      "후지필름 X100VI",
      2099000,
      4,
      14,
      [5, 4],
      "여행 사진을 남기고 싶어요.",
    ),
    make(3, "레더 호보백", 159000, 2, 7, [4, 3], "색감이 마음에 들어요."),
    make(
      4,
      "미니 블루투스 스피커",
      59000,
      5,
      3,
      [4, 4, 5],
      "",
      "bought",
      2,
      "사길 잘했어요",
    ),
    make(5, "무선 키보드", 127000, 5, 5, [3, 2, 2, 1], "", "passed"),
    make(6, "코튼 니트", 62000, 3, 3, [4, 3, 2], "", "passed"),
  ];
}
export function statistics(items) {
  items = items.filter((i) => !i.sample);
  const bought = items.filter(isPurchased);
  const passed = items.filter((i) => i.status === "passed");
  return {
    bought,
    passed,
    active: items.filter((i) => i.status === "active").length,
    amount: passed.reduce((s, i) => s + i.price, 0),
  };
}
