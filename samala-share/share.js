function readVisibleProduct() {
  const link = new URL(location.href);
  if (
    !/(^|\.)coupang\.com$/.test(link.hostname) ||
    !/^\/vp\/products\/\d+/.test(link.pathname)
  )
    return null;
  const attr = (sel) => document.querySelector(sel)?.content?.trim();
  const visible = (sel) =>
    Array.from(document.querySelectorAll(sel))
      .find((e) => e.getClientRects().length && e.innerText.trim())
      ?.innerText.trim();
  const name =
    visible(
      '.prod-buy-header__title,[class*="ProductTitle"] h1,h1,h2[class*="prod-title"]',
    ) ||
    attr('meta[property="og:title"]') ||
    document.title;
  const raw =
    visible(
      '.total-price strong,.prod-sale-price strong,[class*="final-price"] strong,[class*="sale-price"] strong',
    ) ||
    attr('meta[property="product:price:amount"]') ||
    attr('meta[itemprop="price"]');
  const price =
    raw
      ?.match(/^(?:₩\s*)?([0-9,]+)(?:\.0+)?\s*원?$/)?.[1]
      ?.replaceAll(",", "") || "";
  const img =
    document.querySelector(
      '.prod-image__detail, #repImage, [class*="ProductImage"] img',
    )?.currentSrc || attr('meta[property="og:image"]');
  if (!name || /access denied|접근 제한|페이지를 찾을/.test(name.toLowerCase()))
    return null;
  return {
    name: name.replace(/\s*[-|]\s*쿠팡.*$/, "").slice(0, 80),
    link: link.href,
    price,
    img: img ? new URL(img, location.href).href : "",
  };
}
async function handoff({ name, price, link }, photo) {
  if (location.origin !== "http://127.0.0.1:5173") return;
  const form = new FormData();
  form.set("text", name + (price ? "\n" + price + "원" : ""));
  form.set("url", link);
  if (photo)
    form.set("image", await (await fetch(photo)).blob(), "product.jpg");
  const key = crypto.randomUUID();
  await (
    await caches.open("incoming")
  ).put("/incoming/" + key, new Response(form));
  location.replace("/?share=" + key);
}
chrome.action.onClicked.addListener(async (tab) => {
  try {
    const [{ result: data }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: readVisibleProduct,
    });
    if (!data) throw Error("쿠팡 상품 페이지에서 눌러 주세요.");
    const photo = await loadPhoto(data);
    const dest = await chrome.tabs.create({ url: "http://127.0.0.1:5173/" });
    for (let n = 0; n < 50; n++) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      if ((await chrome.tabs.get(dest.id)).status === "complete") {
        await chrome.scripting.executeScript({
          target: { tabId: dest.id },
          func: handoff,
          args: [data, photo],
        });
        await chrome.action.setBadgeText({ tabId: tab.id, text: "" });
        return;
      }
    }
    throw Error("사말아? 서버를 확인해 주세요.");
  } catch (e) {
    await chrome.action.setBadgeText({ tabId: tab.id, text: "!" });
    await chrome.action.setTitle({ tabId: tab.id, title: e.message });
  }
});

async function loadPhoto(data) {
  let photo = "";
  if (data.img && /^https:\/\/[\w.-]+\.coupangcdn\.com\//i.test(data.img)) {
    try {
      const r = await fetch(data.img, {
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(5000),
      });
      if (
        r.ok &&
        /^image\/(jpeg|png|webp|avif)/.test(r.headers.get("content-type"))
      ) {
        const blob = await r.blob();
        if (blob.size < 5000000) {
          const reader = new FileReader();
          photo = await new Promise((ok, fail) => {
            reader.onload = () => ok(reader.result);
            reader.onerror = fail;
            reader.readAsDataURL(blob);
          });
        }
      }
    } catch {}
  }
  return photo;
}
chrome.runtime.onMessage.addListener(({ link }, sender, reply) => {
  if (
    sender.origin !== "http://127.0.0.1:5173" ||
    !/^https:\/\/(www\.coupang\.com\/vp\/products\/\d+\/?(?:\?|$)|link\.coupang\.com\/a\/[\w-]+\/?(?:\?.*)?$)/.test(
      link,
    )
  )
    return;
  inspectProduct(link).then(reply, () => reply(null));
  return true;
});
async function inspectProduct(link) {
  const wanted = new URL(link);
  // 쿠팡 앱 공유 짧은 주소는 열면 상품 페이지로 이동하므로, 도착한 주소로 확인한다.
  const short = wanted.hostname === "link.coupang.com";
  const matches = (value) => {
    if (!value) return false;
    const url = new URL(value);
    if (short)
      return (
        url.origin === "https://www.coupang.com" &&
        /^\/vp\/products\/\d+\/?$/.test(url.pathname)
      );
    return (
      url.origin === wanted.origin &&
      url.pathname === wanted.pathname &&
      ["itemId", "vendorItemId"].every(
        (k) => url.searchParams.get(k) === wanted.searchParams.get(k),
      )
    );
  };
  const existing = short
    ? undefined
    : (
        await chrome.tabs.query({
          url: "https://www.coupang.com/vp/products/*",
        })
      ).find((t) => matches(t.url));
  const tab =
    existing || (await chrome.tabs.create({ url: link, active: false }));
  try {
    for (let n = 0; n < 60; n++) {
      await new Promise((r) => setTimeout(r, 250));
      const current = await chrome.tabs.get(tab.id);
      if (current.status !== "complete") continue;
      if (!matches(current.url)) {
        if (short && n < 40) continue;
        return null;
      }
      const [{ result: data }] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: readVisibleProduct,
      });
      if (!data || !matches(data.link)) return null;
      if (!data.price && n < 15) continue;
      return {
        name: data.name,
        price: data.price,
        photo: await loadPhoto(data),
      };
    }
  } finally {
    const current = await chrome.tabs.get(tab.id).catch(() => null);
    if (!existing && current && !current.active)
      await chrome.tabs.remove(tab.id);
  }
}
