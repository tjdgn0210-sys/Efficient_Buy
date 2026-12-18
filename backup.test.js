import test from "node:test";
import assert from "node:assert/strict";
import { additions, decodeBackup, encodeBackup } from "./src/backup.js";
import { sample, day } from "./src/model.js";
const item = {
  ...sample(Date.now())[4],
  sample: false,
  returnInfo: { amount: 5000 },
};
const snapshot = { items: [item], drafts: [["draft:new:1", { name: "초안" }]] };
test("백업 왕복과 손상 감지", async () => {
  const text = await encodeBackup(snapshot);
  const data = await decodeBackup(text);
  assert.deepEqual(data.items, snapshot.items);
  assert.deepEqual(data.drafts, snapshot.drafts);
  await assert.rejects(decodeBackup(text.replace("초안", "변경")));
  await assert.rejects(
    encodeBackup({
      ...snapshot,
      items: [{ ...item, link: "javascript:alert(1)" }],
    }),
  );
});
test("현재 기록과 초안을 덮어쓰지 않고 만료된 삭제 항목을 제외한다", () => {
  const data = {
    ...snapshot,
    items: [item, { ...item, id: "expired", deletedAt: Date.now() - 31 * day }],
  };
  assert.deepEqual(additions(data, snapshot), {
    items: [],
    drafts: [],
    skipped: 3,
  });
});
