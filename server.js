import { productHandler } from "./catalog.js";
import express from "express";
import * as push from "web-push";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
} from "node:fs";
import { createHash } from "node:crypto";
const app = express();
const dev = process.argv.includes("--dev");
const port = Number(process.env.PORT || 5173);
mkdirSync(".private", { recursive: true });
const path = ".private/push.json";
const data = existsSync(path)
  ? JSON.parse(readFileSync(path, "utf8"))
  : { keys: push.generateVAPIDKeys(), devices: {} };
const { devices, keys } = data;
function persist() {
  writeFileSync(path + ".tmp", JSON.stringify(data), { mode: 0o600 });
  renameSync(path + ".tmp", path);
}
persist();
push.setVapidDetails(
  process.env.VAPID_CONTACT || "mailto:admin@example.com",
  keys.publicKey,
  keys.privateKey,
);
app.post("/api/product", express.json({ limit: "8kb" }), productHandler);
app.get("/api/key", (_, res) => res.type("text/plain").send(keys.publicKey));
app.post("/api/schedule", express.json({ limit: "32kb" }), (req, res) => {
  if (req.headers["sec-fetch-site"] === "cross-site")
    return res.sendStatus(403);
  const { sub, times } = req.body || {};
  const endpoint = sub?.endpoint;
  if (
    typeof endpoint !== "string" ||
    !/^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//i.test(
      endpoint,
    ) ||
    !sub.keys?.auth ||
    !sub.keys?.p256dh ||
    !Array.isArray(times) ||
    !times.every(Number.isSafeInteger)
  )
    return res.sendStatus(400);
  const id = createHash("sha256").update(endpoint).digest("hex");
  if (times.length)
    devices[id] = { sub, times: [...new Set(times)].sort((a, b) => a - b) };
  else delete devices[id];
  persist();
  res.sendStatus(204);
});
let running = false;
setInterval(async () => {
  if (running) return;
  running = true;
  try {
    for (const [id, record] of Object.entries(devices)) {
      const now = Date.now();
      if (record.times[0] > now || record.retry > now) continue;
      try {
        await push.sendNotification(
          record.sub,
          JSON.stringify({
            title: "사말아?",
            body: "오늘의 마음을 확인해 볼 시간이에요.",
          }),
          { TTL: 86400, timeout: 10000 },
        );
        record.times = record.times.filter((t) => t > now);
      } catch (e) {
        if ([404, 410, 400].includes(e.statusCode)) record.times = [];
        else record.retry = now + 300000;
      }
      if (!record.times.length && devices[id] === record) delete devices[id];
      persist();
    }
  } finally {
    running = false;
  }
}, 15000);
if (dev) {
  const vite = await import("vite");
  app.use(
    (
      await vite.createServer({
        server: {
          middlewareMode: true,
          fs: {
            deny: [".private/**", "**/.private/**", ".env*", "**/.git/**"],
          },
        },
      })
    ).middlewares,
  );
} else app.use(express.static("dist"));
app.listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
