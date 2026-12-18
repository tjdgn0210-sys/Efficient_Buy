// 폰 앱(안드로이드·아이폰) 안에서만 쓰인다: 보이지 않는 인터넷 창으로 상품 페이지를 열어 읽는다.
import { Capacitor, CapacitorHttp, registerPlugin } from "@capacitor/core";
import { readerScript } from "./pageScript.js";
import { decide } from "./decide.js";
import { suggest } from "./assist.js";

const ProductReader = registerPlugin("ProductReader");
export const isNativeApp = () => Capacitor.isNativePlatform();

async function loadImage(url) {
  if (!/^https?:\/\//i.test(url || "")) return "";
  try {
    const r = await CapacitorHttp.get({
      url,
      responseType: "blob",
      headers: { Accept: "image/avif,image/webp,image/*" },
      connectTimeout: 5000,
      readTimeout: 8000,
    });
    const type = String(r.headers?.["Content-Type"] || r.headers?.["content-type"] || "");
    if (r.status !== 200 || !/^image\//i.test(type) || !r.data) return "";
    return "data:" + type.split(";")[0] + ";base64," + r.data;
  } catch {
    return "";
  }
}

export async function readProductNative(link) {
  let src;
  try {
    src = await ProductReader.read({ url: link, script: readerScript, timeout: 20000 });
  } catch {
    throw Object.assign(Error("unavailable"), { code: "unavailable" });
  }
  const found = decide(src || {});
  if (!found.name) throw Object.assign(Error("restricted"), { code: "restricted" });
  const img = await loadImage(found.image);
  const category = suggest({ name: found.name, link, trail: found.trail }, []).category;
  return {
    name: found.name,
    price: found.price,
    img,
    category,
    trail: found.trail,
    sure: found.sure,
    choices: found.choices,
    source: "live",
  };
}
