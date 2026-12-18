const money = /(?:[₩￦]\s*\d[\d,]*|\d[\d,]*\s*원|\b\d{1,3}(?:,\d{3})+\b)/g;
const extra =
  /(?:배송비?|적립금?|포인트|할부|쿠폰할인액|할인액|최대혜택|캐시|개당|당가격|[0-9]+(?:개|g|kg|ml|매|장|팩)당|정가|정상가|소비자가|기존가|원가|월납부|월렌탈|월)$/i;
const sale =
  /(최종판매가|최종결제가|최종가|즉시할인가|할인가|판매가격|판매가|상품가격|상품가|구매가|세일가|가격|특가|쿠폰가|회원가|와우가)$/;
function normalize(line) {
  return line
    .normalize("NFKC")
    .replace(/(\d)\s*[,，.]\s*(?=\d{3}(?!\d))/g, "$1,")
    .replace(/(\d)\s+(?=\d{3}\s*원)/g, "$1,")
    .trim();
}
export function readAmounts(text) {
  const amounts = new Map();
  let previous = "";
  for (const raw of text.split(/\n/)) {
    const line = normalize(raw);
    if (!line) continue;
    const compact = line.replace(/[\s:：|]/g, "");
    const found = [...line.matchAll(money)];
    if (!found.length && sale.test(previous) && /^\d{3,12}$/.test(compact))
      found.push({ 0: compact, index: 0 });
    if (
      !found.length &&
      /(?:판매가|할인가|가격)\s*[:：]?\s*\d{3,12}$/.test(line)
    )
      found.push(/\d+$/.exec(line));
    let last = 0;
    for (const m of found) {
      const digits = m[0].replace(/\D/g, "");
      const prefix =
        line.slice(last, m.index).replace(/[\s:：|]/g, "") || previous;
      last = m.index + m[0].length;
      const suffix = line.slice(last).replace(/\s/g, "");
      if (
        !Number(digits) ||
        digits.length > 12 ||
        extra.test(prefix) ||
        /^(?:적립|할인(?!가)|캐시|포인트|쿠폰|\/|씩|이상|부터|까지|배송비|할부|[gG]|kg|ml|개)/.test(
          suffix,
        )
      )
        continue;
      const label = prefix.match(sale)?.[0];
      const rank = label
        ? /쿠폰|회원|와우/.test(label)
          ? 2
          : /최종|할인가|세일가|특가/.test(label)
            ? 6
            : 5
        : /%$/.test(prefix)
          ? 4
          : /[원₩]/.test(m[0])
            ? 3
            : 1;
      amounts.set(digits, Math.max(rank, amounts.get(digits) || 0));
    }
    previous = found.length ? "" : compact;
  }
  const sorted = [...amounts].sort((a, b) => b[1] - a[1]);
  return {
    price:
      sorted.length && sorted[0][1] !== sorted[1]?.[1]
        ? sorted[0][0]
        : undefined,
    choices: sorted.map(([value]) => value),
  };
}
export function readName(text) {
  const options = text
    .split(/\n/)
    .map(normalize)
    .map((line) =>
      line
        .replace(/^(?:상품명|제품명|링크|URL)\s*[:：]\s*/i, "")
        .replace(
          /(?:정가|판매가|할인가|가격|쿠폰가|배송비|적립금)\s*[:：]?\s*(?=\d|₩).*/,
          "",
        )
        .replace(money, "")
        .replace(/\d+\s*%/g, "")
        .replace(/[\s|·:-]+$/, "")
        .trim(),
    )
    .filter(
      (l) =>
        /[가-힣a-z]/i.test(l) &&
        !/(배송비|적립|리뷰|로그인|쿠팡을 추천|쿠폰받기|장바구니|구매하기|상세정보|판매자|http|오전|오후|[★☆]|^쿠팡$|^상품명$|^가격$|^할인$|무료배송|카테고리|^공유$|^결제|^선택|^정가|^판매가|^할인가)/i.test(
          l,
        ),
    );
  return options[0]?.slice(0, 80);
}
