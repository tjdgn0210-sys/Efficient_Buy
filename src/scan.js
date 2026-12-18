import { readAmounts, readName } from "./amounts.js";
import { createWorker } from "tesseract.js";
export async function scan(file) {
  const worker = await createWorker(["kor", "eng"], 1, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr/core.wasm.js",
    langPath: "/ocr",
    workerBlobURL: false,
  });
  try {
    const { data } = await worker.recognize(file);
    return {
      ...readAmounts(data.text),
      name: readName(data.text),
      text: data.text,
    };
  } finally {
    await worker.terminate();
  }
}
