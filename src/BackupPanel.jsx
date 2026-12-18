import React, { useState, useRef } from "react";
import { Download, Upload } from "lucide-react";
import { encodeBackup, decodeBackup, additions } from "./backup";
import { backupSnapshot } from "./storage";
import { dateValue } from "./model";

export function Backup({ preview }) {
  const input = useRef();
  const [status, note] = useState("");
  const [busy, wait] = useState(false);
  async function run(file) {
    wait(true);
    note("");
    try {
      const local = await backupSnapshot();
      if (file) {
        const data = await decodeBackup(await file.text());
        preview(data, additions(data, local));
      } else {
        if (!local.items.length && !local.drafts.length)
          return note("아직 백업할 기록이 없어요.");
        const json = await encodeBackup(local);
        const url = URL.createObjectURL(
          new Blob([json], { type: "application/json" }),
        );
        const a = document.createElement("a");
        a.href = url;
        a.download = "사말아-" + dateValue(Date.now()) + ".json";
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        note(
          "상품 " +
            local.items.length +
            "개와 초안 " +
            local.drafts.length +
            "개를 담았어요. 다운로드한 파일을 안전하게 보관해 주세요.",
        );
      }
    } catch {
      note(
        file
          ? "파일을 읽을 수 없어요. 사말아에서 저장한 원본 백업 파일인지 확인해 주세요."
          : "백업 파일을 만들지 못했어요. 저장 공간과 브라우저 설정을 확인해 주세요.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="backupBox">
      <div className="actions decisionPair">
        <button disabled={busy} className="secondary" onClick={() => run()}>
          <Download size={17} />
          백업 저장
        </button>
        <button
          disabled={busy}
          className="secondary"
          onClick={() => input.current.click()}
        >
          <Upload size={17} />
          파일 복원
        </button>
      </div>
      <input
        hidden
        ref={input}
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          const file = e.target.files[0];
          e.target.value = "";
          if (file) run(file);
        }}
      />
      <p className="muted" role="status">
        {busy
          ? "파일을 확인하고 있어요…"
          : status ||
            "사진, 마음 기록, 구매·환불 내역, 초안과 최근 삭제한 상품까지 파일 하나에 담아요. 파일은 암호화되지 않아요."}
      </p>
    </div>
  );
}
export function Restore({ data, plan, finish, guard, close }) {
  const [busy, wait] = useState(false);
  const [error, note] = useState("");
  React.useImperativeHandle(guard, () => () => busy, [busy]);
  const count = plan.items.length + plan.drafts.length;
  const deleted = plan.items.filter((i) => i.deletedAt).length;
  return (
    <>
      <p>{new Date(data.created).toLocaleString("ko-KR")} 백업</p>
      <div className="advice">
        <div className="line">
          추가할 상품 <b>{plan.items.length - deleted}개</b>
        </div>
        <div className="line">
          임시 저장 <b>{plan.drafts.length}개</b>
        </div>
        <div className="line">
          최근 삭제한 상품 <b>{deleted}개</b>
        </div>
      </div>
      <p className="muted">
        {count
          ? "현재 기록은 유지하고 없는 기록만 추가해요."
          : "새로 추가할 기록이 없어요."}{" "}
        {plan.skipped > 0 &&
          "중복되거나 보관 기간이 지난 기록 " +
            plan.skipped +
            "개는 건너뛰어요."}
      </p>
      {error && <p role="alert">{error}</p>}
      {!!count && (
        <button
          className="primary wide"
          disabled={busy}
          onClick={async () => {
            wait(true);
            try {
              finish(await backupSnapshot(data));
            } catch {
              wait(false);
              note(
                "복원하지 못했어요. 저장 공간을 확인해 주세요. 기존 기록은 그대로예요.",
              );
            }
          }}
        >
          {busy ? "복원 중…" : "복원하기"}
        </button>
      )}
      <button disabled={busy} className="secondary wide" onClick={close}>
        {count ? "취소" : "확인"}
      </button>
    </>
  );
}
