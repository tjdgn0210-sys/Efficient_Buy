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
  [
    "생활용품",
    /주방세제|세탁세제|키친타월|화장지|섬유탈취제|샤워필터|쓰레기봉투|청소용품|세탁용품|주방용품|생활용품|행주|기저귀|위생용품|정리함|욕실용품/,
  ],
  [
    "식품",
    /식품|식료품|먹거리|탄산수|탄산음료|주스|제로콜라|사이다|두유|우유|유산균|영양제|오메가3|요거트|그래놀라|단백질|견과류|아몬드|초코|오뚜기|농심|밀키트|만두|햇반|김치|고추장|삼겹살|소고기|계란|달걀|참치|과일|쿠키|젤리|떡볶이|coffee|chocolate/,
  ],
  [
    "뷰티",
    /화장품|뷰티|메이크업|스킨케어|썬크림|크림밤|핸드워시|헤어케어|헤어오일|트리트먼트|립글로스|클렌저|비비크림|수분앰플|마스크팩|선스틱|쿠션팩트/,
  ],
  [
    "디지털·가전",
    /전자제품|디지털가전|가전제품|음향기기|블루투스|무선헤드|헤드푠|airpods|headphones?|earbuds?|스마트폰|휴대폰|폰케이스|케이블|usb허브|공기청정기|제습기|가습기|선풍기|건조기|세탁기|에어컨|커피머신|밥솥|갤럭시버즈/,
  ],
  [
    "패션·잡화",
    /패션잡화|패션의류|의류|신발|스포츠웨어|레깅스|반팔|긴팔|후드집업|스웨터|슬랙스|바람막이|에코백|토트백|숄더백|볼캡|선글라스|벨트|부츠|로퍼|스니커즈|sneakers/,
  ],
  [
    "가구·인테리어",
    /가구|인테리어|침구|침대|이불|베개|테이블|소파|스탠드조명|행거|서랍장/,
  ],
  [
    "도서·문구",
    /국내도서|외국도서|도서문구|문구용품|공책|포스트잇|색연필|형광펜|학습서/,
  ],
  [
    "취미·여가",
    /닌텐도|nintendo|플레이스테이션|playstation|스팀게임|보드게임|레고|피규어|퍼즐|게임팩|포켓몬스터|친구모아아일랜드|젤다의전설|슈퍼마리오|동물의숲|요가복|축구공|골프채/,
  ],
  [
    "디지털·가전",
    /갤럭시|스마트폰|태블릿|노트북|컴퓨터|에어프라이어|드라이기|충전기|보조배터리|스마트워치|무선마우스|로봇청소기|전자레인지|ipad|galaxy|laptop/,
  ],
  [
    "뷰티",
    /선쿠션|파운데이션|클렌징|아이섀도|마스카라|립밤|바디워시|핸드크림|스킨케어/,
  ],
  [
    "패션·잡화",
    /후드티|맨투맨|블라우스|셔츠|양말|데님|바지|스커트|카디건|가디건|재킷|점퍼|패딩|모자|백팩|크로스백|샌들|구두|목걸이|귀걸이/,
  ],
  [
    "식품",
    /라면|스낵|뿌셔|프로틴|비타민|초콜릿|과일|사과즙|고구마|닭가슴살|커피캡슐|즉석밥|냉동식품/,
  ],
  ["도서·문구", /에세이|소설|만년필|스티커북|교재|문구세트|필기구/],
  ["가구·인테리어", /스툴|수납장|책장|선반|매트리스|협탁|벽시계|러그|쿠션커버/],
  ["생활용품", /물티슈|섬유유연제|칫솔|치약|샤워기|밀폐용기|냄비|식기세트/],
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
// 쇼핑몰의 분류 경로("신발 > 스니커즈")는 상품명보다 믿을 만하다. 위쪽 단계부터 차례로 본다.
const trailRules = [
  [
    "패션·잡화",
    /패션|의류|신발|가방|잡화|주얼리|액세서리|아우터|상의|하의|원피스|언더웨어|모자|양말|스니커즈|운동화|시계/,
  ],
  ["뷰티", /뷰티|화장품|스킨케어|메이크업|향수|헤어|바디|클렌징|미용/],
  ["디지털·가전", /디지털|가전|컴퓨터|노트북|휴대폰|스마트폰|태블릿|카메라|음향|주변기기|PC/i],
  ["가구·인테리어", /가구|인테리어|침구|조명|홈데코|수납|커튼|패브릭|리빙/],
  ["식품", /식품|신선|가공|건강식품|음료|간식|과자|커피|생수|농산|수산|축산|먹거리|와인|주류/],
  ["도서·문구", /도서|문구|사무|음반|학습|교재|만화/],
  ["취미·여가", /스포츠|레저|캠핑|골프|게임|취미|완구|장난감|악기|자동차용품|아웃도어|낚시|자전거/],
  ["생활용품", /생활|주방|세제|욕실|청소|반려|유아|출산|건강|의료용품|공구|문구/],
];
export function categoryFromTrail(trail) {
  for (const part of trail || [])
    for (const [category, re] of trailRules)
      if (re.test(String(part))) return category;
  return undefined;
}
const norm = (s) => s.toLowerCase().replace(/\s+/g, "");
export function productKey(link) {
  try {
    const u = new URL(link);
    for (const k of [...u.searchParams.keys()])
      if (/^utm_|^(fbclid|gclid)$/i.test(k)) u.searchParams.delete(k);
    if (
      /(^|\.)coupang\.com$/.test(u.hostname) &&
      /^\/vp\/products\/\d+$/.test(u.pathname)
    ) {
      for (const param of [...u.searchParams.keys()])
        if (!["itemId", "vendorItemId"].includes(param))
          u.searchParams.delete(param);
    }
    u.hash = "";
    u.searchParams.sort();
    return u.pathname === "/" && !u.search ? "" : u.href;
  } catch {
    return "";
  }
}
export function savedProduct(link, items) {
  const target = productKey(link);
  return target
    ? items.find(
        (i) => !i.sample && !i.deletedAt && productKey(i.link) === target,
      )
    : undefined;
}
export function suggest(fields, items) {
  const name = norm(fields.name),
    link = productKey(fields.link);
  const matches = items.filter(
    (i) =>
      !i.sample &&
      i.id !== fields.id &&
      ((link && productKey(i.link) === link) ||
        (name.length >= 2 && norm(i.name) === name)),
  );
  const prior = matches.find((i) => categoryOf(i) !== uncategorized);
  let host = "";
  try {
    host = new URL(fields.link).hostname;
  } catch {}
  const storeCategory =
    /(^|\.)(nintendo\.co\.kr|playstation\.com|steampowered\.com)$/.test(host)
      ? "취미·여가"
      : /(^|\.)(yes24\.com|kyobobook\.co\.kr|aladin\.co\.kr)$/.test(host)
        ? "도서·문구"
        : uncategorized;
  const category = prior
    ? prior.category
    : (categoryFromTrail(fields.trail) ??
      rules.find(([, re]) => re.test(name))?.[0] ??
      storeCategory);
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
