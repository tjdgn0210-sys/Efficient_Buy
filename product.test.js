import test from "node:test";
import assert from "node:assert/strict";
import { extract } from "./product.js";
import { decide, cleanName } from "./src/decide.js";
import { suggest } from "./src/assist.js";

const next = {
  props: { pageProps: {
    recommend: [{ goodsPrice: { salePrice: 30000, normalPrice: 50000, finalPrice: 12000 } }],
    meta: { data: { goodsPrice: { salePrice: 104990, normalPrice: 149000, couponPrice: 74550, finalPrice: 74550 } } },
  } },
};
const page = (data) =>
  `<html><head><meta charset="utf-8"><title>푸마 아반티 LS - 사이즈 &amp; 후기 | 무신사</title>
<meta property="product:price:amount" content="104990"><meta property="product:price:currency" content="KRW">
<script type="application/ld+json">{"@graph":[{"@type":"BreadcrumbList","itemListElement":[{"position":1,"name":"무신사"},{"position":2,"name":"신발"},{"position":3,"name":"스니커즈"}]},{"@type":"Product","name":"푸마 아반티 LS - 비터 초콜릿 : 그라놀라 / 409960-04","offers":{"price":104990,"priceCurrency":"KRW"}}]}</script>
${data ? `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify(data)}</script>` : ""}</head></html>`;

test("쿠폰 적용 최종가가 따로 있으면 그 가격을 쓰고, 추천 상품 가격과 섞지 않는다", () => {
  const r = extract(page(next));
  assert.equal(r.price, "74550");
  assert.equal(r.sure, true);
});
test("최종가 정보가 없으면 상품 정보 태그의 가격을 쓴다", () => {
  assert.equal(extract(page(null)).price, "104990");
});
test("쇼핑몰 분류 경로가 상품명(초콜릿)보다 먼저 쓰인다", () => {
  const r = extract(page(next));
  assert.deepEqual(r.trail, ["무신사", "신발", "스니커즈"]);
  assert.equal(suggest({ name: r.name, link: "", trail: r.trail }, []).category, "패션·잡화");
});
test("상품명 뒤의 쇼핑몰 문구는 지운다", () => {
  assert.equal(cleanName("푸마 아반티 LS - 사이즈 & 후기 | 무신사 | 무신사"), "푸마 아반티 LS");
  assert.equal(cleanName("비타민C 1000 - 쿠팡!"), "비타민C 1000");
  assert.equal(cleanName("푸마 아반티 LS - 비터 초콜릿 : 그라놀라 / 409960-04"), "푸마 아반티 LS - 비터 초콜릿 : 그라놀라 / 409960-04");
});
test("근거가 서로 어긋나면 확실하지 않다고 표시하고 후보를 준다", () => {
  const r = decide({ ldName: "상품", listed: "50000", visible: ["80000"], title: "상품" });
  assert.equal(r.sure, false);
  assert.deepEqual(r.choices, ["80000", "50000"]);
});
test("눈에 띄는 가격만 있는 경우도 확실하지 않다고 표시한다", () => {
  const r = decide({ ldName: "상품", generic: ["12900", "9900"], title: "상품" });
  assert.equal(r.price, "12900");
  assert.equal(r.sure, false);
});
test("확인 화면 제목은 상품명으로 쓰지 않는다", () => {
  assert.equal(decide({ title: "잠시만 기다리십시오...", listed: "1000" }).name, "");
});
