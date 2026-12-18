import React, { useState } from "react";
import { EditGuard } from "./EditGuard";
import {
  Armchair,
  Bike,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Headphones,
  Shapes,
  Shirt,
  Sparkles,
  SprayCan,
  Tag,
  Utensils,
} from "lucide-react";
import {
  categories,
  categoryOf,
  categoryReport,
  uncategorized,
  regretReview,
  netPrice,
  dateValue,
} from "./model";
import "./categories.css";

const icons = {
  "패션·잡화": Shirt,
  뷰티: Sparkles,
  "디지털·가전": Headphones,
  "가구·인테리어": Armchair,
  생활용품: SprayCan,
  식품: Utensils,
  "취미·여가": Bike,
  "도서·문구": BookOpen,
  기타: Shapes,
};
const metrics = {
  count: "구매 횟수",
  amount: "실제 지출",
  added: "담은 상품",
  passed: "내려놓은 상품",
  regret: "후회한 구매",
};
const emptyText = {
  count: "구매한 상품이 생기면 자주 산 카테고리를 보여드려요.",
  amount: "이 기간에 집계된 지출이 없어요.",
  added: "이 기간에 새로 담은 상품이 없어요.",
  passed: "이 기간에 내려놓은 상품이 없어요.",
  regret:
    "이 기간에 구매한 상품 중 ‘" + regretReview + "’를 선택한 상품이 없어요.",
};
const percent = new Intl.NumberFormat("ko-KR", {
  style: "percent",
  maximumFractionDigits: 1,
});
const won = (value) => value.toLocaleString("ko-KR") + "원";

export function CategorySelect({ item, onChange, label }) {
  const current = categoryOf(item);
  return (
    <span className="categorySelect">
      <select
        name="category"
        aria-label={label || item.name + " 카테고리"}
        defaultValue={current}
        onChange={onChange}
      >
        <option value={uncategorized}>{uncategorized}</option>
        {categories.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
      <ChevronDown size={17} aria-hidden="true" />
    </span>
  );
}

function CategoryRow({ row, metric, total, onGroup, leading }) {
  const Icon = icons[row.name] || Tag;
  const share = total ? row.value / total : 0;
  const unknown = row.name === uncategorized;
  const quantity = row.items.length + (metric === "count" ? "회" : "개");
  return (
    <li>
      <button
        className={"categoryRow" + (unknown ? " unknown" : "")}
        data-leading={leading || undefined}
        onClick={() => onGroup({ ...row, added: metric === "added" })}
      >
        <span className="categoryIcon">
          <Icon size={20} aria-hidden="true" />
        </span>
        <span className="categoryBody">
          <span className="categoryValues">
            <span className="categoryName">
              {row.name}
              <small>
                {total
                  ? share > 0 && share < 0.001
                    ? "0.1% 미만"
                    : percent.format(share)
                  : "—"}
              </small>
            </span>
            <span className="categoryValue">
              <small>{metric === "amount" ? quantity : won(row.amount)}</small>
              <b>{metric === "amount" ? won(row.amount) : quantity}</b>
            </span>
          </span>
          <span className="categoryTrack" aria-hidden="true">
            <span style={{ width: share * 100 + "%" }} />
          </span>
        </span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </li>
  );
}

function Ranking({ items, metric, since, onGroup }) {
  const [expanded, setExpanded] = useState(false);
  const { rows, total } = categoryReport(items, metric, since);
  if (!rows.length) return <p className="categoryHint">{emptyText[metric]}</p>;
  const known = rows.filter((row) => row.name !== uncategorized);
  const unknown = rows.find((row) => row.name === uncategorized);
  const visible = known.slice(0, expanded ? known.length : 3);
  if (unknown) visible.push(unknown);
  return (
    <>
      {metric === "regret" && (
        <p className="categoryHint">
          구매일 기준으로 ‘{regretReview}’를 선택한 상품만 모았어요.
        </p>
      )}
      {metric === "added" && (
        <p className="categoryHint">
          등록일 기준으로 고민함에 담은 모든 상품을 모았어요.
        </p>
      )}
      {metric === "amount" && (
        <p className="categoryHint">
          구매일 기준으로 결제 금액에서 환불액을 뺐어요.
        </p>
      )}
      <ul className="categoryRows">
        {visible.map((row) => (
          <CategoryRow
            key={row.name}
            leading={
              row !== unknown && row.value > 0 && row.value === known[0]?.value
            }
            {...{ row, metric, total, onGroup }}
          />
        ))}
      </ul>
      {unknown && (
        <p className="categoryHint">
          미분류를 누르면 상품별로 카테고리를 지정할 수 있어요.
        </p>
      )}
      {known.length > 3 && (
        <button
          className="categoryMore"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "접기" : "카테고리 전체 보기"} <ChevronDown size={16} />
        </button>
      )}
    </>
  );
}

export function CategoryReport({ items, since, onGroup }) {
  const [metric, setMetric] = useState("count");
  return (
    <section className="categoryReport" aria-labelledby="categoryHeading">
      <div className="line">
        <h2 id="categoryHeading">카테고리별 소비</h2>
        <div className="categorySelect metricSelect">
          <select
            aria-label="카테고리 통계 기준"
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
          >
            {Object.entries(metrics).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
      </div>
      <Ranking
        key={metric + "-" + since}
        {...{ items, metric, since, onGroup }}
      />
    </section>
  );
}

export function CategoryEditor({ group, onSave, guard, dismiss }) {
  const [changes, setChanges] = useState(new Map());
  const timestamp = (item) => (group.added ? item.created : item.closed);
  const sorted = [...group.items].sort((a, b) => timestamp(b) - timestamp(a));
  return (
    <EditGuard guard={guard} dirty={!!changes.size} dismiss={dismiss}>
      <form
        className="categoryEditor"
        onSubmit={(event) => {
          event.preventDefault();
          if (changes.size) onSave(changes);
        }}
      >
        <p>상품마다 카테고리를 바꿀 수 있어요.</p>
        {sorted.map((item) => (
          <div className="categoryItem" key={item.id}>
            <div>
              <b>{item.name}</b>
              <small>
                <time dateTime={dateValue(timestamp(item))}>
                  {new Date(timestamp(item)).toLocaleDateString("ko-KR")}
                </time>{" "}
                {group.added
                  ? "등록"
                  : item.status === "passed"
                    ? "내려놓음"
                    : "구매"}
              </small>
              <small>{won(group.net ? netPrice(item) : item.price)}</small>
            </div>
            <CategorySelect
              item={item}
              onChange={(e) => {
                const next = new Map(changes);
                if (e.target.value === categoryOf(item)) next.delete(item.id);
                else next.set(item.id, e.target.value);
                setChanges(next);
              }}
            />
          </div>
        ))}
        <button className="primary wide" disabled={!changes.size}>
          카테고리 저장하기
        </button>
      </form>
    </EditGuard>
  );
}
