import test from "node:test";
import assert from "node:assert/strict";
import { suggest, monthlyReport } from "./src/assist.js";
const product = {
  id: "a",
  status: "bought",
  name: "무선 헤드폰",
  category: "디지털·가전",
  price: 50000,
  link: "https://example.org/p/2",
};
test("명확한 상품만 분류하고 반품은 중복 안내에서 제외", () => {
  assert.equal(suggest({ name: "운동화" }, []).category, "패션·잡화");
  assert.equal(suggest({ name: "모델 123" }, []).category, "미분류");
  assert.equal(suggest({ name: "무선헤드폰" }, [product]).duplicate, product);
  assert.equal(
    suggest({ name: "다른 이름", link: product.link + "?utm_source=app" }, [
      product,
    ]).duplicate,
    product,
  );
  assert.equal(
    suggest({ name: "무선헤드폰" }, [
      { ...product, returnInfo: { amount: 50000 } },
    ]).duplicate,
    undefined,
  );
});
test("연도 경계에서도 환불 제외한 월 지출 비교", () => {
  const records = [
    { ...product, closed: +new Date(2026, 11, 30) },
    {
      ...product,
      closed: +new Date(2027, 0, 1),
      returnInfo: { amount: 40000 },
    },
  ];
  assert.deepEqual(monthlyReport(records, +new Date(2027, 0, 3)), {
    last: 50000,
    current: 10000,
    compare: true,
  });
});
import {savedProduct} from "./src/assist.js";
import {parseShare} from "./src/insights.js";
test("구매 옵션을 구별하고 광고 매개변수는 무시",()=>{
const link="https://www.coupang.com/vp/products/123?itemId=456&vendorItemId=789";
const row={link,name:"무선 헤드폰"};
assert.equal(savedProduct(link+"&searchId=ad",[row]),row);
assert.equal(savedProduct(link.replace("456","657"),[row]),undefined);
assert.equal(savedProduct(link,[{...row,sample:true}]),undefined);
});
test("공유 문구와 링크 분류",()=>{
const link="https://store.nintendo.co.kr/70010000116665";
assert.equal(suggest({link,name:"어드벤처"},[]).category,"취미·여가");
assert.deepEqual(parseShare("쿠팡을 추천합니다!\n무선 헤드폰\n64,800원\nhttps://example.com/item"),{name:"무선 헤드폰",price:"64800",link:"https://example.com/item"});
});
