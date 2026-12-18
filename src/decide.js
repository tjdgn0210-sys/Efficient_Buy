// 상품 페이지에서 모은 "근거"들을 비교해 상품명·가격·분류를 정한다. (서버와 폰 앱이 함께 쓰는 순수 함수)
export const waitingTitle =
  /잠시만\s*기다리|잠시\s*기다려|Just a moment|Access Denied|Forbidden|Attention Required|Please wait|Verifying|robot|captcha|접근\s*제한|로그인|페이지를\s*찾을/i;

export const num = (s) => {
  const v = String(s ?? "").replace(/[₩원,\s]/g, "");
  return /^\d{1,12}(\.0+)?$/.test(v) && +v ? String(+v) : "";
};

const siteWords =
  /(쿠팡!?|무신사|29CM|NAVER|네이버|11번가|G마켓|옥션|마켓컬리|컬리|올리브영|SSG|롯데ON|쇼핑|사이즈\s*&?\s*후기|후기|최저가|가격\s*비교|공식\s*몰|스토어|Store|온라인몰)/i;
// "상품명 - 사이즈 & 후기 | 무신사" 처럼 뒤에 붙는 쇼핑몰 문구를 지운다.
export function cleanName(text) {
  let s = String(text || "").replace(/\s+/g, " ").trim();
  for (let i = 0; i < 4; i++) {
    const m = s.match(/^(.*?)\s+[|\-–·]\s+([^|\-–·]{1,30})$/);
    if (m && m[1] && siteWords.test(m[2])) s = m[1].trim();
    else break;
  }
  return s.slice(0, 80);
}

// 페이지 내부 데이터에서 { 판매가, 최종가 } 쌍을 모은다. (추천 상품 것과 섞이지 않도록 판매가로 짝을 맞춰 쓴다)
// 주의: 폰 앱 안에서 문자열로 실행되므로 이 함수는 바깥 변수를 쓰면 안 된다.
export function embeddedPairs(root) {
  const out = [];
  if (!root || typeof root !== "object") return out;
  const queue = [root];
  for (let n = 0; queue.length && n < 60000 && out.length < 40; n++) {
    const o = queue.shift();
    if (
      typeof o.finalPrice === "number" &&
      o.finalPrice > 0 &&
      ("salePrice" in o || "normalPrice" in o)
    )
      out.push({ sale: o.salePrice ?? "", final: o.finalPrice });
    for (const v of Object.values(o))
      if (v && typeof v === "object") queue.push(v);
  }
  return out;
}

export function decidePrice(src) {
  const krw = !src.currency || src.currency === "KRW";
  const listed = krw ? num(src.listed) : "";
  const visible = krw ? (src.visible || []).map(num).filter(Boolean) : [];
  const generic = krw ? (src.generic || []).map(num).filter(Boolean) : [];
  let embedded = "";
  if (krw) {
    const pairs = src.embedded || [];
    const own = listed && pairs.find((p) => String(p.sale) === listed);
    embedded = own ? num(own.final) : !listed && pairs[0] ? num(pairs[0].final) : "";
  }
  const order = [
    ["visible", visible[0]],
    ["embedded", embedded],
    ["listed", listed],
    ["generic", generic[0]],
  ];
  const [from, price] = order.find(([, v]) => v) || ["", ""];
  if (!price) return { price: "", sure: false, choices: [] };
  const others = [...new Set([visible[0], embedded, listed].filter(Boolean))].filter(
    (v) => v !== price,
  );
  // 확신: 화면/내부 최종가/상품정보 중 하나이고, 다른 후보가 모두 더 비싸며(할인·쿠폰으로 설명됨) 너무 싸지도 않을 때
  // 화면에 가장 크게 보이는 가격이 고른 값과 다르면 확신하지 않는다(쿠폰·첫구매가 등)
  const shown = generic[0];
  const sure =
    from !== "generic" &&
    (from === "visible" || !shown || shown === price) &&
    others.every((v) => +v >= +price && +price >= +v * 0.2);
  const choices = sure
    ? []
    : [...new Set([price, ...others, ...generic.slice(0, 1)])].slice(0, 4);
  return { price, sure, choices: choices.length > 1 ? choices : [] };
}

export function decide(src) {
  const ld = cleanName(src.ldName);
  const names = [
    ld,
    cleanName(src.nameStrict),
    cleanName(src.ogTitle),
    cleanName(src.title),
    cleanName(src.h1),
  ].filter(Boolean);
  const blocked =
    !ld && [src.title, src.ogTitle].some((t) => waitingTitle.test(t || ""));
  const name = blocked ? "" : names.find((n) => !waitingTitle.test(n)) || "";
  const { price, sure, choices } = name
    ? decidePrice(src)
    : { price: "", sure: false, choices: [] };
  return {
    name,
    price,
    sure,
    choices,
    image: name ? src.image || "" : "",
    trail: (src.trail || []).map((t) => String(t).trim()).filter(Boolean),
  };
}
