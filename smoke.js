import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { loadFixture } from "./browser-fixtures.js";
import { day, sample } from "./src/model.js";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(3500);
  const button = (name) => p.getByRole("button", { name, exact: true }).click();
  const inside = (name) =>
    p.locator("dialog").getByRole("button", { name, exact: true }).click();

  const see = async (text) =>
    p.getByText(text, { exact: true }).first().waitFor();
  const now = new Date(2026, 11, 18, 21, 30).getTime();
  await p.clock.setFixedTime(new Date(now));
  await p.goto("http://127.0.0.1:5173/");
  await see("첫 상품 담기");
  await p.locator(".intro summary").click(); await button("예시로 체험하기");
  await p.locator("dialog .fish-active").waitFor();
  await button("조금 끌려요");
  await button("마음 변화 보기");
  await button("닫기");
  await p.reload();
  await see("첫 상품 담기");
  assert.equal(await p.locator(".row").count(), 0);
  await button("기록");
  await see("0원");
  await button("상품 담기");
  await p.locator("[name=name]").fill("테스트 상품");
  await p.locator("[inputmode=numeric]").fill("119000");
  const category = p.locator("select[name=category]");
  await category.selectOption("디지털·가전");
  await button("정말 갖고 싶어요");
  await p.locator("summary").filter({hasText:"갖고 싶은 이유"}).click();
  await p.locator("[name=link]").fill("https://example.org/");
  await p.locator("input[type=file]").setInputFiles("public/item0.webp");
  await p.locator(".upload img").waitFor();
  await button("1일");
  await button("닫기");
  await button("계속 작성하기");
  await p.goBack();
  await button("임시 저장 후 닫기");
  await p.locator("dialog").waitFor({ state: "hidden" });
  await p.waitForFunction(()=>!history.state?.samalDialog);
  await p.reload();
  await button("상품 담기");
  await see("임시 저장한 내용을 불러왔어요.");
  assert.equal(await category.inputValue(), "디지털·가전");
  assert.equal(
    await p.locator("[name=link]").inputValue(),
    "https://example.org/",
  );
  await p.locator(".upload img").waitFor();
  assert.equal(
    await p.locator(".periods [aria-pressed=true]").innerText(),
    "1일",
  );
  await button("고민함에 담기");
  await button("나중에 할게요");
  await see("테스트 상품");
  await p.reload();
  await see("테스트 상품");
  await button("테스트 상품 메뉴");
  await button("수정하기");
  assert.equal(await category.inputValue(), "디지털·가전");
  await category.selectOption("생활용품");
  await p.locator("[name=name]").fill("수정 상품");
  await button("저장하기");
  await see("수정 상품");
  await button("상품 담기");
  assert.equal(await category.inputValue(), "미분류");
  await category.selectOption("패션·잡화");
  await p.locator("[name=name]").fill("운동화");
  await p.locator("[inputmode=numeric]").fill("55000");
  await button("당장 사고 싶어요");
  await button("1일");
  await button("고민함에 담기");
  await p.locator("dialog").waitFor({state:"hidden"}); await see("운동화");
  await p.clock.setFixedTime(new Date(now + 17.5 * 3600000));
  await p.reload();
  await button("운동화 상세 보기");
  await see("결정까지 6시간 30분");
  await see("다음 확인 · 오늘 오후 9:30");
  await button("닫기");
  await p.clock.setFixedTime(new Date(now + 86401000));
  await p.reload();
  await button("알림 2개");
  assert.deepEqual(await p.locator(".notice b").allTextContents(), [
    "운동화",
    "수정 상품",
  ]);
  await p.locator(".notice").first().click();
  await p.locator("dialog .mini", { hasText: "운동화" }).waitFor();
  await button("닫기");
  await button("마음 확인하기");
  await button("갖고 싶어요");
  await button("12월 19일 마음 수정");
  await button("정말 갖고 싶어요");
  await button("수정 완료");
  await p.locator(".decisionPair").waitFor();
  assert.equal(
    await p.locator(".history small").last().innerText(),
    "정말 갖고 싶어요",
  );
  await button("구매했어요");
  await button("구매 기록하기");
  await p.locator(".reaction .fish-bought").waitFor();
  await button("애니메이션 닫기");
  await button("기록");
  assert.equal(await p.locator(".categoryRow").count(), 0);
  await button("소비 분석");
  assert.match(await p.locator(".categoryRow").innerText(), /패션·잡화/);
  await button("소비 내역");
  await button("운동화 상세 보기");
  await button("캐릭터 애니메이션 다시 보기");
  await p.locator(".fish-replay .fish-bought").waitFor();
  await button("만족도 남기기");
  await button("매일 잘 쓰고 있어요");
  await button("홈");
  await button("마음 확인하기");
  await button("조금 끌려요");
  await button("조금 더 고민하기");
  await button("연장하기");
  await see("3일");
  await button("수정 상품 상세 보기");
  await button("안 살래요");
  await button("내려놓기");
  await p.locator(".reaction .fish-passed").waitFor();
  await button("기록");
  await see("119,000원");
  await button("소비 분석");
  await p.getByLabel("카테고리 통계 기준").selectOption("passed");
  assert.match(await p.locator(".categoryRow").innerText(), /생활용품/);
  await button("소비 내역");
  await button("수정 상품 메뉴");
  await button("삭제하기");
  await inside("삭제하기");
  await button("운동화 메뉴");
  await button("삭제하기");
  await inside("삭제하기");
  await see("결정을 마친 상품이 여기에 모여요.");
  const previous = sample(now + day).map((item) => ({
    ...item,
    checks: item.checks.map(({ score, at }) => ({ score, at })),
  }));
  const personal = {
    ...previous[0],
    id: "legacy",
    sample: false,
    name: "내 이어폰",
  };
  await loadFixture(p, [...previous, personal]);
  assert.equal(await p.locator(".row").count(), 1);
  await button("기록"); assert.deepEqual(await p.locator(".numbers dd").allTextContents(), [
    "0개",
    "0원",
    "0개",
    "0원",
  ]);
  await button("홈"); await button("알림 1개");
  await p.locator(".notice", { hasText: "내 이어폰" }).click();
  await button("갖고 싶지 않아요");
  await see("상품 상세");
  assert.deepEqual(await p.locator(".history small").allTextContents(), [
    "당장 사고 싶어요",
    "갖고 싶지 않아요",
  ]);
  await p.locator(".oldFrequency summary").click();
  assert.match(await p.locator(".oldFrequency").innerText(), /자주 생각났어요/);
  await button("닫기");
  await p.reload();
  await button("설정");
  await see("이전에 사용한 예시 7개");
  await button("예시 상품 및 기록 삭제");
  await inside("예시 지우기");
  await see("예시를 지웠어요.");
  await p.reload();
  await button("내 이어폰 상세 보기");
  assert.equal(await p.locator(".history small").count(), 2);
  await button("닫기");
  await button("설정");
  assert.equal(await p.locator(".settings details:not(.panel)").count(), 0);
  await button("상품 담기");
  await button("닫기");
  await p.locator("dialog").waitFor({ state: "hidden" });
  await button("상품 담기");
  await p.locator("[name=name]").fill("새 초안");
  await p.locator("summary").filter({hasText:"갖고 싶은 이유"}).click();
  await p.locator("[name=reason]").fill("휴대용");
  await p.reload();
  await button("상품 담기");
  await see("임시 저장한 내용을 불러왔어요.");
  assert.equal(await p.locator("[name=reason]").inputValue(), "휴대용");
  await p.keyboard.press("Escape");
  await button("작성 내용 버리기");
  await p.locator("dialog").waitFor({ state: "hidden" });
  await button("상품 담기");
  assert.equal(await p.locator("[name=name]").inputValue(), "");
  await button("닫기");
  await button("내 이어폰 메뉴");
  await button("수정하기");
  await p.locator("[inputmode=numeric]").fill("119000");
  await p.locator("[name=reason]").fill("이어서 작성할 메모");
  await button("닫기");
  await button("임시 저장 후 닫기");
  await p.locator("dialog").waitFor({ state: "hidden" });
  await button("내 이어폰 메뉴");
  await button("이미 구매했어요");
  await p.locator("[inputmode=numeric]").fill("650000");
  await p.locator("input[type=date]").fill("2026-12-18");
  await button("구매 기록하기");
  await button("애니메이션 닫기");
  await button("기록");
  await button("내 이어폰 메뉴");
  await button("상품 정보 수정");
  assert.equal(await p.locator(".paidSummary b").innerText(), "650,000원");
  assert.equal(await p.locator("[inputmode=numeric]").count(), 0);
  assert.equal(
    await p.locator("[name=reason]").inputValue(),
    "이어서 작성할 메모",
  );
  await button("저장하기");
  await see("수정했어요.");
  await button("소비 분석");
  await p.locator(".categoryRow.unknown").click();
  await category.selectOption("디지털·가전");
  await p.goBack();
  await button("계속 수정하기");
  assert.equal(await category.inputValue(), "디지털·가전");
  await button("카테고리 저장하기");
  await see("카테고리를 수정했어요.");
  await p.reload();
  await button("기록");
  await button("이번 달");
  await button("소비 분석");
  assert.match(await p.locator(".categoryRow").innerText(), /디지털·가전/);
  await button("소비 내역");
  await button("내 이어폰 상세 보기");
  await button("만족도 남기기");
  await button("사길 잘했어요");
  await see("만족도를 기록했어요.");
  await button("내 이어폰 메뉴");
  await button("반품·환불 기록");
  await button("반품·환불 저장하기");
  await see("환불 대기");
  const spent = p.locator(".spent .amount");
  assert.equal(await spent.innerText(), "650,000원");
  await button("반품");
  await button("내 이어폰 상세 보기");
  await button("반품·환불 수정하기");
  await button("환불받았어요");
  const refund = p.locator("[inputmode=numeric]");
  await refund.fill("660000");
  assert.ok(
    await p.getByRole("button", { name: "반품·환불 저장하기" }).isDisabled(),
  );
  await refund.fill("640000");
  await button("반품·환불 저장하기");
  await see("일부 환불");
  assert.equal(await spent.innerText(), "10,000원");
  await button("내 이어폰 상세 보기");
  await button("구매 기록 수정");
  const purchaseDate = p.locator("input[type=date]");
  await purchaseDate.fill("2026-12-17");
  const paid = p.getByLabel("결제 금액 (원)", { exact: true });
  await paid.fill("630000");
  assert.ok(
    await p.getByRole("button", { name: "구매 기록 저장하기" }).isDisabled(),
  );
  await paid.fill("650000");
  await button("구매 기록 저장하기");
  await see("구매 기록을 수정했어요.");
  await p.reload();
  await button("기록");
  await see("일부 환불");
  assert.equal(
    await p.locator(".recordDate time").getAttribute("datetime"),
    "2026-12-17",
  );
  assert.equal(await spent.innerText(), "10,000원");
  await button("소비 분석");
  await p.getByLabel("카테고리 통계 기준").selectOption("amount");
  assert.match(await p.locator(".categoryRow").innerText(), /10,000원/);
  await button("소비 내역");
  await button("내 이어폰 메뉴");
  await button("반품·환불 기록");
  await refund.fill("650000");
  await button("반품·환불 저장하기");
  await see("전액 환불");
  assert.equal(await spent.innerText(), "0원");
  await button("내 이어폰 메뉴");
  await button("구매 기록 수정");
  await button("반품 안 함");
  await button("구매 기록 저장하기");
  await see("사길 잘했어요");
  assert.equal(await spent.innerText(), "650,000원");
  await button("내 이어폰 메뉴");
  await button("결정 되돌리기");
  await button("고민함으로 되돌리기");
  await see("고민함으로 옮겼어요.");
  await p.reload();
  await button("내 이어폰 상세 보기");
  assert.equal(await p.locator(".history small").count(), 2);
  assert.equal(await p.locator(".mini strong").innerText(), "769,000원");
  await p.goBack();
  await p.locator("dialog").waitFor({ state: "hidden" });
  await button("내 이어폰 상세 보기");
  await button("안 살래요");
  await button("내려놓기");
  await button("애니메이션 닫기");
  await button("기록");
  await button("내 이어폰 메뉴");
  await button("결정 되돌리기");
  await button("고민함으로 되돌리기");
  await see("고민함으로 옮겼어요.");
  await button("고민함");
  await see("내 이어폰");
  const repeats = [1, 2, 2].map((days, index) => ({
    ...personal,
    id: "repeat" + index,
    name: "원두",
    price: 18900,
    status: "bought",
    closed: now - days * day,
    category: "식품",
  }));
  await loadFixture(p, repeats);
  await button("기록");
  assert.deepEqual(
    await p
      .locator(".recordDate time")
      .evaluateAll((times) => times.map((t) => t.dateTime)),
    ["2026-12-17", "2026-12-16"],
  );
  assert.equal(await p.locator(".recordDay").last().locator(".row").count(), 2);
  await button("소비 분석");
  await p.locator(".categoryRow").click();
  assert.equal(await p.locator(".categoryItem time").count(), 3);
  console.log(
    "Draft recovery, category edits, early purchase, pending/partial/full refund and undo OK",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Demo isolation, purchase, review, upload, persistence, edit, check-in, timing, extend, pass, delete OK",
  );
} finally {
  await browser.close();
}

await browserCheck();
async function browserCheck() {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const context = await b.newContext({ permissions: ["notifications"] });
    const p = await context.newPage();
    await p.goto("http://127.0.0.1:5173/");
    await p.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    const worker = context.serviceWorkers()[0];
    const body = await worker.evaluate(async () => {
      const result = new Promise((resolve) => {
        self.registration.showNotification = async (title, opts) =>
          resolve([title, opts.body]);
      });
      self.dispatchEvent(
        new PushEvent("push", {
          data: JSON.stringify({ title: "사말아?", body: "test reminder" }),
        }),
      );
      return result;
    });
    assert.deepEqual(body, ["사말아?", "test reminder"]);
    console.log("Simulated service worker push OK");
  } finally {
    await b.close();
  }
}
