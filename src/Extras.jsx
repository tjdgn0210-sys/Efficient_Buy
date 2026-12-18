import React, { useState, useEffect } from "react";

import { habits, parseShare } from "./insights";
import { photo } from "./storage";
import { EditGuard } from "./EditGuard";
import "./extras.css";

export function ImportProduct({ incoming, apply }) {
  const [status, note] = useState("공유한 상품을 읽고 있어요.");
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (!/^[a-f0-9-]{36}$/i.test(incoming)) throw Error();
        const cache = await caches.open("incoming"),
          key = "/incoming/" + incoming;
        const response = await cache.match(key);
        if (!response) throw Error();
        const form = await response.formData();
        const data = parseShare(
          ["text", "title", "url"]
            .map((k) => form.get(k))
            .filter(Boolean)
            .join("\n"),
        );
        const file = form.get("image");
        if (file?.size) data.img = await photo(file);
        if (!active) return;
        if (!Object.keys(data).length) throw Error();
        apply(data);
        note("");
        await cache.delete(key);
      } catch {
        if (active) note("공유 내용을 읽지 못했어요. 링크를 붙여 넣어 주세요.");
      }
    })();
    return () => {
      active = false;
    };
  }, [incoming]);
  return status ? <small role="status">{status}</small> : null;
}
const reasons = {
  bought: [
    "꼭 필요해요",
    "오래 고민해도 갖고 싶어요",
    "가격이 내려갔어요",
    "기존 물건을 교체해요",
    "나를 위한 선물이에요",
  ],
  passed: [
    "가격이 부담돼요",
    "마음이 식었어요",
    "비슷한 물건이 있어요",
    "필요하지 않아요",
    "더 좋은 상품을 찾았어요",
  ],
};
export function Reason({ status, value, change }) {
  const options = reasons[status];
  const [custom, setCustom] = useState(!!value && !options.includes(value));
  return (
    <div className="reasonBox">
      <div className="field">
        {status === "bought" ? "구매한 이유" : "내려놓은 이유"}{" "}
        <small>선택</small>
      </div>
      <div className="chips">
        {options.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === value && !custom}
            onClick={() => {
              setCustom(false);
              change(value === s && !custom ? "" : s);
            }}
          >
            {s}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={custom}
          onClick={() => {
            setCustom(!custom);
            change("");
          }}
        >
          직접 입력
        </button>
      </div>
      {custom && (
        <input
          autoFocus
          aria-label="이유 직접 입력"
          maxLength={80}
          placeholder="이유를 짧게 적어 주세요"
          value={value}
          onChange={(e) => change(e.target.value)}
        />
      )}
    </div>
  );
}
export function Pass({ item, commit, guard, dismiss, children }) {
  const [why, set] = useState(item.decisionReason || "");
  const edit = item.status === "passed";
  return (
    <EditGuard
      guard={guard}
      dismiss={dismiss}
      dirty={why !== (item.decisionReason || "")}
    >
      {children}
      <Reason status="passed" value={why} change={set} />
      <button
        className="primary wide"
        onClick={() =>
          commit(
            {
              ...item,
              status: "passed",
              closed: edit ? item.closed : Date.now(),
              decisionReason: why.trim(),
            },
            edit ? "이유를 수정했어요." : { mood: "passed" },
          )
        }
      >
        {edit ? "이유 저장하기" : "내려놓기"}
      </button>
    </EditGuard>
  );
}
export function Insights({ records }) {
  const h = habits(records);
  const percent = (n) => Math.round((n / h.count) * 100) + "%";
  return (
    <section className="habits">
      <h2>소비 습관</h2>
      {!h.count ? (
        <p>아직 결정한 상품이 없어요.</p>
      ) : (
        <>
          <div className="habitStats">
            {[
              [
                "평균 고민",
                Number(h.average) < 1 ? "1일 미만" : Number(h.average) + "일",
              ],
              ["구매", percent(h.bought)],
              ["내려놓음", percent(h.passed)],
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <b>{value}</b>
              </div>
            ))}
          </div>
          {(h.checked > 0 ||
            h.bought > 0 ||
            h.reasons.some((g) => g.length) ||
            h.regrets.length > 0 ||
            h.periods.some(([, n]) => n)) && (
            <details className="habitDetail">
              <summary>자세히 보기</summary>
              {h.checked > 0 && (
                <p>
                  마음을 두 번 이상 기록한 {h.checked}개 중 <b>{h.cooled}개</b>
                  는 처음보다 하트가 줄었어요.
                </p>
              )}
              {h.bought > 0 && (
                <p>
                  구매한 {h.bought}개 중 <b>{h.early}개</b>는 고민 기간이 끝나기
                  전에 샀어요.
                </p>
              )}
              {h.reasons.map(
                (group, i) =>
                  group.length > 0 && (
                    <div key={i}>
                      <h3>{i ? "내려놓은" : "구매한"} 주요 이유</h3>
                      {group.map(([reason, n]) => (
                        <p key={reason}>
                          {reason} · {n}개
                        </p>
                      ))}
                    </div>
                  ),
              )}
              {h.periods.some(([, n]) => n > 0) && (
                <>
                  <h3>고민 기간별 만족한 구매</h3>
                  {h.periods.map(
                    ([yes, n], i) =>
                      n > 0 && (
                        <p key={i}>
                          {i ? "7일 이상" : "7일 미만"} · 응답 {n}개 중 {yes}개
                        </p>
                      ),
                  )}
                </>
              )}
              {h.regrets.length > 0 && (
                <>
                  <h3>후회한 구매가 가장 많은 카테고리</h3>
                  {h.regrets.map(([name, n]) => (
                    <p key={name}>
                      {name} · {n}개
                    </p>
                  ))}
                </>
              )}
            </details>
          )}
        </>
      )}
    </section>
  );
}
