import { ordered, insight } from "./assist";
import { Reaction, Replay } from "./Fish";
import { Backup, Restore } from "./BackupPanel";
import { savedProduct, suggest, monthlyReport } from "./assist";
import { ImportProduct, Reason, Pass, Insights } from "./Extras";
const incoming = new URLSearchParams(location.search).get("share");
import { EditGuard } from "./EditGuard";
import { Sea } from "./Sea";
import { parseShare } from "./insights";
function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (
      +c ^
      (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))
    ).toString(16),
  );
}
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Heart,
  ChartNoAxesColumn,
  Settings,
  Bell,
  Plus,
  ChevronRight,
  ShoppingBag,
  Ellipsis,
  Images,
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  List,
  X,
  Trash2,
  Pencil,
  Search,
  Check,
  BellRing,
  Clock3,
  CircleCheck,
  Undo2,
  ReceiptText,
  RotateCcw,
  Link2,
} from "lucide-react";
import "pretendard/dist/web/variable/pretendardvariable.css";
import "@fontsource/jua";
import "./style.css";
import {
  day,
  periods,
  recommend,
  progress,
  reminders,
  statistics,
  schedule,
  remainingTime,
  isWish,
  recordWish,
  sample,
  categoryOf,
  uncategorized,
  isReturned,
  netPrice,
  returnLabel,
  reopen,
  wishFeedback,
  regretReview,
  returnedReview,
  dateValue,
  purchaseTime,
  groupRecords,
  withRefund,
  productLink,
  totalDays,
} from "./model";
import * as store from "./storage";
import { CategorySelect, CategoryReport, CategoryEditor } from "./Categories";

const money = (n) => n.toLocaleString("ko-KR") + "원";
const date = (n, long = false) =>
  new Date(n).toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    ...(long ? { weekday: "long" } : {}),
  });
const timeLabel = (t, precise) =>
  new Date(t).toLocaleTimeString("ko-KR", {
    hour: "numeric",
    minute: "2-digit",
    ...(precise ? { second: "2-digit" } : {}),
  });
function when(t, now) {
  const today = new Date(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(today.getDate() + 1);
  const target = new Date(t).toDateString();
  const label =
    target === today.toDateString()
      ? "오늘"
      : target === tomorrow.toDateString()
        ? "내일"
        : date(t);
  const time = timeLabel(t, t > now && t - now < 60000);
  return label + " " + time.replace(" ", "\u00a0");
}
const pages = ["홈", "고민함", "기록", "설정"];
const icons = [House, Heart, ChartNoAxesColumn, Settings];
const reviews = [
  "매일 잘 쓰고 있어요",
  "사길 잘했어요",
  "생각보다 잘 안 써요",
  regretReview,
  returnedReview,
];
const oldFrequency = [
  "이제 괜찮아요",
  "잊고 있었어요",
  "가끔 생각났어요",
  "자주 생각났어요",
  "계속 생각났어요",
];
const oldWishes = [
  "그냥 궁금해요",
  "조금 끌려요",
  "꽤 좋아요",
  "정말 갖고 싶어요",
  "당장 사고 싶어요",
];
const wishes = [
  "갖고 싶지 않아요",
  "조금 끌려요",
  "갖고 싶어요",
  "정말 갖고 싶어요",
  "당장 사고 싶어요",
];
const question = "지금 얼마나 갖고 싶어요?";
const labels = {
  active: "고민 중",
  bought: "구매했어요",
  passed: "내려놓았어요",
};
const channel = window.BroadcastChannel ? new BroadcastChannel("still") : null;
const pending = (item, now) => progress(item, now).action;
const actionText = (item, now) =>
  item.status === "bought"
    ? "만족도 남기기"
    : progress(item, now).due
      ? "마음 확인하기"
      : "결정하기";
function ImageBox({ item }) {
  return item.img ? (
    <img src={item.img} alt="" className="product" />
  ) : (
    <div className="placeholder">
      <ShoppingBag size={30} strokeWidth={1.4} />
    </div>
  );
}
function Card({ item, open, now, select, showCategory }) {
  const { end, ready, due } = progress(item, now);
  const active = item.status === "active";
  const next = ready || due;
  return (
    <article className="row">
      <button
        className="productButton"
        onClick={() => open("detail", item)}
        aria-label={item.name + " 상세 보기"}
      >
        <div className="picture">
          <ImageBox item={item} />
        </div>
        <div className="productName">
          {showCategory && (
            <small className="categoryLabel">{categoryOf(item)}</small>
          )}
          <h3 title={item.name}>{item.name}</h3>
          <span>
            {isReturned(item) && "실제 지출 "}
            {money(netPrice(item))}
          </span>
        </div>
      </button>
      {active ? (
        <div className="days">
          <span>
            {ready ? (
              totalDays(item) + "일 완료"
            ) : due ? (
              "지금 확인 가능"
            ) : (
              <>
                다음 확인
                <br />
                {when(reminders(item)[0], now)}
              </>
            )}
          </span>
        </div>
      ) : null}
      {next ? (
        <button className="next" onClick={() => select(item)}>
          {ready
            ? due
              ? "최종 확인"
              : "결정하기"
            : active
              ? "마음 확인"
              : "만족도 남기기"}
          <ChevronRight size={16} />
        </button>
      ) : (
        <button className="remaining" onClick={() => open("detail", item)}>
          {active ? (
            <span>
              결정까지
              <br />
              <b>{remainingTime(end - now)}</b>
            </span>
          ) : isReturned(item) ? (
            returnLabel(item)
          ) : (
            item.review || labels[item.status]
          )}
        </button>
      )}
      <button
        className="icon more"
        aria-label={item.name + " 메뉴"}
        onClick={() => open("menu", item)}
      >
        <Ellipsis size={20} />
      </button>
    </article>
  );
}
function Stats({ items, now, go }) {
  const { bought, passed, amount } = statistics(items);
  const spent = items.reduce(
    (total, i) =>
      i.status === "bought" && !i.sample ? total + netPrice(i) : total,
    0,
  );
  const returns = items.some(isReturned);
  return (
    <aside className={go ? "paper" : "report"}>
      {go && (
        <div className="line">
          <h2>{new Date(now).getMonth() + 1}월 소비 기록</h2>
          <button
            className="icon"
            aria-label="소비 기록 전체 보기"
            onClick={go}
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}

      <div
        className="numbers"
        data-large={Math.max(spent, amount) >= 1000000000 || undefined}
      >
        <dl className="spent">
          <dt>{returns ? "실제 지출" : "구매한 상품"}</dt>
          {!returns && (
            <>
              <dd>{bought.length}개</dd>
              <dt className="srOnly">구매 금액</dt>
            </>
          )}
          <dd className="amount">{money(spent)}</dd>
        </dl>
        <dl className="saved">
          <dt>내려놓은 상품</dt>
          <dd>{passed.length}개</dd>
          <dt className="srOnly">내려놓은 금액</dt>
          <dd className="amount">{money(amount)}</dd>
        </dl>
      </div>
    </aside>
  );
}
function Drawer({ children, close, title, manage }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !ref.current.querySelector("form"))
          close();
      }}
      aria-labelledby="modal-title"
    >
      <div className="inside">
        <div className="line modalHead">
          <h2 id="modal-title">{title}</h2>
          {manage && (
            <button
              type="button"
              className="icon manage"
              aria-label="상품 관리"
              title="상품 관리"
              onClick={manage}
            >
              <Ellipsis />
            </button>
          )}
          <button aria-label="닫기" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Hearts({ value, change }) {
  return (
    <div className="hearts" role="group" aria-label={question}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          aria-label={wishes[n - 1]}
          aria-pressed={n === value}
          onClick={() => change(n)}
        >
          <Heart size={30} fill={n <= value ? "currentColor" : "none"} />
        </button>
      ))}
      <small aria-live="polite">{value ? wishes[value - 1] : ""}</small>
    </div>
  );
}
function Periods({ value, change }) {
  return (
    <div className="periods">
      {periods.map((d) => (
        <button
          type="button"
          key={d}
          aria-pressed={d === value}
          onClick={() => change(d)}
        >
          {d}일
        </button>
      ))}
    </div>
  );
}
function SchedulePreview({ days, now }) {
  const first = schedule(days)[0];
  return (
    <div className="schedulePreview" aria-live="polite">
      {first !== days && (
        <div>
          첫 마음 확인 <b>{when(now + first * day, now)}</b>
        </div>
      )}
      <div>
        최종 확인 <b>{when(now + days * day, now)}</b>
      </div>
    </div>
  );
}
function Entry(props) {
  const [list, setList] = useState([]);
  const [current, choose] = useState(null);
  async function switchTo(key, data) {
    try {
      if (data) await store.saveDraft(key, data);
      const entries = await store.drafts();
      const selected = await store.loadDraft(key);
      props.draftRef.current = key;
      setList(entries);
      choose({ key, draft: selected, imported: !!data });
    } catch {
      setFailed(true);
    }
  }

  const [draft, setDraft] = useState();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    (async () => {
      if (props.item) return store.loadDraft(props.item.id);
      const entries = await store.drafts();
      if (!current) return;
      const key =
        props.share || props.seedLink || props.seedFile
          ? "new:" + newId()
          : entries[0]?.key || "new:" + newId();
      props.draftRef.current = key;
      setList(entries);
      return store.loadDraft(key);
    })()
      .then((value) => {
        if (current) setDraft(value ?? null);
      })
      .catch(() => {
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [props.item?.id]);
  if (failed)
    return (
      <p role="alert">
        임시 저장한 내용을 불러오지 못했어요. 다시 열어 주세요.
      </p>
    );
  if (draft === undefined) return <p role="status">불러오는 중…</p>;
  const key = props.item?.id || current?.key || props.draftRef.current;
  return (
    <EntryForm
      key={key}
      {...props}
      share={current ? null : props.share}
      seedLink={current ? null : props.seedLink}
      seedFile={current ? null : props.seedFile}
      imported={current?.imported}
      draftId={key}
      list={list}
      switchTo={switchTo}
      draft={current ? current.draft : draft}
    />
  );
}
function EntryForm({
  item,
  commit,
  now,
  draft,
  guard,
  dismiss,
  share,
  seedLink,
  seedFile,
  items,
  draftId,
  list,
  switchTo,
  imported,
}) {
  const purchased = item?.status === "bought";
  const [initial] = useState(() => ({
    name: item?.name || "",
    img: item?.img || "",
    price: item ? String(item.price) : "",
    score: null,
    days: null,
    category: item ? categoryOf(item) : null,
    link: item?.link || "",
    reason: item?.reason || "",
  }));
  const [fields, setFields] = useState(() => ({
    ...initial,
    ...(seedLink && parseShare(seedLink)),
    ...draft,
    // Older drafts may still carry the wishlist price.
    ...(purchased && { price: initial.price }),
  }));

  const { img, price, days, score } = fields;
  const nameBox = useRef(null),
    linkBox = useRef(null);
  React.useLayoutEffect(() => {
    function fit() {
      for (const el of [nameBox.current, linkBox.current]) {
        if (!el) continue;
        el.style.height = "auto";
        el.style.height = el.scrollHeight + 2 + "px";
      }
    }
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  });
  const [notice, setNotice] = useState("");
  const auto = useRef({});
  const [catalogCategory, setCatalogCategory] = useState(null);
  const [fallback, showFallback] = useState(false);
  const scanId = useRef(0);

  const [choices, setChoices] = useState([]);
  const [scanCategory, setScanCategory] = useState(null);
  const touched = useRef(new Set());
  async function readScreen(file, attach = false) {
    if (!file) return;
    const id = ++scanId.current;
    setChoices([]);
    setScanCategory(null);
    setLoading(true);
    setNotice("사진에서 상품명과 가격을 읽고 있어요…");
    try {
      if (attach) {
        const img = await store.photo(file);
        if (id !== scanId.current) return;
        setFields((old) => ({ ...old, img }));
        delete auto.current.img;
      }
      if (
        purchased ||
        item ||
        (fields.name &&
          fields.price &&
          !auto.current.name &&
          !auto.current.price)
      ) {
        setNotice("");
        return;
      }
      const { scan } = await import("./scan");
      const values = await scan(file);
      if (id !== scanId.current) return;
      const previous = { ...auto.current };
      const hints = suggest({ name: values.text, link: "" }, []).category;
      setScanCategory(hints);
      const updates = {};
      for (const key of ["name", "price"]) {
        if (
          touched.current.has(key) ||
          (fields[key] && previous[key] !== fields[key])
        )
          continue;
        if (values[key]) updates[key] = values[key];
        else if (previous[key] && attach) updates[key] = "";
      }
      Object.assign(auto.current, updates);
      setFields((old) => ({ ...old, ...updates }));
      if (
        !values.price &&
        values.choices.length > 1 &&
        !touched.current.has("price")
      )
        setChoices(values.choices.slice(0, 6));
      setNotice(
        values.price
          ? "사진에서 읽은 가격을 확인해 주세요."
          : values.choices.length > 1
            ? "판매가를 선택해 주세요."
            : "가격이 보이지 않아요. 직접 입력해 주세요.",
      );
    } catch {
      if (id === scanId.current) setNotice("사진의 글자를 읽지 못했어요.");
    } finally {
      if (id === scanId.current) setLoading(false);
    }
  }
  useEffect(() => {
    if (seedFile) readScreen(seedFile, true);
  }, [seedFile]);
  useEffect(() => {
    const link = productLink(fields.link);
    showFallback(false);
    setCatalogCategory(null);
    setNotice("");
    if (
      !link ||
      (item && link === item.link) ||
      (fields.name && fields.img && price)
    )
      return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setNotice("상품 정보를 불러오는 중…");
      try {
        // 폰 앱 안에서만 읽기 기능을 불러온다. 웹에서는 서버에 요청한다.
        const reader = window.Capacitor?.isNativePlatform?.()
          ? await import("./productReader")
          : null;
        let response, data;
        if (reader) {
          try {
            data = await reader.readProductNative(link);
            response = { ok: true };
          } catch (e) {
            data = { error: e.code || "unavailable" };
            response = { ok: false };
          }
        } else {
          response = await fetch("/api/product", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ link }),
            signal: controller.signal,
          });
          data = await response.json();
        }
        if (controller.signal.aborted) return;
        if (
          !response.ok &&
          document.documentElement.dataset.samalaBridge &&
          /^https:\/\/(www\.coupang\.com\/vp\/products\/\d+|link\.coupang\.com\/a\/[\w-]+)/.test(
            link,
          )
        ) {
          setNotice("브라우저에서 쿠팡 상품을 확인하고 있어요…");
          const result = await new Promise((resolve) => {
            const id = newId();
            const finish = (value) => {
              clearTimeout(timer);
              window.removeEventListener("message", listen);
              resolve(value);
            };
            function listen(e) {
              if (
                e.source === window &&
                e.origin === location.origin &&
                e.data?.samalaResult === id
              )
                finish(e.data.product);
            }
            const timer = setTimeout(() => finish(null), 22000);
            window.addEventListener("message", listen);
            window.postMessage({ samalaLookup: id, link }, location.origin);
          });
          if (controller.signal.aborted) return;
          if (result?.name) {
            data.name = result.name;
            data.price = result.price;
            if (result.photo)
              try {
                data.img = await store.photo(
                  await (await fetch(result.photo)).blob(),
                );
              } catch {}
            if (controller.signal.aborted) return;
          }
        }
        if (data.category && data.name)
          setCatalogCategory({
            name: data.name,
            category: data.category,
            trail: data.trail,
          });
        const saved = savedProduct(link, items);
        const reused = saved && (!data.name || !data.price);
        if (saved) {
          data.name ||= saved.name;
          data.price ||= String(saved.listedPrice || saved.price);
          data.img ||= saved.img;
        }
        showFallback(!data.name || !data.price);
        if (!response.ok && !saved && !data.name) {
          if (fields.name && price) {
            setNotice("");
            return;
          }
          setNotice(
            {
              restricted:
                "쇼핑몰이 조회를 제한했어요. 상품명과 가격이 보이는 캡처를 선택해 주세요.",
              missing: "상품 페이지가 없어요. 링크를 확인해 주세요.",
            }[data.error] ||
              "상품 페이지에 연결하지 못했어요. 링크를 확인하고 다시 시도해 주세요.",
          );
          return;
        }
        const updates = {};
        if (data.img && !fields.img) updates.img = data.img;
        if (data.name && !fields.name) updates.name = data.name;
        if (data.price && !price && !purchased) updates.price = data.price;
        auto.current = updates;
        setFields((old) => ({
          ...old,
          ...Object.fromEntries(
            Object.entries(updates).filter(([key]) => !old[key]),
          ),
        }));
        const unsure = data.sure === false && data.choices?.length > 1;
        if (unsure && !price && !purchased) setChoices(data.choices);
        setNotice(
          unsure
            ? "가격이 여러 개로 보여요. 맞는 가격을 아래에서 눌러 주세요."
            : data.source === "stale"
            ? "최근 조회에 실패해 " +
                new Date(data.checked).toLocaleString("ko-KR") +
                " 기준 정보를 표시해요. 가격을 확인해 주세요."
            : reused
              ? "이전 기록에서 불러왔어요. 현재 가격을 확인해 주세요."
              : data.name || data.price || data.img
                ? data.img || fields.img
                  ? ""
                  : "사진을 찾지 못했어요. 직접 추가할 수 있어요."
                : "정보를 가져오지 못했어요. 직접 입력해 주세요.",
        );
      } catch {
        if (!controller.signal.aborted) {
          showFallback(true);
          setNotice("연결이 어려워요. 상품 캡처로 입력할 수 있어요.");
        }
      }
    }, 500);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fields.link]);

  const { category, duplicate } = React.useMemo(
    () =>
      item
        ? {}
        : suggest(
            {
              ...fields,
              // 쇼핑몰의 분류 경로(신발 > 스니커즈)가 있으면 상품명보다 먼저 쓴다.
              trail:
                catalogCategory?.name === fields.name
                  ? catalogCategory.trail
                  : undefined,
            },
            items,
          ),
    [item, fields.name, fields.link, items, catalogCategory],
  );
  const selectedCategory =
    fields.category ??
    (category === uncategorized
      ? fields.name === catalogCategory?.name
        ? catalogCategory.category
        : scanCategory || uncategorized
      : category);
  const [peek, preview] = useState(false);
  const [asking, setAsking] = useState(false);
  const [draftError, setDraftError] = useState(false);
  const [badLink, setBadLink] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  function change(key, value) {
    if (key === "link") {
      setChoices([]);
      setScanCategory(null);
      scanId.current++;
      setLoading(false);
      setBadLink(false);
      for (const k of Object.keys(auto.current))
        if (fields[k] === auto.current[k])
          setFields((old) => ({ ...old, [k]: "" }));
      auto.current = {};
    } else {
      if (key === "name") setScanCategory(null);
      if (key === "price") setChoices([]);
      touched.current.add(key);
      delete auto.current[key];
    }

    setFields((previous) => ({ ...previous, [key]: value }));
    setError("");
  }
  const changes = React.useMemo(() => {
    const changed = Object.entries(fields).filter(
      ([key, value]) => value !== initial[key],
    );
    return changed.length ? Object.fromEntries(changed) : null;
  }, [fields, initial]);
  const started = useRef(false);
  React.useLayoutEffect(() => {
    if (!started.current) {
      started.current = true;
      return;
    }
    let current = true;
    store
      .saveDraft(draftId, changes)
      .then(() => {
        if (current) setDraftError(false);
      })
      .catch(() => {
        if (current) setDraftError(true);
      });
    return () => {
      current = false;
    };
  }, [changes, item?.id]);
  React.useImperativeHandle(
    guard,
    () => () => {
      if (peek) {
        preview(false);
        return true;
      }
      if (!changes && !loading) return false;
      setAsking(!asking);
      return true;
    },
    [asking, changes, loading, peek],
  );
  async function leave(keep) {
    try {
      await store.saveDraft(draftId, keep ? changes : null);
      dismiss(keep);
    } catch {
      setDraftError(true);
    }
  }
  const suggested = price ? recommend(+price) : 7;
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const name = f.get("name").trim(),
      link = productLink(f.get("link")),
      reason = f.get("reason").trim();
    if (!name || !price) return setError("상품명과 가격을 입력해 주세요.");
    if (!item && !score) {
      e.currentTarget.querySelector(".hearts button").focus();
      return setError("지금 얼마나 갖고 싶은지 하트로 골라 주세요.");
    }
    if (link === null) {
      const input = e.currentTarget.elements.namedItem("link");

      setBadLink(true);
      input.focus();
      input.scrollIntoView({ block: "center" });
      return;
    }
    const now = Date.now();
    const data = {
      name,
      ...(!purchased && { price: Number(price) }),
      img,
      link,
      reason,
      category: f.get("category"),
    };
    commit(
      item
        ? { ...item, ...data }
        : {
            ...data,
            id: newId(),
            days: days || suggested,
            start: now,
            created: now,
            checks: [{ at: now, score, kind: "wish" }],
            status: "active",
          },
      item ? "수정했어요." : "고민함에 담았어요.",
    );
  }
  if (peek && duplicate)
    return (
      <>
        <Mini item={duplicate} />
        <p>
          {duplicate.closed
            ? new Date(duplicate.closed).toLocaleDateString("ko-KR") +
              " 구매 · " +
              (duplicate.review || "만족도 미기록")
            : "고민 중"}
        </p>
        {duplicate.reason && <p className="note">{duplicate.reason}</p>}
        <History item={duplicate} />
        <button className="secondary wide" onClick={() => preview(false)}>
          작성 화면으로 돌아가기
        </button>
      </>
    );
  if (asking)
    return (
      <div className="draftPrompt">
        <h3>작성 중인 내용을 남겨둘까요?</h3>
        <p>
          이 브라우저에 임시 저장하면 다음에 열었을 때 이어서 작성할 수 있어요.
        </p>
        {draftError && (
          <p role="alert">
            임시 저장을 완료하지 못했어요. 저장 공간을 확인해 주세요.
          </p>
        )}
        <button
          className="primary wide"
          disabled={loading}
          onClick={() => leave(true)}
        >
          {loading ? "사진 불러오는 중…" : "임시 저장 후 닫기"}
        </button>
        <button className="secondary wide" onClick={() => setAsking(false)}>
          계속 작성하기
        </button>
        <button className="text defer danger" onClick={() => leave(false)}>
          작성 내용 버리기
        </button>
      </div>
    );
  return (
    <form
      className="productEntry"
      onSubmit={submit}
      onPaste={(e) => {
        const file = e.clipboardData.files?.[0];
        if (file?.type.startsWith("image/")) {
          e.preventDefault();
          readScreen(file, true);
        }
      }}
    >
      {share && !item && (
        <ImportProduct
          incoming={share}
          apply={(data) =>
            setFields((old) => ({
              ...old,
              ...Object.fromEntries(
                Object.entries(data).filter(([k]) => !old[k]),
              ),
            }))
          }
        />
      )}
      {!item && list.length > 0 && (
        <details className="draftList">
          <summary>임시 저장함 · 새로 작성</summary>
          <button
            type="button"
            className="text"
            onClick={() => switchTo("new:" + newId())}
          >
            ＋ 새 상품 작성
          </button>
          {list
            .filter((d) => d.key !== draftId)
            .map((d) => (
              <button
                type="button"
                className="text"
                key={d.key}
                onClick={() => switchTo(d.key)}
              >
                {d.name} 〉
              </button>
            ))}
        </details>
      )}
      {imported && (
        <p className="draftHint">기존 초안은 임시 저장함에 남겨뒀어요.</p>
      )}
      {draft && changes && !imported && (
        <p className="draftHint">임시 저장한 내용을 불러왔어요.</p>
      )}
      {draftError && (
        <p role="alert">
          자동 임시 저장에 실패했어요. 저장 공간을 확인해 주세요.
        </p>
      )}

      {!purchased && <Budget items={items} now={now} price={price} />}
      <label>
        상품 링크 <small>선택</small>
        <textarea
          rows={1}
          ref={linkBox}
          spellCheck={false}
          inputMode="url"
          autoCapitalize="none"
          aria-invalid={badLink}
          aria-describedby={badLink ? "linkError" : undefined}
          name="link"
          onPaste={(e) => {
            if (e.clipboardData.files?.length) return;
            const data = parseShare(e.clipboardData.getData("text/plain"));
            if (!data.link && !data.price && !data.name) return;
            if (!data.link && !data.price && !fields.link) return;
            e.preventDefault();
            if (data.link) {
              change("link", data.link);
              for (const k of ["name", "price"])
                if (data[k] && !touched.current.has(k))
                  auto.current[k] = data[k];
            } else setNotice("");
            setFields((old) => ({
              ...old,
              ...(!old.name && data.name ? { name: data.name } : {}),
              ...(!purchased && !old.price && data.price
                ? { price: data.price }
                : {}),
            }));
          }}
          placeholder="링크 붙여넣기"
          value={fields.link}
          onChange={(e) => change("link", e.target.value)}
        />
        {badLink && (
          <span id="linkError" role="alert">
            상품 주소를 확인해 주세요. 예시처럼 입력하거나 비워 두세요.
            (www.example.com)
          </span>
        )}
      </label>

      {notice && <small role="status">{notice}</small>}
      {fallback && (!fields.name || !price) && (
        <label className="captureAction">
          캡처로 자동 입력
          <input
            type="file"
            accept="image/*"
            aria-label="상품 화면 캡처"
            disabled={loading}
            onChange={(e) => {
              readScreen(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
      )}
      <div className="entryTop">
        <label className="upload">
          {img ? (
            <img src={img} alt="선택한 사진" />
          ) : (
            <>
              <Images />
              사진 추가
            </>
          )}
          <input
            type="file"
            accept="image/*"
            aria-label="상품 사진"
            onChange={async (e) => {
              const file = e.target.files[0];
              if (!file) return;
              e.target.value = "";
              await readScreen(file, true);
            }}
          />
        </label>
        <div>
          <label>
            상품명
            <textarea
              ref={nameBox}
              rows={1}
              name="name"
              placeholder="어떤 상품인가요?"
              maxLength={80}
              required
              value={fields.name}
              onChange={(e) => change("name", e.target.value)}
            />
          </label>
          {purchased ? (
            <p className="paidSummary">
              결제 금액 <b>{money(item.price)}</b>
              <small>‘구매 기록 수정’에서 변경할 수 있어요.</small>
            </p>
          ) : (
            <PriceField
              label="가격 (원)"
              value={price}
              change={(v) => change("price", v)}
            />
          )}
        </div>
      </div>
      {choices.length > 1 && (
        <div className="chips">
          {choices.map((n) => (
            <button key={n} type="button" onClick={() => change("price", n)}>
              {money(+n)}
            </button>
          ))}
        </div>
      )}
      <label className="categoryField">
        <span>
          카테고리{" "}
          <small>
            {!fields.category && selectedCategory !== uncategorized
              ? "자동 추천"
              : "선택"}
          </small>
        </span>
        <CategorySelect
          key={selectedCategory}
          item={{ category: selectedCategory }}
          onChange={(e) => change("category", e.target.value)}
          label="카테고리"
        />
      </label>
      {duplicate && (
        <div className="advice" role="status">
          <b>
            {duplicate.status === "active"
              ? "비슷한 상품이 고민함에 있어요."
              : "비슷한 상품을 구매한 적이 있어요."}
          </b>
          <div>
            {duplicate.name} · {money(duplicate.price)}
          </div>
          {duplicate.closed && (
            <div>
              {new Date(duplicate.closed).toLocaleDateString("ko-KR")} 구매{" "}
              {duplicate.review && " · " + duplicate.review}
            </div>
          )}
          <button
            className="text accent"
            type="button"
            onClick={() => preview(true)}
          >
            기존 상품 보기 〉
          </button>
        </div>
      )}
      {!item && (
        <>
          <div className="field">{question}</div>
          <Hearts
            value={score}
            change={(n) => {
              change("score", n);
              setError("");
            }}
          />
          <div className="field">
            고민 기간{" "}
            <small className="accent">
              {price ? "가격 기준 추천 " + suggested + "일" : "기본 7일"}
            </small>
          </div>
          <Periods
            value={days || suggested}
            change={(value) => change("days", value)}
          />
          <details className="scheduleDetails">
            <summary>확인 일정</summary>
            <SchedulePreview days={days || suggested} now={now} />
          </details>
        </>
      )}
      <details open={fields.reason ? true : undefined}>
        <summary>
          갖고 싶은 이유 <small>선택</small>
        </summary>{" "}
        <label>
          갖고 싶은 이유 <small>선택</small>
          <input
            name="reason"
            maxLength={150}
            placeholder="그냥 마음에 들어요"
            value={fields.reason}
            onChange={(e) => change("reason", e.target.value)}
          />
        </label>
      </details>
      {error && <p role="alert">{error}</p>}
      <div className="saveProduct">
        <button className="primary wide" disabled={loading}>
          {loading ? "사진 불러오는 중…" : item ? "저장하기" : "고민함에 담기"}
        </button>
      </div>
    </form>
  );
}
function Mini({ item }) {
  return (
    <div className="mini">
      <ImageBox item={item} />
      <div>
        {categoryOf(item) !== uncategorized && (
          <small className="categoryLabel">{item.category}</small>
        )}
        <h3>{item.name}</h3>
        <strong>{money(item.price)}</strong>
      </div>
    </div>
  );
}
function Checkin({ item, index, onSave, demo = false }) {
  const editing = index !== undefined;
  const [score, setScore] = useState(editing ? item.checks[index].score : null);
  return (
    <>
      <div className="checkProduct">
        <Mini item={item} />
        <Replay mood="active" />
      </div>
      {demo && (
        <p className="trialNote">
          예시 상품이에요. 체험 내용은 내 기록에 남지 않아요.
        </p>
      )}
      <div className="rating">
        {editing ? (
          <h3>
            {index === 0 ? "처음 담았을 때" : date(item.checks[index].at)}의
            마음
          </h3>
        ) : (
          <h3>{question}</h3>
        )}
        <Hearts
          value={score}
          change={(n) => {
            setScore(n);
            if (!demo && !editing) onSave(recordWish(item, n, Date.now()));
          }}
        />
        {!demo && !editing && (
          <p className="muted">
            하트를 누르면 바로 기록돼요. 상세에서 수정할 수 있어요.
          </p>
        )}
      </div>
      {(demo || editing) && (
        <button
          className="primary wide"
          disabled={!score}
          onClick={() => onSave(recordWish(item, score, Date.now(), index))}
        >
          {demo ? "마음 변화 보기" : "수정 완료"}
        </button>
      )}
    </>
  );
}
function History({ item, onEdit }) {
  const entries = item.checks.map((check, index) => ({ ...check, index }));
  const frequency = entries.filter((check) => !isWish(check, check.index));
  return (
    <>
      <div className="line field historyTitle">
        마음 변화<small>{date(item.created)} 등록</small>
      </div>
      <div className="history">
        {entries
          .filter((check) => isWish(check, check.index))
          .map(({ score, at, index, kind }) => (
            <div className="line" key={index}>
              <span>{index === 0 ? "처음" : date(at)}</span>
              <small>{(kind ? wishes : oldWishes)[score - 1]}</small>
              <div role="img" aria-label={score + "점 / 5점"}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Heart
                    key={n}
                    size={16}
                    fill={n <= score ? "#f26560" : "#dee5f0"}
                  />
                ))}
              </div>
              {onEdit && (
                <button
                  className="icon editScore"
                  aria-label={(index === 0 ? "처음" : date(at)) + " 마음 수정"}
                  onClick={() => onEdit(index)}
                >
                  <Pencil size={15} />
                </button>
              )}
            </div>
          ))}
      </div>
      {frequency.length > 0 && (
        <details className="oldFrequency">
          <summary>이전 기록 · 생각난 빈도 ({frequency.length})</summary>
          {frequency.map(({ at, score, index }) => (
            <p key={index} className="line">
              <span>{date(at)}</span>
              {oldFrequency[score - 1]}
            </p>
          ))}
        </details>
      )}
    </>
  );
}
function Demo({ open }) {
  const [example] = useState(() => sample(Date.now())[1]);
  const [item, setItem] = useState(null);
  if (!item) return <Checkin item={example} demo onSave={setItem} />;
  return (
    <>
      <Mini item={item} />
      <History item={item} />
      <p>
        처음 담았을 때와 지금의 마음을 비교해 보세요. 마지막 날에는 구매를
        기록하거나, 내려놓거나, 조금 더 고민할 수 있어요.
      </p>
      <button className="primary wide" onClick={() => open("add")}>
        내 상품 담기
      </button>
      <button className="secondary wide" onClick={() => setItem(null)}>
        다시 체험하기
      </button>
    </>
  );
}
function Detail({ item, now, open, commit, nextItem, hint, done }) {
  const { ready, due, end } = progress(item, now);
  const nextCheck = reminders(item)[0];
  const active = item.status === "active";
  const answers = item.checks.slice(1);
  const deciding = ready && !due;
  return (
    <>
      <div className="detailProduct">
        <Mini item={item} />
        {!active && !isReturned(item) && <Replay mood={item.status} />}
        {ready && !due && item.link && (
          <a
            className="productLink"
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            상품 보러 가기 <ArrowUpRight size={16} />
          </a>
        )}
      </div>
      {item.reason && <p className="note">{item.reason}</p>}
      <History item={item} onEdit={(index) => open("editScore", item, index)} />
      {active ? (
        <>
          <div className={deciding ? "advice complete" : "advice"}>
            <div className="summaryHeading">
              {ready ? <CircleCheck size={19} /> : <Clock3 size={18} />}
              <b>
                {ready
                  ? (item.start > item.created ? "총 " : "") +
                    totalDays(item) +
                    "일 고민 완료"
                  : "결정까지 " + remainingTime(end - now)}
              </b>
            </div>
            <div className="summaryInfo">
              {due
                ? "지금 마음을 확인할 수 있어요."
                : !ready
                  ? "다음 확인 · " + when(nextCheck, now)
                  : "마음 확인 " + answers.length + "회"}
            </div>
            {!ready && nextCheck !== end && (
              <div>최종 확인 · {when(end, now)}</div>
            )}
            {item.start > item.created && (
              <div className="extensionInfo">
                {item.initialDays
                  ? "처음 " +
                    item.initialDays +
                    "일 · " +
                    (totalDays(item) - item.initialDays) +
                    "일 연장"
                  : "이전 " +
                    (totalDays(item) - item.days) +
                    "일 · " +
                    item.days +
                    "일 연장"}
              </div>
            )}
            {done && (
              <p className="wishFeedback">오늘의 마음 확인을 모두 마쳤어요.</p>
            )}
            {deciding && hint && <p className="wishFeedback">{hint}</p>}
            {deciding && <p className="wishFeedback">{wishFeedback(item)}</p>}
          </div>
          {due && (
            <button
              className="primary wide"
              onClick={() => open("check", item)}
            >
              마음 확인하기
            </button>
          )}
          {!ready && !due && nextItem && (
            <button
              className="primary wide"
              onClick={() => open("check", nextItem)}
            >
              다음 상품 마음 확인하기 <ArrowRight size={18} />
            </button>
          )}
          <div className={deciding ? "actions decisionPair" : "actions"}>
            <button
              className={deciding ? "secondary" : "text"}
              onClick={() => open("pass", item)}
            >
              안 살래요
            </button>
            {deciding && (
              <button
                className="secondary"
                onClick={() => open("purchase", item)}
              >
                구매했어요
              </button>
            )}
            {ready && due && (
              <button className="text" onClick={() => open("extend", item)}>
                조금 더 고민하기
              </button>
            )}
          </div>
          {deciding && (
            <button className="text defer" onClick={() => open("extend", item)}>
              조금 더 고민하기 <ChevronRight />
            </button>
          )}
        </>
      ) : (
        <>
          <div className="advice">
            <div className="line">
              <span>
                {date(item.closed)} ·{" "}
                {isReturned(item)
                  ? "반품 · " + returnLabel(item)
                  : labels[item.status]}
              </span>
              {item.status === "bought" && (
                <button
                  className="text editPayment"
                  onClick={() => open("editPurchase", item)}
                >
                  구매 기록 수정
                </button>
              )}
            </div>
            {isReturned(item) && (
              <div>
                환불액 {money(item.price - netPrice(item))} · 실제 지출{" "}
                {money(netPrice(item))}
              </div>
            )}
            {item.review && !isReturned(item) ? item.review : ""}
            {item.decisionReason && (
              <div>
                {item.status === "passed" ? "내려놓은 이유" : "구매한 이유"} ·{" "}
                {item.decisionReason}
              </div>
            )}
            {item.status === "passed" && (
              <button
                className="text editPayment"
                onClick={() => open("editReason", item)}
              >
                내려놓은 이유 수정
              </button>
            )}
          </div>
          {item.status === "bought" && (
            <button
              className="primary wide"
              onClick={() => open(isReturned(item) ? "refund" : "review", item)}
            >
              {isReturned(item)
                ? "반품·환불 수정하기"
                : item.review
                  ? "만족도 수정하기"
                  : "만족도 남기기"}
            </button>
          )}
        </>
      )}
    </>
  );
}

function Budget({ items, now, price, home = false }) {
  const [limit, setLimit] = useState(
    () => Number(localStorage.getItem("monthlyLimit")) || 0,
  );
  const [editing, edit] = useState(false);
  const [value, update] = useState(String(limit || ""));
  const spent = monthlyReport(items, now).current;
  const left = limit - spent;
  const balance = (n) => money(Math.abs(n)) + (n < 0 ? " 초과" : " 남음");
  if (!home && !limit) return null;
  return (
    <section className={home ? "budget homeBudget" : "budget"}>
      <div>
        <strong>이번 달 {limit ? balance(left) : "쇼핑 예산"}</strong>
        {home && (
          <button
            type="button"
            onClick={() => {
              update(String(limit || ""));
              edit(!editing);
            }}
          >
            {editing ? "취소" : limit ? "예산 수정" : "예산 설정"}
          </button>
        )}
      </div>
      {home && (
        <small>
          지출 {money(spent)}
          {limit > 0 && " / 월 예산 " + money(limit)}
        </small>
      )}
      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            localStorage.setItem("monthlyLimit", value);
            setLimit(+value);
            edit(false);
          }}
        >
          <PriceField
            label="매달 사용할 금액 (원)"
            value={value}
            change={update}
          />
          <button disabled={!+value}>저장</button>
        </form>
      )}
      {!home && +price > 0 && (
        <small style={{ color: left < price ? "#ae3623" : undefined }}>
          구매 후 {balance(left - price)}
        </small>
      )}
    </section>
  );
}
function PriceField({ label, value, change }) {
  return (
    <label>
      {label}
      <input
        inputMode="numeric"
        placeholder="0"
        required
        value={value ? Number(value).toLocaleString("ko-KR") : ""}
        onChange={(e) => change(e.target.value.replace(/\D/g, "").slice(0, 12))}
      />
    </label>
  );
}
function Transaction({ items, item, commit, now, mode, guard, dismiss }) {
  const creating = mode === "purchase";
  const [why, setWhy] = useState(item.decisionReason || "");
  const refundOnly = mode === "refund";
  const [price, setPrice] = useState(String(item.price));
  const [initialDate] = useState(() => dateValue(item.closed ?? now));
  const [purchaseDate, setDate] = useState(initialDate);
  const initialState = item.returnInfo?.amount
    ? "paid"
    : isReturned(item) || refundOnly
      ? "pending"
      : "none";
  const [state, setState] = useState(initialState);
  const [enteredRefund, setAmount] = useState(
    item.returnInfo?.amount ? String(item.returnInfo.amount) : null,
  );
  const amount = enteredRefund ?? price;
  const paid = state === "paid";
  const refund = state === "none" ? null : paid ? Number(amount) : 0;
  const invalid = paid && (!refund || refund > Number(price));
  const dirty =
    why !== (item.decisionReason || "") ||
    price !== String(item.price) ||
    purchaseDate !== initialDate ||
    state !== initialState ||
    (paid && refund !== (item.returnInfo?.amount || item.price));
  function save(e) {
    e.preventDefault();
    if (invalid || !price) return;
    const closed = purchaseTime(item, purchaseDate, Date.now());
    if (creating) {
      commit(
        {
          ...item,
          listedPrice: item.price,
          decisionReason: why.trim(),
          price: Number(price),
          status: "bought",
          closed,
        },
        { mood: "bought" },
      );
      return;
    }
    commit(
      withRefund(
        { ...item, price: Number(price), closed, decisionReason: why.trim() },
        refund,
      ),
      refundOnly ? "반품·환불을 기록했어요." : "구매 기록을 수정했어요.",
    );
  }
  return (
    <EditGuard {...{ guard, dirty, dismiss }}>
      <form className="transaction" onSubmit={save}>
        <Mini item={item} />
        {creating && (
          <p>이미 결제한 상품의 구매일과 실제 결제 금액을 기록해요.</p>
        )}
        {!refundOnly && (
          <>
            <label>
              구매일
              <input
                type="date"
                min={dateValue(item.created)}
                max={dateValue(now)}
                required
                value={purchaseDate}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <PriceField
              label="결제 금액 (원)"
              value={price}
              change={setPrice}
            />
            {purchaseDate.slice(0, 7) === initialDate.slice(0, 7) && (
              <Budget items={items} now={now} price={price} />
            )}
          </>
        )}
        {!creating && (
          <>
            {refundOnly ? (
              <p>
                반품한 상품은 구매 횟수에서 빼고, 환불받은 금액만 실제 지출에서
                빼요.
              </p>
            ) : (
              <div className="field">반품·환불 상태</div>
            )}
            <div
              className="periods refundOptions"
              role="group"
              aria-label="환불 상태"
            >
              {!refundOnly && (
                <button
                  type="button"
                  aria-pressed={state === "none"}
                  onClick={() => setState("none")}
                >
                  반품 안 함
                </button>
              )}
              <button
                type="button"
                aria-pressed={state === "pending"}
                onClick={() => setState("pending")}
              >
                환불 대기
              </button>
              <button
                type="button"
                aria-pressed={paid}
                onClick={() => setState("paid")}
              >
                환불받았어요
              </button>
            </div>
            {paid && (
              <PriceField
                label="총 환불액 (원)"
                value={amount}
                change={setAmount}
              />
            )}
            {invalid ? (
              <p role="alert">
                {Number(price) > 0
                  ? "환불액은 1원부터 " +
                    money(Number(price)) +
                    "까지 입력해 주세요."
                  : "결제 금액을 먼저 확인해 주세요."}
              </p>
            ) : (
              <div className="advice line" aria-live="polite">
                <span>실제 지출</span>
                <b>{money(Number(price) - (refund ?? 0))}</b>
              </div>
            )}
          </>
        )}
        {!refundOnly && <Reason status="bought" value={why} change={setWhy} />}
        <button
          disabled={invalid || (!creating && !refundOnly && !dirty)}
          className="primary wide"
        >
          {creating
            ? "구매 기록하기"
            : refundOnly
              ? "반품·환불 저장하기"
              : "구매 기록 저장하기"}
        </button>
        {refundOnly && isReturned(item) && (
          <button
            type="button"
            className="text defer"
            onClick={() =>
              commit(withRefund(item, null), "반품 기록을 취소했어요.")
            }
          >
            반품 기록 취소하기
          </button>
        )}
      </form>
    </EditGuard>
  );
}
function Extend({ item, commit, now }) {
  const [days, change] = useState(3);
  return (
    <>
      <Mini item={item} />
      <p>오늘부터 며칠 더 고민해 볼까요?</p>
      <Periods value={days} change={change} />
      <SchedulePreview days={days} now={now} />
      <button
        className="primary wide"
        onClick={() =>
          commit(
            {
              ...item,
              previousDays: totalDays(item),
              initialDays:
                item.initialDays ??
                (item.start === item.created ? item.days : undefined),
              start: Date.now(),
              days,
            },
            days + "일 더 기다려 볼게요.",
          )
        }
      >
        연장하기
      </button>
    </>
  );
}

const titles = {
  restoreBackup: "백업 파일 복원",
  editReason: "내려놓은 이유 수정",
  purchase: "구매 기록",
  editPurchase: "구매 기록 수정",
  refund: "반품·환불 기록",
  reopen: "결정을 되돌릴까요?",
  demo: "예시로 체험하기",
  editScore: "마음 기록 수정",
  prompt: "고민함에 담았어요!",
  add: "상품 담기",
  edit: "상품 수정",
  detail: "상품 상세",
  check: "오늘의 마음 확인",
  menu: "상품 관리",
  extend: "고민 기간 연장",
  pass: "고민을 마칠까요?",
  delete: "상품을 삭제할까요?",
  purge: "영구 삭제할까요?",
  clear: "예시를 모두 지울까요?",
  review: "구매 후 만족도",
  alerts: "알림",
};
function Welcome({ open }) {
  return (
    <section className="welcome">
      <div className="line">
        <h2>이렇게 사용해요</h2>
        <button className="text" onClick={() => open("demo")}>
          예시로 체험하기 <ChevronRight />
        </button>
      </div>
      <ol>
        <li>
          <ShoppingBag />
          <div>
            <h3>갖고 싶은 상품 담기</h3>
            <p>가격을 입력하고 고민할 기간을 정해요.</p>
          </div>
        </li>
        <li>
          <Heart />
          <div>
            <h3>내 마음 확인하기</h3>
            <p>시간이 지나도 얼마나 갖고 싶은지 하트로 기록해요.</p>
          </div>
        </li>
        <li>
          <Check />
          <div>
            <h3>천천히 결정하기</h3>
            <p>마음의 변화를 보고 구매할지, 내려놓을지 정해요.</p>
          </div>
        </li>
      </ol>
    </section>
  );
}
function App({ initial }) {
  const [stored, set] = useState(initial),
    [page, pageTo] = useState(0),
    [monthly, setMonthly] = useState(false),
    [analysis, setAnalysis] = useState(false),
    [modal, show] = useState(
      incoming
        ? { type: "add", share: incoming }
        : location.search === "?check"
          ? { type: "alerts" }
          : {},
    ),
    [now, tick] = useState(Date.now()),
    [search, query] = useState(""),
    [filter, tab] = useState(0),
    [toast, say] = useState(""),
    [push, setPush] = useState(false),
    [busy, wait] = useState(false);
  const trash = stored.filter(
    (i) => i.deletedAt && now - i.deletedAt < 30 * day,
  );
  const items = stored.filter((i) => !i.sample && !i.deletedAt),
    samples = stored.filter((i) => i.sample);
  const timer = useRef(),
    { type, id } = modal,
    item = (type === "purge" ? trash : items).find((i) => i.id === id);
  const guard = useRef(null),
    draftRef = useRef();
  const active = ordered(items, now),
    closed = items
      .filter((i) => i.status !== "active")
      .sort((a, b) => b.closed - a.closed);
  const alerts = [...active, ...closed].filter((i) => pending(i, now)),
    dueItems = alerts.filter(
      (i) => i.status === "active" && progress(i, now).due,
    ),
    decisions = alerts.filter(
      (i) => i.status === "active" && !progress(i, now).due,
    ),
    reviewsDue = alerts.filter((i) => i.status === "bought"),
    todo = dueItems.length
      ? dueItems
      : decisions.length
        ? decisions
        : reviewsDue;
  const monthStart = new Date(
    new Date(now).getFullYear(),
    new Date(now).getMonth(),
    1,
  ).getTime();
  const records = monthly
    ? closed.filter((i) => i.closed >= monthStart)
    : closed;
  const hasReturns = records.some(isReturned);
  const report = analysis && monthly ? monthlyReport(closed, now) : null;
  function open(type, i, index) {
    tick(Date.now());
    say("");
    show({
      type,
      seedLink: type === "add" ? i?.link : undefined,
      seedFile: type === "add" ? i?.file : undefined,
      id: i?.id,
      index,
      total: type === "check" ? dueItems.length : undefined,
    });
  }
  function close() {
    say("");
    show({});
  }
  function requestClose() {
    if (guard.current?.()) return false;
    if (modal.resume) {
      show(modal.resume);
      return false;
    }
    close();
    return true;
  }
  function notify(msg) {
    clearTimeout(timer.current);
    say(msg);
    timer.current = setTimeout(
      () => say(""),
      msg.deleted ? 7000 : msg.mood ? 3200 : 2800,
    );
  }
  function go(p, currentMonth = false) {
    setMonthly(currentMonth);
    setAnalysis(false);
    pageTo(p);
    tab(0);
    query("");
    close();
    window.scrollTo(0, 0);
  }
  const nextEvent = items.reduce((next, i) => {
    const time = reminders(i).find((t) => t > now);
    return time ? Math.min(next, time) : next;
  }, Infinity);
  useEffect(() => {
    if (nextEvent === Infinity || nextEvent - now > day) return;
    const timeout = setTimeout(
      () => tick(Date.now()),
      Math.max(0, nextEvent - Date.now()) + 1,
    );
    return () => clearTimeout(timeout);
  }, [nextEvent, now]);
  useEffect(() => {
    history.replaceState(null, "", "/");
    const refresh = () => tick(Date.now());
    const interval = setInterval(refresh, 10000);
    window.addEventListener("focus", refresh);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", (e) => {
        if (e.data === "check") {
          refresh();
          open("alerts");
        }
      });
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => (store.supported ? store.sync(initial) : false))
        .then(setPush)
        .catch(() => {
          if (store.supported && Notification.permission === "granted")
            notify("알림 일정을 확인하지 못했어요.");
        });
    }
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const dialogOpen = Boolean(type);
  const pendingRefresh = useRef(false);
  React.useLayoutEffect(() => {
    if (!channel) return;
    let current = true;
    async function refreshItems() {
      pendingRefresh.current = true;
      if (dialogOpen) return;
      const latest = await store.load();
      if (current) {
        pendingRefresh.current = false;
        set(latest);
      }
    }
    channel.onmessage = refreshItems;
    if (pendingRefresh.current) refreshItems();
    return () => {
      current = false;
      channel.onmessage = null;
    };
  }, [dialogOpen]);
  useEffect(() => {
    // One history entry per open dialog, including its internal steps.
    if (!dialogOpen) {
      if (history.state?.samalDialog) history.back();
      return;
    }
    const push = () =>
      history.pushState({ samalDialog: true }, "", location.href);
    if (!history.state?.samalDialog) push();
    function back() {
      if (!history.state?.samalDialog && !requestClose()) push();
    }
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [dialogOpen]);
  async function update(next, msg, after, archive = samples, categoryChanges) {
    let data;
    try {
      data = await store.save(
        [
          ...next,
          ...archive,
          ...trash.filter(
            (t) =>
              !(type === "purge" && t.id === id) &&
              !next.some((n) => n.id === t.id),
          ),
        ],
        type,
        type === "add" ? draftRef.current : id,
        categoryChanges,
        stored,
      );
    } catch (error) {
      if (error?.message === "conflict") {
        pendingRefresh.current = true;
        notify(
          "다른 탭에서 이 상품을 변경했어요. 창을 닫고 최신 기록을 확인해 주세요.",
        );
        return;
      }
      notify("저장 공간이 부족하거나 접근할 수 없어요.");
      return;
    }
    set(data);
    tick(Date.now());
    channel?.postMessage("update");
    const remaining =
      type === "check" &&
      !progress(item, now).ready &&
      ordered(
        data.filter((i) => !i.deletedAt && !i.sample),
        now,
      ).find((i) => i.id !== id && progress(i, now).due);
    if (modal.resume) show(modal.resume);
    else if (remaining)
      show({
        type: "check",
        id: remaining.id,
        total: modal.total,
        previous: id,
      });
    else show(after ? { type: after, id, checked: type === "check" } : {});
    say("");
    if (!after) notify(msg);
    if (push)
      store
        .sync(data)
        .catch(() => notify("저장했지만 알림 동기화에 실패했어요."));
  }
  function commit(value, msg, after) {
    const exists = items.some((i) => i.id === value.id);
    if (!exists) {
      pageTo(0);
      window.scrollTo(0, 0);
      if (
        !push &&
        store.supported &&
        Notification.permission === "default" &&
        !items.length
      )
        after = "prompt";
    }
    update(
      exists
        ? items.map((i) => (i.id === value.id ? value : i))
        : [value, ...items],
      msg,
      after,
    );
  }
  async function toggle() {
    wait(true);
    try {
      if (push) await store.disable();
      else await store.sync(items, true);
      setPush(!push);
      if (type === "prompt") close();
      notify(push ? "알림을 껐어요." : "알림을 켰어요.");
    } catch (e) {
      notify(
        /[가-힣]/.test(e.message)
          ? e.message
          : "알림 연결 실패 · 브라우저 권한과 네트워크를 확인해 주세요.",
      );
    } finally {
      wait(false);
    }
  }
  function restore(row) {
    const { deletedAt, ...original } = row;
    update([original, ...items], "상품을 복원했어요.");
  }
  function select(i) {
    open(
      i.status === "bought"
        ? "review"
        : progress(i, now).due
          ? "check"
          : "detail",
      i,
    );
  }
  const tabs =
    page === 1
      ? ["전체", "고민 중", "결정 대기"]
      : ["전체", "구매했어요", "내려놓았어요", ...(hasReturns ? ["반품"] : [])];
  const selectedTab = filter < tabs.length ? filter : 0;
  const list = (page === 1 ? active : records).filter(
    (i) =>
      (i.name + " " + categoryOf(i))
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (!selectedTab ||
        (page === 1
          ? progress(i, now).ready
            ? 2
            : 1
          : isReturned(i)
            ? 3
            : i.status === "bought"
              ? 1
              : 2) === selectedTab),
  );
  const card = (item) => (
    <Card
      key={item.id}
      {...{ item, open, now, select }}
      showCategory={page !== 0}
    />
  );
  const cards = (arr) =>
    arr.length ? (
      <div className="rows">
        {page === 2
          ? Array.from(groupRecords(arr), ([dayKey, records]) => (
              <section className="recordDay" key={dayKey}>
                <h2 className="recordDate">
                  <time dateTime={dayKey}>
                    {new Date(records[0].closed).getFullYear() !==
                      new Date(now).getFullYear() && dayKey.slice(0, 4) + "년 "}
                    {date(records[0].closed, true)}
                  </time>
                </h2>
                {records.map(card)}
              </section>
            ))
          : arr.map(card)}
      </div>
    ) : (
      <div className="empty">
        <img src="/fish.svg" width="61" alt="" />
        {selectedTab || search
          ? "조건에 맞는 상품이 없어요."
          : page === 2
            ? monthly
              ? "이번 달에 결정을 마친 상품이 없어요."
              : "결정을 마친 상품이 여기에 모여요."
            : "고민 중인 상품이 없어요."}
        {!filter && !search && page === 1 && (
          <button className="secondary" onClick={() => open("add")}>
            첫 상품 담기
          </button>
        )}
      </div>
    );
  const bellSetting = (
    <>
      <div className="line setting">
        <span>
          <BellRing />
          브라우저 알림
        </span>
        <button
          className="switch"
          role="switch"
          aria-checked={push}
          aria-label="브라우저 알림"
          disabled={busy || !store.supported}
          onClick={toggle}
        >
          <i />
        </button>
      </div>
      <p className="muted">
        {store.supported
          ? "마음 확인일과 구매 14일 후에 알려드려요."
          : "이 브라우저에서는 알림을 지원하지 않아요."}
      </p>
    </>
  );
  return (
    <>
      <header>
        <div className="shell bar">
          <button className="brand" onClick={() => go(0)}>
            <img src="/fish.svg" alt="" />
            사말아?
          </button>
          <nav aria-label="주요 메뉴">
            {pages.map((p, j) => {
              const Icon = icons[j];
              return (
                <React.Fragment key={p}>
                  {j === 2 && (
                    <button
                      className="mobilePlus"
                      onClick={() => open("add")}
                      aria-label="상품 담기"
                    >
                      <Plus />
                    </button>
                  )}
                  <button
                    aria-current={page === j ? "page" : undefined}
                    onClick={() => go(j)}
                  >
                    <Icon />
                    {p}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
          <div className="right">
            <button
              className="icon bell"
              aria-label={"알림 " + alerts.length + "개"}
              onClick={() => open("alerts")}
            >
              <Bell />
              {alerts.length > 0 && <i />}
            </button>
            <button className="primary add" onClick={() => open("add")}>
              <Plus size={19} />
              상품 담기
            </button>
          </div>
        </div>
      </header>
      <main className="shell">
        {page === 0 ? (
          <>
            <section className="hero compactSea">
              <Sea
                hasItems={!!active.length}
                review={!!reviewsDue.length && todo === reviewsDue}
              />
              <div className="copy">
                <h1>
                  {dueItems.length
                    ? "지금도 갖고 싶나요?"
                    : decisions.length
                      ? "이제 결정해 볼까요?"
                      : reviewsDue.length
                        ? "요즘 잘 쓰고 있나요?"
                        : active.length
                          ? "천천히 고민해 봐요."
                          : "요즘 뭘 갖고 싶어요?"}
                </h1>
                {todo.length > 0 ? (
                  <button
                    className="primary"
                    aria-label={actionText(todo[0], now)}
                    onClick={() => select(todo[0])}
                  >
                    <span>
                      {actionText(todo[0], now)} ({todo.length})
                    </span>
                    <ArrowRight size={18} />
                  </button>
                ) : active.length > 0 ? (
                  <p className="nextCheck">
                    다음 확인 ·{" "}
                    {when(Math.min(...active.map((i) => reminders(i)[0])), now)}
                  </p>
                ) : null}
              </div>
            </section>
            <div className="homeActions">
              <Budget home items={items} now={now} />
              <form
                className="quickAdd"
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = e.currentTarget.elements.address;
                  const link = input.value.trim();
                  input.value = "";
                  open("add", { link });
                }}
              >
                <input
                  name="address"
                  onPaste={(e) => {
                    const file = e.clipboardData.files?.[0];
                    if (file?.type.startsWith("image/")) {
                      e.preventDefault();
                      open("add", { file });
                      return;
                    }
                    const link = e.clipboardData.getData("text/plain").trim();
                    const parsed = parseShare(link);
                    if (!parsed.link && !(parsed.price && parsed.name)) return;
                    e.preventDefault();
                    e.currentTarget.value = "";
                    open("add", { link });
                  }}
                  aria-label="상품 링크로 담기"
                  placeholder="링크·사진 붙여넣기"
                  inputMode="url"
                  autoCapitalize="none"
                />
                <button className="primary">
                  {items.length ? "새 상품 담기" : "첫 상품 담기"}
                </button>
              </form>
            </div>
            {!items.length ? (
              <details className="intro">
                <summary>사용법과 예시 보기</summary>
                <Welcome open={open} />
              </details>
            ) : (
              <div className="desk homeList">
                <section>
                  <div className="sectionHead line">
                    <h2>
                      고민함 <em>{active.length}</em>
                    </h2>
                    <button className="text" onClick={() => go(1)}>
                      전체 보기 <ChevronRight />
                    </button>
                  </div>
                  {cards(active.slice(0, 4))}
                </section>
              </div>
            )}
          </>
        ) : page !== 3 ? (
          <section className="library">
            <div className="line libraryTitle">
              <h1>{page === 1 ? "고민함" : "소비 기록"}</h1>
              {page === 2 && (
                <div
                  className="periodSwitch"
                  role="group"
                  aria-label="소비 기록 기간"
                >
                  {["이번 달", "전체 기간"].map((label, index) => (
                    <button
                      key={label}
                      aria-pressed={monthly === (index === 0)}
                      onClick={() => {
                        setMonthly(index === 0);
                        tab(0);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {page === 2 && (
              <>
                <Stats items={records} />
                <div
                  className="recordSwitch"
                  role="group"
                  aria-label="소비 기록 보기"
                >
                  <button
                    aria-pressed={!analysis}
                    onClick={() => setAnalysis(false)}
                  >
                    <List size={18} /> 소비 내역
                  </button>
                  <button
                    aria-pressed={analysis}
                    onClick={() => setAnalysis(true)}
                  >
                    <ChartNoAxesCombined size={18} /> 소비 분석
                  </button>
                </div>
                {analysis && (
                  <>
                    {hasReturns && (
                      <p className="muted">
                        반품 {records.filter(isReturned).length}개 · 환불 반영
                      </p>
                    )}
                    {report?.compare && (
                      <div className="advice">
                        <b>지난달 전체 지출 {money(report.last)}</b>
                        <div>
                          이번 달 현재까지 {money(report.current)} ·{" "}
                          {report.current === report.last
                            ? "지난달과 같아요."
                            : "지난달보다 " +
                              money(Math.abs(report.current - report.last)) +
                              (report.current > report.last
                                ? " 더 썼어요."
                                : " 덜 썼어요.")}
                        </div>
                      </div>
                    )}
                    <CategoryReport
                      items={items}
                      since={monthly ? monthStart : 0}
                      onGroup={(group) => {
                        say("");
                        show({ type: "category", group });
                      }}
                    />
                    <Insights records={records} />
                  </>
                )}
              </>
            )}
            {(page === 1 || !analysis) && (
              <>
                {(page === 1 ? active.length : records.length) > 0 && (
                  <div className="tools">
                    <div className="tabs">
                      {tabs.map((t, j) => (
                        <button
                          key={j}
                          aria-pressed={selectedTab === j}
                          onClick={() => tab(j)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <label className="search">
                      <Search size={18} />
                      <input
                        placeholder="상품명 또는 카테고리 검색"
                        aria-label="상품 검색"
                        value={search}
                        onChange={(e) => query(e.target.value)}
                      />
                    </label>
                  </div>
                )}
                {cards(list)}
              </>
            )}
          </section>
        ) : (
          <section className="settings">
            <h1>설정</h1>
            <div className="panel">{bellSetting}</div>
            <div className="panel">
              <h3>나의 데이터</h3>
              <p>이 브라우저의 데이터를 지우면 기록도 사라져요.</p>
              <Backup
                preview={(data, plan) => {
                  say("");
                  show({ type: "restoreBackup", data, plan });
                }}
              />
              {trash.length > 0 && (
                <details>
                  <summary>최근 삭제한 상품 {trash.length}개</summary>
                  {trash.map((row) => (
                    <div className="trashRow" key={row.id}>
                      <span>
                        {row.name}{" "}
                        <small>
                          {Math.ceil(30 - (now - row.deletedAt) / day)}일 남음
                        </small>
                      </span>
                      <button
                        className="text accent"
                        onClick={() => restore(row)}
                      >
                        복원
                      </button>
                      <button
                        className="text danger"
                        onClick={() => open("purge", row)}
                      >
                        영구 삭제
                      </button>
                    </div>
                  ))}
                </details>
              )}
              {samples.length > 0 && (
                <>
                  <details>
                    <summary>이전에 사용한 예시 {samples.length}개</summary>
                    <p>
                      고민함과 소비 기록에서 제외했어요. 직접 수정한 예시도
                      여기서 확인할 수 있어요.
                    </p>
                    {samples.map((s) => (
                      <details key={s.id}>
                        <summary>
                          {s.name} · {money(s.price)}
                        </summary>
                        <p>{s.reason}</p>
                        <History item={s} />
                        <p>
                          {labels[s.status]} {s.review}
                        </p>
                      </details>
                    ))}
                  </details>
                  <button className="secondary" onClick={() => open("clear")}>
                    예시 상품 및 기록 삭제
                  </button>
                </>
              )}
            </div>
            <details className="panel">
              <summary>사말아? 사용법</summary>
              <p>
                상품을 담고 고민 기간을 정해 보세요. 중간에 마음을 확인하고
                마지막 날에는 구매하거나 내려놓을 수 있어요. 확신이 없으면
                기간을 연장해도 좋아요.
              </p>
              <p>
                등록한 시각부터 24시간을 하루로 계산해요. 구매 후에는 기록에서
                언제든 만족도를 남길 수 있어요.
              </p>
              <button className="secondary" onClick={() => open("demo")}>
                예시로 체험하기
              </button>
            </details>
          </section>
        )}
      </main>

      {type && (
        <Drawer
          key={type + id}
          close={requestClose}
          title={
            type === "category"
              ? modal.group.name + " · " + modal.group.items.length + "개"
              : type === "check" && modal.total > 1
                ? "오늘의 마음 확인 · " +
                  (modal.total - dueItems.length + 1) +
                  " / " +
                  modal.total
                : titles[type]
          }
          manage={type === "detail" ? () => open("menu", item) : undefined}
        >
          {type === "category" && (
            <CategoryEditor
              group={modal.group}
              guard={guard}
              dismiss={close}
              onSave={(changes) =>
                update(
                  items.map((i) =>
                    changes.has(i.id)
                      ? { ...i, category: changes.get(i.id) }
                      : i,
                  ),
                  "카테고리를 수정했어요.",
                  undefined,
                  samples,
                  changes,
                )
              }
            />
          )}
          {(type === "add" || type === "edit") && (
            <Entry
              items={items}
              draftRef={draftRef}
              share={modal.share}
              seedLink={modal.seedLink}
              seedFile={modal.seedFile}
              item={item}
              commit={commit}
              now={now}
              guard={guard}
              dismiss={(keep) => {
                close();
                if (keep) notify("이 브라우저에 임시 저장했어요.");
              }}
            />
          )}
          {type === "demo" && <Demo open={open} />}
          {(type === "check" || type === "editScore") && (
            <>
              <Checkin
                item={item}
                index={modal.index}
                onSave={(next) => commit(next, "", "detail")}
              />
              {modal.previous && (
                <button
                  className="text defer"
                  onClick={() => {
                    const previous = items.find((i) => i.id === modal.previous);
                    show({
                      type: "editScore",
                      id: previous.id,
                      index: previous.checks.length - 1,
                      resume: modal,
                    });
                  }}
                >
                  직전 마음 수정
                </button>
              )}
            </>
          )}
          {type === "detail" && (
            <Detail
              {...{ item, now, open, commit }}
              hint={insight(item, items)}
              done={modal.checked && !dueItems.length}
              nextItem={modal.checked && dueItems[0]}
            />
          )}
          {type === "extend" && <Extend {...{ item, commit, now }} />}
          {["purchase", "editPurchase", "refund"].includes(type) && (
            <Transaction
              items={items}
              {...{ item, commit, now, guard }}
              mode={type}
              dismiss={close}
            />
          )}
          {type === "reopen" && (
            <>
              <Mini item={item} />
              <p>
                처음 정한 일정과 마음 기록을 유지한 채 고민함으로 돌려보내요.
                이번 결정과 만족도, 반품·환불 기록은 지워져요.
              </p>
              <button
                className="primary wide"
                onClick={() => commit(reopen(item), "고민함으로 옮겼어요.")}
              >
                고민함으로 되돌리기
              </button>
              <button
                className="secondary wide"
                onClick={() => open("menu", item)}
              >
                취소
              </button>
            </>
          )}
          {type === "menu" && (
            <>
              <Mini item={item} />
              <div className="choices">
                <button onClick={() => open("detail", item)}>
                  <Heart />
                  상세 보기
                </button>
                <button onClick={() => open("edit", item)}>
                  <Pencil />
                  {item.status === "bought" ? "상품 정보 수정" : "수정하기"}
                </button>
                {item.status === "bought" && (
                  <button onClick={() => open("editPurchase", item)}>
                    <ReceiptText />
                    구매 기록 수정
                  </button>
                )}
                {item.status === "active" ? (
                  <button onClick={() => open("purchase", item)}>
                    <ReceiptText />
                    이미 구매했어요
                  </button>
                ) : (
                  <button onClick={() => open("reopen", item)}>
                    <Undo2 />
                    결정 되돌리기
                  </button>
                )}
                {item.status === "bought" && (
                  <button onClick={() => open("refund", item)}>
                    <RotateCcw />
                    반품·환불 기록
                  </button>
                )}
                {item.link && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer">
                    <Link2 />
                    상품 링크 열기
                  </a>
                )}
                <button className="danger" onClick={() => open("delete", item)}>
                  <Trash2 />
                  삭제하기
                </button>
              </div>
            </>
          )}
          {type === "review" && (
            <>
              <Mini item={item} />
              <p>구매한 상품, 요즘 잘 사용하고 있나요?</p>
              <div className="choices">
                {reviews.map((review) => (
                  <button
                    key={review}
                    onClick={() =>
                      review === returnedReview
                        ? open("refund", item)
                        : commit({ ...item, review }, "만족도를 기록했어요.")
                    }
                  >
                    {review}
                    {item.review === review && <Check />}
                  </button>
                ))}
              </div>
            </>
          )}
          {(type === "pass" || type === "editReason") && (
            <Pass {...{ item, commit, guard }} dismiss={close}>
              <Mini item={item} />
              {type === "pass" && <p>구매하지 않기로 한 상품으로 기록해요.</p>}
            </Pass>
          )}
          {type === "purge" && item && (
            <>
              <Mini item={item} />
              <p>이 기기에서 복원할 수 없어요. 기존 백업 파일은 유지돼요.</p>
              <div className="actions decisionPair">
                <button className="secondary" onClick={close}>
                  취소
                </button>
                <button
                  className="primary red"
                  onClick={() => update(items, "영구 삭제했어요.")}
                >
                  영구 삭제
                </button>
              </div>
            </>
          )}
          {type === "delete" && (
            <>
              <Mini item={item} />
              <p>설정의 최근 삭제한 상품에서 30일 동안 복원할 수 있어요.</p>
              <button
                className="primary wide red"
                onClick={() =>
                  update(
                    items.map((i) =>
                      i.id === id ? { ...i, deletedAt: Date.now() } : i,
                    ),
                    { deleted: id },
                  )
                }
              >
                삭제하기
              </button>
            </>
          )}
          {type === "restoreBackup" && (
            <Restore
              guard={guard}
              close={close}
              data={modal.data}
              plan={modal.plan}
              finish={({ merged, items, drafts }) => {
                set(merged);
                tick(Date.now());
                close();
                channel?.postMessage("update");
                notify(
                  "상품 " +
                    items.length +
                    "개와 초안 " +
                    drafts.length +
                    "개를 복원했어요.",
                );
                if (push)
                  store
                    .sync(merged)
                    .catch(() =>
                      notify("복원했지만 알림 일정을 확인하지 못했어요."),
                    );
              }}
            />
          )}
          {type === "clear" && (
            <>
              <p>
                직접 등록한 상품과 기록은 그대로 유지돼요. 예시 상품을
                수정했다면 수정 내용도 함께 삭제돼요.
              </p>
              <button
                className="primary wide"
                onClick={() => update(items, "예시를 지웠어요.", null, [])}
              >
                예시 지우기
              </button>
            </>
          )}
          {type === "prompt" && (
            <>
              <p>
                마음을 확인할 때 알려드릴까요? 알림에는 상품명과 사진이 보이지
                않아요.
              </p>
              <button className="primary wide" onClick={toggle} disabled={busy}>
                {busy ? "연결 중…" : "알림 켜기"}
              </button>
              <button className="secondary wide" onClick={close}>
                나중에 할게요
              </button>
            </>
          )}
          {type === "alerts" && (
            <>
              {!alerts.length && <p>지금 확인할 알림이 없어요.</p>}
              {alerts.map((i) => (
                <button className="notice" key={i.id} onClick={() => select(i)}>
                  <div className="picture">
                    <ImageBox item={i} />
                  </div>
                  <div>
                    <b>{i.name}</b>
                    <small>
                      {money(i.price)} · {actionText(i, now)}
                    </small>
                  </div>
                  <ChevronRight />
                </button>
              ))}
              {bellSetting}
            </>
          )}
          {toast && !toast.mood && (
            <div className="toast" role="status">
              {toast}
            </div>
          )}
        </Drawer>
      )}
      {!type && toast?.mood && (
        <Reaction mood={toast.mood} close={() => say("")} />
      )}
      {!type && toast && !toast.mood && (
        <div className="toast" role="status">
          {toast.deleted ? (
            <span>
              상품을 삭제했어요.{" "}
              <button
                className="undoDelete"
                onClick={() => {
                  const row = trash.find((i) => i.id === toast.deleted);
                  if (row) restore(row);
                }}
              >
                되돌리기
              </button>
            </span>
          ) : (
            toast
          )}
        </div>
      )}
    </>
  );
}
const root = createRoot(document.getElementById("root"));
store
  .load()
  .then((initial) => root.render(<App initial={initial} />))
  .catch(() =>
    root.render(
      <p>
        이 브라우저에서 저장소를 열 수 없어요. 사이트 데이터 저장을 허용한 뒤
        새로고침해 주세요.
      </p>,
    ),
  );
