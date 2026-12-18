import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { readProduct } from "./product.js";
import { productKey, suggest } from "./src/assist.js";

const minute = 60000,
  retention = 7 * 24 * 60 * minute;
export function createCatalog(
  path,
  fetchProduct = readProduct,
  now = Date.now,
) {
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS products(
 id TEXT PRIMARY KEY, name TEXT NOT NULL,price TEXT NOT NULL,img TEXT,category TEXT NOT NULL,checked INTEGER NOT NULL
 );
 CREATE INDEX IF NOT EXISTS product_age ON products(checked);`);
  const get = db.prepare(
    "SELECT name,price,img,category,checked FROM products WHERE id=?",
  );
  const save = db.prepare(
    "INSERT OR REPLACE INTO products VALUES(?,?,?,?,?,?)",
  );
  const prune = db.prepare(
    "DELETE FROM products WHERE checked<? OR id IN (SELECT id FROM products ORDER BY checked DESC LIMIT -1 OFFSET 500)",
  );
  const pending = new Map();
  async function lookup(link) {
    if (
      typeof link !== "string" ||
      !/^https?:\/\//i.test(link) ||
      link.length > 6000
    )
      throw Error("bad link");
    const url = new URL(link);
    if (url.username || url.password || url.port) throw Error("bad link");
    const id = createHash("sha256")
      .update("v2:" + (productKey(link) || url.href))
      .digest("hex");
    const cached = get.get(id),
      age = now() - cached?.checked;
    if (cached && age >= 0 && age < (cached.img ? 15 : 2) * minute)
      return { ...cached, source: "cache" };
    if (pending.has(id)) return pending.get(id);
    if (pending.size >= 6) throw Error("busy");
    const job = (async () => {
      let data;
      try {
        data = await fetchProduct(link);
      } catch (error) {
        if (cached && age < retention && ![404, 410].includes(error.status))
          return { ...cached, source: "stale" };
        if ([404, 410].includes(error.status))
          db.prepare("DELETE FROM products WHERE id=?").run(id);
        throw error;
      }
      if (
        !data.name ||
        !data.price ||
        /^(Access Denied|Forbidden|Just a moment|로그인|페이지를 찾을 수 없|잠시만\s*기다)/i.test(
          data.name,
        )
      ) {
        if (cached && age < retention) return { ...cached, source: "stale" };
        if (!data.name || !data.price) return { ...data, source: "partial" };
        throw Error("not product");
      }
      const checked = now();
      const img =
        data.img ||
        (cached?.name === data.name && age < retention ? cached.img : null);
      const category = suggest(
        { name: data.name, link, trail: data.trail },
        [],
      ).category;
      // 가격이 확실하지 않으면 저장하지 않는다(다음에도 사용자에게 고르게 한다).
      if (data.sure !== false) {
        save.run(id, data.name, data.price, img, category, checked);
        prune.run(checked - retention);
      }
      return { ...data, img, category, checked, source: "live" };
    })();
    pending.set(id, job);
    try {
      return await job;
    } finally {
      pending.delete(id);
    }
  }
  return { lookup, close: () => db.close() };
}
let local;
export async function productHandler(req, res) {
  if (req.headers["sec-fetch-site"] === "cross-site")
    return res.sendStatus(403);
  res.set("Cache-Control", "no-store");
  try {
    if (!local) {
      mkdirSync(".private", { recursive: true });
      local = createCatalog(".private/products.sqlite");
    }
    res.json(await local.lookup(req.body?.link));
  } catch (e) {
    res
      .status(422)
      .json({
        error: [401, 403, 429].includes(e.status)
          ? "restricted"
          : e.status === 404
            ? "missing"
            : "unavailable",
      });
  }
}
