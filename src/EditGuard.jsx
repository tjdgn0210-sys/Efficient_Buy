import React, { useImperativeHandle, useState } from "react";

// Keep the form mounted so canceling a close preserves native select values.
export function EditGuard({ guard, dirty, dismiss, children }) {
  const [asking, setAsking] = useState(false);
  useImperativeHandle(
    guard,
    () => () => {
      if (!dirty) return false;
      setAsking((show) => !show);
      return true;
    },
    [dirty],
  );
  return (
    <>
      <div hidden={asking}>{children}</div>
      {asking && (
        <div className="draftPrompt">
          <h3>수정한 내용을 버릴까요?</h3>
          <p>저장하지 않고 닫으면 변경한 내용이 사라져요.</p>
          <button
            className="primary wide"
            autoFocus
            onClick={() => setAsking(false)}
          >
            계속 수정하기
          </button>
          <button className="text defer danger" onClick={dismiss}>
            변경 내용 버리기
          </button>
        </div>
      )}
    </>
  );
}
