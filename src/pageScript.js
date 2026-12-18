import { embeddedPairs } from "./decide.js";

// 상품 페이지 안에서 실행되는 "근거 수집" 함수. 바깥 변수를 쓰지 말고, 필요한 도구는 인자로 받는다.
// 가격·상품명을 정하는 일은 하지 않는다(decide.js가 한다).
export function pageExtract(embeddedPairs) {
  const meta = {};
  for (const m of document.querySelectorAll("meta")) {
    const k = (
      m.getAttribute("property") ||
      m.getAttribute("name") ||
      m.getAttribute("itemprop") ||
      ""
    ).toLowerCase();
    const c = m.getAttribute("content");
    if (k && c && !meta[k]) meta[k] = c;
  }
  const nodes = [];
  const stack = [];
  for (const s of document.querySelectorAll('script[type="application/ld+json"]'))
    try {
      stack.push(JSON.parse(s.textContent));
    } catch {}
  while (stack.length && nodes.length < 5000) {
    const v = stack.pop();
    if (!v || typeof v !== "object") continue;
    nodes.push(v);
    for (const child of Object.values(v))
      if (child && typeof child === "object") stack.push(child);
  }
  const has = (v, type) => [v["@type"]].flat().includes(type);
  const product = nodes.find((v) => has(v, "Product")) || {};
  const crumbs = nodes.find((v) => has(v, "BreadcrumbList"));
  const offer = [product.offers].flat()[0] || {};
  const strictSel =
    ".total-price strong,.prod-sale-price strong,[class*=final-price] strong,[class*=sale-price] strong,[class*=CurrentPrice],[class*=CurrentPrice] span,[class*=CurrentPrice] strong";
  const shown = (e) => e.getClientRects().length > 0;
  // 가격 모양: "12,900", "12,900원", "₩12,900", "12900원" (사이즈 같은 맨숫자 "220"은 가격이 아니다)
  const priceText = (t) => {
    const m =
      t.match(/^(?:₩\s*)?([0-9]{1,3}(?:,[0-9]{3})+)(?:\.0+)?\s*원?$/) ||
      t.match(/^(?:₩\s*)?([0-9]{3,})(?:\.0+)?\s*원$/) ||
      t.match(/^₩\s*([0-9]{3,})(?:\.0+)?$/);
    return m ? m[1] : "";
  };
  const visible = [];
  for (const e of document.querySelectorAll(strictSel)) {
    if (!shown(e)) continue;
    const v = priceText(e.innerText.trim());
    if (v && !visible.includes(v)) visible.push(v);
    if (visible.length >= 3) break;
  }
  // 눈에 띄는 가격 글자(맨 위쪽, 취소선 제외, 글자가 큰 순서)
  const generic = [];
  const seen = [];
  let scanned = 0;
  for (const e of document.querySelectorAll("span,strong,em,b,p,div")) {
    if (++scanned > 6000) break;
    if (!shown(e)) continue;
    const t = (e.innerText || "").trim();
    if (!t || t.length > 14) continue;
    const v = priceText(t);
    if (!v) continue;
    // 가장 안쪽 글자만 쓴다(바깥 껍데기가 같은 가격을 또 세지 않게)
    if (Array.from(e.children).some((c) => priceText((c.innerText || "").trim()))) continue;
    const r = e.getBoundingClientRect();
    if (r.top + window.scrollY > 1500) continue;
    const cs = getComputedStyle(e);
    if (cs.textDecorationLine.includes("line-through") || e.closest("del,s,strike")) continue;
    seen.push([parseFloat(cs.fontSize) || 0, v]);
  }
  seen.sort((a, b) => b[0] - a[0]);
  for (const [, v] of seen) if (!generic.includes(v)) generic.push(v);
  let embedded = [];
  try {
    embedded = embeddedPairs(
      JSON.parse(document.getElementById("__NEXT_DATA__")?.textContent || "null"),
    );
  } catch {}
  let trail = [];
  if (crumbs)
    trail = [crumbs.itemListElement]
      .flat()
      .filter(Boolean)
      .sort((a, b) => (a.position || 0) - (b.position || 0))
      .map((i) => i.name || i.item?.name || "");
  if (!trail.length)
    trail = Array.from(
      document.querySelectorAll(
        'nav[aria-label*="readcrumb" i] a,nav[aria-label*="경로"] a,[class*="readcrumb"] a,[class*="Breadcrumb"] a,[class*="category-path"] a',
      ),
    )
      .map((a) => a.innerText.trim())
      .filter(Boolean)
      .slice(0, 6);
  const candidate = [product.image].flat()[0];
  const image =
    (typeof candidate === "string" ? candidate : candidate?.url || candidate?.contentUrl) ||
    meta["og:image:secure_url"] ||
    meta["og:image"] ||
    meta["og:image:url"] ||
    meta["twitter:image"] ||
    document.querySelector('.prod-image__detail,#repImage,[class*="ProductImage"] img')?.currentSrc ||
    "";
  let absolute = "";
  try {
    absolute = image ? new URL(image, location.href).href : "";
  } catch {}
  const text = (sel) => {
    const e = Array.from(document.querySelectorAll(sel)).find((x) => shown(x) && x.innerText.trim());
    return e ? e.innerText.trim() : "";
  };
  const src = {
    currency: String(offer.priceCurrency || meta["product:price:currency"] || meta.pricecurrency || ""),
    listed: String(
      offer.price ?? offer.lowPrice ?? meta["product:price:amount"] ?? meta["og:price:amount"] ?? meta.price ?? "",
    ),
    ldName: String(product.name || ""),
    nameStrict: text('.prod-buy-header__title,[class*="ProductTitle"] h1,h2[class*="prod-title"]'),
    ogTitle: String(meta["og:title"] || meta["twitter:title"] || ""),
    title: document.title || "",
    h1: text("h1"),
    image: absolute,
    visible,
    generic: generic.slice(0, 3),
    embedded: embedded.slice(0, 40),
    trail,
    url: location.href,
  };
  // 폰 앱이 "다 읽혔는지" 가볍게 판단하는 용도의 대략값
  src.name = src.ldName || src.nameStrict || src.ogTitle || src.title;
  src.price = visible[0] || (embedded[0] ? String(embedded[0].final) : "") || src.listed;
  return src;
}
export const readerScript = "(" + pageExtract.toString() + ")(" + embeddedPairs.toString() + ")";
