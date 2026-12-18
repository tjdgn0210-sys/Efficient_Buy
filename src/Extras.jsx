import React, { useState, useEffect } from "react";
import { Share2 } from "lucide-react";
import { habits, parseShare } from "./insights";
import { photo } from "./storage";
import { EditGuard } from "./EditGuard";
import "./extras.css";

export function ImportProduct({ incoming, fields, apply, hasDraft }) {
  const [open, toggle] = useState(!!incoming);
  const [text, setText] = useState("");
  const [img, image] = useState("");
  const [message, note] = useState("");
  const [busy, wait] = useState(!!incoming);
  useEffect(() => {
    if (!incoming) return;
    (async () => {
      try {
        const cache = await caches.open("incoming");
        if (!/^[a-f0-9-]{36}$/i.test(incoming)) throw Error();
        const key = "/incoming/" + incoming;
        const response = await cache.match(key);
        if (!response) throw Error();
        const form = await response.formData();
        const content = ["text", "title", "url"]
          .map((k) => form.get(k))
          .filter(Boolean)
          .join("\n");
        const data = parseShare(content);
        const file = form.get("image");
        if (file?.size) data.img = await photo(file);
        await cache.delete(key);
        if (!Object.keys(data).length) throw Error();
        if (
          !fields.name &&
          !fields.link &&
          !fields.img &&
          !fields.price &&
          !fields.reason &&
          !fields.score
        ) {
          apply(data);
          toggle(false);
          note("공유한 정보를 채웠어요. 저장 전에 확인해 주세요.");
        } else {
          setText(content);
          image(data.img || "");
          note("새 상품으로 담으면 작성 중인 초안은 그대로 남아요.");
        }
      } catch {
        note("공유 내용을 읽지 못했어요. 문구를 붙여넣어 주세요.");
      } finally {
        wait(false);
      }
    })();
  }, []);
  return (
    <div className="importer">
      <button
        type="button"
        className="importToggle"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <Share2 size={16} />
        공유 문구로 담기 <span>{open ? "접기" : "열기"}</span>
      </button>
      {open && (
        <>
          <textarea
            aria-label="공유 문구"
            placeholder="쇼핑몰에서 복사한 상품명, 가격, 링크를 붙여넣어 주세요."
            maxLength={5000}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {img && <img width="54" src={img} alt="공유한 사진" />}
          <button
            type="button"
            disabled={busy || (!text.trim() && !img)}
            className="secondary wide"
            onClick={() => {
              const data = parseShare(text);
              if (img) data.img = img;
              if (!Object.keys(data).length)
                return note("상품명이나 링크를 확인해 주세요.");
              apply(data);
              toggle(false);
              setText("");
              image("");
              note("공유한 정보를 채웠어요. 저장 전에 확인해 주세요.");
            }}
          >
            {hasDraft ? "새 상품으로 담기" : "상품 정보 채우기"}
          </button>
          {hasDraft && (
            <button
              type="button"
              className="text defer"
              disabled={busy || (!text.trim() && !img)}
              onClick={() => {
                const data = parseShare(text);
                if (img) data.img = img;
                if (!Object.keys(data).length)
                  return note("공유 문구를 확인해 주세요.");
                apply(data, true);
                toggle(false);
                setText("");
                image("");
                note("작성 중인 상품에 합쳤어요.");
              }}
            >
              작성 중인 상품에 합치기
            </button>
          )}
        </>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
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
      <h2>나의 소비 습관</h2>
      {!h.count ? (
        <p>
          구매하거나 내려놓은 상품이 생기면 고민 기간과 결정 비율을 보여드려요.
        </p>
      ) : (
        <>
          <p>결정한 상품 {h.count}개 · 반품 제외</p>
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
          {h.checked > 0 && (
            <p>
              마음을 두 번 이상 기록한 {h.checked}개 중 <b>{h.cooled}개</b>는
              처음보다 하트가 줄었어요.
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
                  <h3>{i ? "내려놓은" : "구매한"} 이유 중 가장 많은 답변</h3>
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
        </>
      )}
    </section>
  );
}
