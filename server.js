const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const ROOT_DIR = __dirname;

app.disable("x-powered-by");

app.use((_req, res, next) => {
  res.setHeader("Permissions-Policy", "camera=(self), microphone=()");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

const configHandler = require("./api/config");

app.get("/api/config", (req, res) => {
  configHandler(req, res);
});

app.get("/styles.css", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "styles.css"));
});

app.get("/app.js", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "app.js"));
});

app.use("/assets", express.static(path.join(ROOT_DIR, "assets")));

app.get("/", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "index.html"));
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`IRIS AI server listening on http://${HOST}:${PORT}`);
});
