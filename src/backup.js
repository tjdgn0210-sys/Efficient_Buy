import { periods, productLink, day } from "./model.js";
const time = (n) => Number.isSafeInteger(n) && n >= 0 && n < 8640000000000000;
const amount = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 999999999999;
const score = (n) => Number.isInteger(n) && n >= 1 && n <= 5;
const validImage = (s) =>
  !s ||
  /^data:image\/(?:jpeg|webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(s) ||
  /^\/item\d+\.webp$/.test(s);
function check(ok) {
  if (!ok) throw Error("invalid");
}
function common(i) {
  check(i && typeof i === "object" && !Array.isArray(i));
  for (const k of [
    "name",
    "img",
    "category",
    "reason",
    "decisionReason",
    "link",
    "review",
  ])
    check(i[k] == null || typeof i[k] === "string");
  check(validImage(i.img));
}
function validate(data) {
  check(
    data?.format === "samala" &&
      data.version === 1 &&
      time(data.created) &&
      Array.isArray(data.items) &&
      Array.isArray(data.drafts),
  );
  const ids = new Set();
  for (const i of data.items) {
    common(i);
    check(
      !i.sample &&
        typeof i.id === "string" &&
        i.id &&
        !ids.has(i.id) &&
        i.name &&
        amount(i.price) &&
        periods.includes(i.days),
    );
    ids.add(i.id);
    check(
      ["active", "passed", "bought"].includes(i.status) &&
        time(i.start) &&
        time(i.created) &&
        (i.status === "active" ? i.closed == null : time(i.closed)),
    );
    check(
      (!i.link || productLink(i.link)) && (!i.deletedAt || time(i.deletedAt)),
    );
    check(i.listedPrice == null || amount(i.listedPrice));
    check(
      i.returnInfo == null ||
        (amount(i.returnInfo.amount) && i.returnInfo.amount <= i.price),
    );
    check(i.previousDays == null || amount(i.previousDays));
    check(i.initialDays == null || periods.includes(i.initialDays));
    check(
      Array.isArray(i.checks) &&
        i.checks.length &&
        i.checks.every((c) => time(c.at) && score(c.score)),
    );
  }
  const keys = new Set();
  for (const [key, d] of data.drafts) {
    check(
      typeof key === "string" &&
        key.startsWith("draft:") &&
        !keys.has(key) &&
        (key.startsWith("draft:new") || ids.has(key.slice(6))),
    );
    keys.add(key);
    common(d);
    check(
      d.price == null ||
        (typeof d.price === "string" && /^\d{0,12}$/.test(d.price)),
    );
    check(d.score == null || score(d.score));
    check(d.days == null || periods.includes(d.days));
    check(d.updated == null || time(d.updated));
  }
}
async function digest(data) {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(JSON.stringify(data)),
  );
  return Array.from(new Uint8Array(hash), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
export async function encodeBackup(snapshot) {
  const data = {
    format: "samala",
    version: 1,
    created: Date.now(),
    items: snapshot.items,
    drafts: snapshot.drafts,
  };
  validate(data);
  return JSON.stringify({ data, checksum: await digest(data) });
}
export async function decodeBackup(text) {
  const { data, checksum } = JSON.parse(text);
  validate(data);
  check(checksum === (await digest(data)));
  return data;
}
export function additions(data, current) {
  const ids = new Set(current.items.map((i) => i.id));
  const keys = new Set(current.drafts.map(([key]) => key));
  const items = data.items.filter(
    (i) =>
      !ids.has(i.id) && (!i.deletedAt || Date.now() - i.deletedAt < 30 * day),
  );
  const added = new Set(items.map((i) => i.id));
  const drafts = data.drafts.filter(
    ([key]) =>
      !keys.has(key) &&
      (key.startsWith("draft:new") || added.has(key.slice(6))),
  );
  return {
    items,
    drafts,
    skipped:
      data.items.length + data.drafts.length - items.length - drafts.length,
  };
}
