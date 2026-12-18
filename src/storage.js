import { reminders } from "./model";
import { additions } from "./backup";
const db = new Promise((resolve, reject) => {
  const request = indexedDB.open("still-wish", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("data");
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
async function read(key) {
  const store = (await db).transaction("data").objectStore("data");
  return new Promise((resolve, reject) => {
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function load() {
  const rows = (await read("items")) ?? [];
  if (!rows.some(expired)) return rows;
  let kept;
  await write((store) => {
    const req = store.get("items");
    req.onsuccess = () => {
      kept = req.result.filter((i) => !expired(i));
      store.put(kept, "items");
    };
  });
  return kept;
}
const expired = (i) => i.deletedAt && Date.now() - i.deletedAt >= 30 * 86400000;
// Read records and drafts together. Recheck conflicts inside the restore transaction.
export async function backupSnapshot(incoming) {
  const tx = (await db).transaction(
    "data",
    incoming ? "readwrite" : "readonly",
  );
  const store = tx.objectStore("data");
  return new Promise((resolve, reject) => {
    let result;
    const items = store.get("items");
    const range = IDBKeyRange.bound("draft:", "draft;", false, true);
    const keys = store.getAllKeys(range);
    const values = store.getAll(range);
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => resolve(result);
    values.onsuccess = () => {
      const all = items.result ?? [];
      const drafts = keys.result.map((key, n) => [key, values.result[n]]);
      if (!incoming) {
        const live = all.filter((i) => !i.sample && !expired(i));
        const ids = new Set(live.map((i) => i.id));
        result = {
          items: live,
          drafts: drafts.filter(
            ([k]) => k.startsWith("draft:new") || ids.has(k.slice(6)),
          ),
        };
        return;
      }
      const extra = additions(incoming, { items: all, drafts });
      const merged = [...extra.items, ...all];
      if (extra.items.length) store.put(merged, "items");
      for (const [key, value] of extra.drafts) store.add(value, key);
      result = { ...extra, merged };
    };
  });
}
export async function drafts() {
  const store = (await db).transaction("data").objectStore("data");
  return new Promise((resolve, reject) => {
    const req = store.openCursor(IDBKeyRange.bound("draft:new", "draft:new~"));
    const list = [];
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const c = req.result;
      if (!c) return resolve(list.sort((a, b) => b.updated - a.updated));
      list.push({
        key: c.key.slice(6),
        name: c.value.name || c.value.link || "이름 없는 상품",
        updated: c.value.updated || 0,
      });
      c.continue();
    };
  });
}
const draftKey = (id) => "draft:" + (id ?? "new");
export async function loadDraft(id) {
  const data = await read(draftKey(id));
  if (data) delete data.updated;
  return data;
}
async function write(change, immediate = false) {
  const tx = (await db).transaction("data", "readwrite");
  change(tx.objectStore("data"));
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
    // Queue the commit before a reload can interrupt the request callbacks.
    if (immediate) tx.commit?.();
  });
}
export async function save(items, action, id, categoryChanges, original) {
  let merged,
    conflict = false;
  const before = new Map(original.map((i) => [i.id, i]));
  const after = new Map(items.map((i) => [i.id, i]));
  await write((store) => {
    // Read and merge in the same transaction so unrelated tab edits survive.
    const request = store.get("items");
    request.onsuccess = () => {
      const latest = request.result ?? [];
      const current = new Map(latest.map((i) => [i.id, i]));
      for (const [key, old] of before) {
        if (after.get(key) === old) continue;
        if (JSON.stringify(current.get(key)) !== JSON.stringify(old)) {
          conflict = true;
          store.transaction.abort();
          return;
        }
        if (after.has(key)) current.set(key, after.get(key));
        else current.delete(key);
      }
      merged = [...items.filter((i) => !before.has(i.id)), ...current.values()];
      store.put(merged, "items");
    };
    if (["add", "edit", "delete", "purge"].includes(action))
      store.delete(draftKey(id));
    // Invalidate only the superseded field, atomically with the new record.
    function forgetField(itemId, field) {
      const key = draftKey(itemId);
      const req = store.get(key);
      req.onsuccess = () => {
        const draft = req.result;
        if (!draft || !(field in draft)) return;
        delete draft[field];
        if (Object.keys(draft).length) store.put(draft, key);
        else store.delete(key);
      };
    }
    if (action === "purchase" || action === "reopen") forgetField(id, "price");
    categoryChanges?.forEach((_, itemId) => forgetField(itemId, "category"));
  }).catch((error) => {
    if (conflict) throw new Error("conflict");
    throw error;
  });
  return merged;
}
export function saveDraft(id, values) {
  return write((store) => {
    if (values) store.put({ ...values, updated: Date.now() }, draftKey(id));
    else store.delete(draftKey(id));
  }, true);
}
export async function photo(file) {
  const bitmap = await createImageBitmap(file);
  const c = document.createElement("canvas");
  const ratio = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  c.width = Math.round(bitmap.width * ratio);
  c.height = Math.round(bitmap.height * ratio);
  c.getContext("2d").drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  return c.toDataURL("image/webp", 0.85);
}
export const supported =
  "serviceWorker" in navigator &&
  "Notification" in window &&
  "PushManager" in window;
export async function sync(items, enable = false) {
  if (!supported) throw Error("이 환경에서는 웹 알림을 지원하지 않아요.");
  if (enable && (await Notification.requestPermission()) !== "granted")
    throw Error("브라우저 설정에서 알림을 허용해 주세요.");
  const { pushManager } = await navigator.serviceWorker.ready;
  let sub = await pushManager.getSubscription();
  if (enable && !sub) {
    const key = await fetch("/api/key").then((r) => r.text());
    sub = await pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: key,
    });
  }
  if (!sub) return false;
  const times = items
    .filter((i) => !i.sample && !i.deletedAt)
    .flatMap(reminders)
    .filter((t) => t > Date.now());
  const r = await fetch("/api/schedule", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sub, times }),
  });
  if (!r.ok) throw Error("알림 일정을 저장하지 못했어요.");
  return true;
}
export async function disable() {
  const sub = await (
    await navigator.serviceWorker.ready
  ).pushManager.getSubscription();
  if (sub) {
    await sync([]);
    if (!(await sub.unsubscribe())) throw Error("알림 해제에 실패했어요.");
  }
}
