import sharp from "sharp";
import { chromium } from "playwright-core";
import { parseDocument } from "htmlparser2";
import ipaddr from "ipaddr.js";
import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { decide, embeddedPairs, waitingTitle } from "./src/decide.js";
import { readerScript } from "./src/pageScript.js";

export { waitingTitle };

// 내려받은 HTML(브라우저 없이)에서 근거를 모은다. 화면에 보이는 가격은 알 수 없다.
export function extractSources(html) {
  const meta = Object.create(null),
    stack = [],
    nodes = [];
  let title = "",
    nextData = null;
  const todo = [parseDocument(html)];
  while (todo.length) {
    const node = todo.pop();
    const a = node.attribs || {},
      value = node.children?.[0]?.data;
    if (node.name === "meta" && a.content) {
      const k = (a.property || a.name || a.itemprop || "").toLowerCase();
      if (k && !meta[k]) meta[k] = a.content;
    }
    if (node.name === "link" && a.rel === "image_src") meta.image_src = a.href;
    if (node.name === "title") title = value || "";
    if (node.name === "script" && a.type === "application/ld+json") {
      try {
        stack.push(JSON.parse(value));
      } catch {}
    }
    if (node.name === "script" && a.id === "__NEXT_DATA__") {
      try {
        nextData = JSON.parse(value);
      } catch {}
    }
    if (node.children) for (const c of node.children) todo.push(c);
  }
  while (stack.length && nodes.length < 5000) {
    const v = stack.pop();
    if (!v || typeof v !== "object") continue;
    nodes.push(v);
    for (const child of Object.values(v))
      if (child && typeof child === "object") stack.push(child);
  }
  const has = (v, type) => [v["@type"]].flat().includes(type);
  const product = nodes.find((v) => has(v, "Product")) || {};
  const crumbs = nodes.find((v) => has(v, "BreadcrumbList"));
  const offer = [product.offers].flat()[0] || {};
  const candidate = [product.image].flat()[0];
  return {
    currency: String(
      offer.priceCurrency || meta["product:price:currency"] || meta.pricecurrency || "",
    ),
    listed: String(
      offer.price ?? offer.lowPrice ?? meta["product:price:amount"] ?? meta["og:price:amount"] ?? meta.price ?? "",
    ),
    ldName: String(product.name || ""),
    ogTitle: String(meta["og:title"] || meta["twitter:title"] || ""),
    title,
    image:
      (typeof candidate === "string" ? candidate : candidate?.url || candidate?.contentUrl) ||
      meta["og:image:secure_url"] ||
      meta["og:image"] ||
      meta["og:image:url"] ||
      meta["twitter:image"] ||
      meta["twitter:image:src"] ||
      meta.image ||
      meta.image_src ||
      "",
    visible: [],
    generic: [],
    embedded: embeddedPairs(nextData),
    trail: crumbs
      ? [crumbs.itemListElement]
          .flat()
          .filter(Boolean)
          .sort((x, y) => (x.position || 0) - (y.position || 0))
          .map((i) => i.name || i.item?.name || "")
      : [],
  };
}
export const extract = (html) => decide(extractSources(html));

async function download(link, signal, image = false) {
  let url = new URL(link);
  for (let i = 0; i < 5; i++) {
    if (
      !["https:", "http:"].includes(url.protocol) ||
      url.port ||
      url.username ||
      url.password ||
      !url.hostname.includes(".")
    )
      throw Error();
    const { address } = await lookup(url.hostname, { family: 4 });
    if (ipaddr.parse(address).range() !== "unicast") throw Error();
    const res = await new Promise((resolve, reject) => {
      (url.protocol === "https:" ? https : http)
        .get(
          url,
          {
            signal,
            agent: false,
            family: 4,
            lookup: (_h, _o, cb) => cb(null, address, 4),
            headers: {
              "User-Agent": "Samala/1.0 (Product link preview)",
              Accept: image ? "image/avif,image/webp,image/*" : "text/html",
              "Accept-Language": "ko-KR",
            },
          },
          resolve,
        )
        .on("error", reject);
    });
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      res.destroy();
      url = new URL(res.headers.location, url);
      continue;
    }
    if (
      res.statusCode !== 200 ||
      !(image
        ? /^image\/(jpeg|png|webp|gif|avif)(;|$)/i.test(
            res.headers["content-type"],
          )
        : res.headers["content-type"]?.includes("text/html"))
    ) {
      res.destroy();
      throw Object.assign(new Error("Product request failed"), {
        status: res.statusCode,
      });
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of res) {
      size += chunk.length;
      chunks.push(chunk);
      if (image && size > 6000000) throw Error("Large image");
      if (!image && size >= 1500000) break;
    }
    return { url, body: Buffer.concat(chunks) };
  }
  throw Error();
}

// ---- 보이는 브라우저(크롬/엣지)로 읽기: 일반 접속이 막히거나 정보가 비어 있을 때 ----
const hostCache = new Map();
async function assertPublic(link) {
  const url = new URL(link);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.port ||
    url.username ||
    url.password ||
    !url.hostname.includes(".")
  )
    throw Error("blocked");
  let ok = hostCache.get(url.hostname);
  if (ok === undefined) {
    try {
      const { address } = await lookup(url.hostname, { family: 4 });
      ok = ipaddr.parse(address).range() === "unicast";
    } catch {
      ok = false;
    }
    if (hostCache.size > 500) hostCache.clear();
    hostCache.set(url.hostname, ok);
  }
  if (!ok) throw Error("blocked");
}
let contextPromise,
  busy = 0;
function browserContext() {
  contextPromise ||= (async () => {
    for (const channel of ["chrome", "msedge"]) {
      try {
        const context = await chromium.launchPersistentContext(
          ".private/browser",
          {
            channel,
            headless: !process.env.SHOW_BROWSER,
            locale: "ko-KR",
            viewport: { width: 1280, height: 900 },
            args: ["--disable-blink-features=AutomationControlled"],
          },
        );
        context.on("close", () => (contextPromise = undefined));
        return context;
      } catch {}
    }
    throw Error("no browser");
  })();
  contextPromise.catch(() => (contextPromise = undefined));
  return contextPromise;
}
// 쿠팡 화면에 실제로 보이는 "최종 결제 가격"을 먼저 읽는다. 정가·배송비·다른 상품 가격과 섞이지 않게 한다.
async function renderProduct(link) {
  if (busy >= 2) throw Error("busy");
  busy++;
  let page;
  try {
    const context = await browserContext();
    page = await context.newPage();
    // 숨겨진 크롬은 "HeadlessChrome"이라고 밝혀서 쇼핑몰이 막는다. 일반 크롬처럼 보이게 한다.
    try {
      const agent = await page.evaluate(() => navigator.userAgent);
      if (/Headless/i.test(agent)) {
        const major = agent.match(/Chrome\/(\d+)/)?.[1] || "130";
        const full = agent.match(/Chrome\/([\d.]+)/)?.[1] || major + ".0.0.0";
        const cdp = await context.newCDPSession(page);
        await cdp.send("Emulation.setUserAgentOverride", {
          userAgent: agent.replace(/Headless/gi, ""),
          acceptLanguage: "ko-KR,ko;q=0.9",
          userAgentMetadata: {
            brands: [
              { brand: "Chromium", version: major },
              { brand: "Google Chrome", version: major },
              { brand: "Not.A/Brand", version: "24" },
            ],
            fullVersion: full,
            platform: "Windows",
            platformVersion: "10.0.0",
            architecture: "x86",
            model: "",
            mobile: false,
          },
        });
      }
    } catch {}
    await page.route("**/*", async (route) => {
      const request = route.request();
      if (["font", "media"].includes(request.resourceType()))
        return route.abort();
      try {
        await assertPublic(request.url());
      } catch {
        return route.abort();
      }
      return route.continue();
    });
    await assertPublic(link);
    await page.goto(link, { waitUntil: "domcontentloaded", timeout: 15000 });
    let best = null;
    for (let n = 0; n < 24; n++) {
      const src = await page.evaluate(readerScript).catch(() => null);
      if (!src) {
        await page.waitForTimeout(700);
        continue;
      }
      const result = decide(src);
      // 확인 화면(잠시만 기다리십시오 등)이면 통과할 때까지 기다린다.
      if (!result.name) {
        await page.waitForTimeout(700);
        continue;
      }
      best = result;
      if (result.price && result.image && (result.trail.length || n >= 3)) break;
      if (n >= 10) break;
      await page.waitForTimeout(700);
    }
    if (!best) throw Error("not found");
    return { fields: best, url: new URL(page.url()) };
  } finally {
    busy--;
    await page?.close().catch(() => {});
  }
}

export async function readProduct(link, signal = AbortSignal.timeout(10000)) {
  let fields = { name: "", price: "", sure: false, choices: [], trail: [] },
    image = "",
    base,
    failure;
  // 1순위: 실제 브라우저로 열어 화면에 보이는 값까지 맞춰 본다. (가장 정확)
  try {
    const rendered = await renderProduct(link);
    if (rendered.fields.name) {
      const { image: seen, ...rest } = rendered.fields;
      fields = rest;
      image = seen;
      base = rendered.url;
    }
  } catch {
    /* 브라우저가 없거나 막히면 아래의 일반 접속 결과를 쓴다. */
  }
  // 2순위: 브라우저 없이 내려받은 페이지
  if (!fields.name) {
    try {
      const page = await download(
        link,
        AbortSignal.any([signal, AbortSignal.timeout(6500)]),
      );
      const { image: seen, ...rest } = extract(page.body.toString());
      if (rest.name) {
        fields = rest;
        image = seen;
        base = page.url;
      }
    } catch (error) {
      failure = error;
    }
  }
  if (failure && !fields.name && !fields.price) throw failure;
  if (image) {
    try {
      const { body } = await download(
        new URL(image, base),
        AbortSignal.any([signal, AbortSignal.timeout(3500)]),
        true,
      );
      const photo = sharp(body, { limitInputPixels: 24000000 });
      const info = await photo.metadata();
      if (
        ["jpeg", "png", "gif", "webp", "heif"].includes(info.format) &&
        Math.min(info.width, info.height) >= 48
      ) {
        const bytes = await photo
          .rotate()
          .resize(800, 800, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 84 })
          .toBuffer();
        fields.img = "data:image/webp;base64," + bytes.toString("base64");
      }
    } catch {
      /* Keep usable text if an image is unavailable. */
    }
  }
  return fields;
}
