import express from "express";
import { networkInterfaces } from "node:os";
import { productHandler } from "./catalog.js";
const host = Object.values(networkInterfaces())
  .flat()
  .find((n) => n.family === "IPv4" && /^192\.168\./.test(n.address))?.address;
if (!host) throw Error("No 192.168.x.x interface");
const app = express(),
  origin = "http://" + host + ":5174";
app.use((req, res, next) => {
  if (
    req.headers.host !== host + ":5174" ||
    !req.ip.startsWith(host.slice(0, host.lastIndexOf(".") + 1))
  )
    return res.sendStatus(403);
  next();
});
app.post("/api/product", express.json({ limit: "8kb" }), (req, res) =>
  req.headers.origin === origin
    ? productHandler(req, res)
    : res.sendStatus(403),
);
app.use(express.static("dist"));
app.listen(5174, host, () => console.log(origin));
