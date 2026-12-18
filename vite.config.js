import { readFileSync } from "node:fs";
const files = {
  "worker.min.js": "tesseract.js/dist/worker.min.js",
  "core.wasm.js": "tesseract.js-core/tesseract-core-lstm.wasm.js",
  ...Object.fromEntries(
    ["kor", "eng"].map((lang) => [
      lang + ".traineddata.gz",
      "@tesseract.js-data/" +
        lang +
        "/4.0.0_best_int/" +
        lang +
        ".traineddata.gz",
    ]),
  ),
};
export default {
  plugins: [
    {
      name: "local-ocr",
      generateBundle() {
        for (const [name, file] of Object.entries(files))
          this.emitFile({
            type: "asset",
            fileName: "ocr/" + name,
            source: readFileSync("node_modules/" + file),
          });
      },
      configureServer(server) {
        server.middlewares.use("/ocr", (req, res, next) => {
          const name = req.url.slice(1);
          if (!Object.hasOwn(files, name)) return next();
          res.setHeader(
            "Content-Type",
            name.endsWith(".js")
              ? "application/javascript"
              : "application/octet-stream",
          );
          res.end(readFileSync("node_modules/" + files[name]));
        });
      },
    },
  ],
};
