/* Capture screenshots for the layout refactor: viewport or full-page shots. */
import WebSocket from "ws";
import fs from "node:fs";

const [url, widthArg, outPath, modeArg] = process.argv.slice(2);
const width = Number(widthArg);
const mode = modeArg || "viewport"; // viewport | full | nav-open
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const res = await fetch("http://127.0.0.1:9230/json/new?about:blank", {
  method: "PUT",
});
const page = await res.json();
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const msgId = ++id;
    pending.set(msgId, { resolve, reject });
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
ws.on("message", (d) => {
  const m = JSON.parse(d.toString());
  if (m.id && pending.has(m.id)) {
    const p = pending.get(m.id);
    pending.delete(m.id);
    m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
  }
});
await new Promise((r) => ws.on("open", r));
await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", {
  width,
  height: 900,
  deviceScaleFactor: 1,
  mobile: width < 800,
});
const busted = url + (url.includes("?") ? "&" : "?") + "shot=" + Date.now();
await send("Page.navigate", { url: busted });
await sleep(2800);

let clip;
if (mode === "full") {
  const r = await send("Runtime.evaluate", {
    expression: `JSON.stringify((() => {
      const h = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      return { w: document.documentElement.clientWidth, h: Math.min(h, 16000) };
    })())`,
    returnByValue: true,
  });
  const v = JSON.parse(r.result.value);
  clip = { x: 0, y: 0, width: v.w, height: v.h, scale: 1 };
} else if (mode === "nav-open") {
  const r = await send("Runtime.evaluate", {
    expression: `JSON.stringify((() => {
      const t = document.querySelector(".v6-nav__toggle");
      if (t) t.click();
      return { ok: !!t };
    })())`,
    returnByValue: true,
  });
  const v = JSON.parse(r.result.value);
  if (!v.ok) console.error("no nav toggle");
  await sleep(600);
  clip = { x: 0, y: 0, width, height: 900, scale: 1 };
} else if (mode === "dropdown") {
  // hover the first nav item that has a dropdown
  const r = await send("Runtime.evaluate", {
    expression: `JSON.stringify((() => {
      const item = document.querySelector(".v6-nav__item");
      if (!item) return { ok: false };
      const b = item.getBoundingClientRect();
      return { ok: true, x: b.x + b.width / 2, y: b.y + b.height / 2 };
    })())`,
    returnByValue: true,
  });
  const v = JSON.parse(r.result.value);
  if (v.ok) {
    await send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: v.x,
      y: v.y,
    });
    await sleep(400);
  }
  clip = { x: 0, y: 0, width, height: 700, scale: 1 };
} else {
  clip = { x: 0, y: 0, width, height: 900, scale: 1 };
}

const info = await send("Runtime.evaluate", { expression: `JSON.stringify((() => { const a = document.querySelector(".center > article"); const r = a ? a.getBoundingClientRect() : null; return { x: r ? Math.round(r.x) : null, w: r ? Math.round(r.width) : null, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; })())`, returnByValue: true });
console.log("layout", info.result.value);
const shot = await send("Page.captureScreenshot", {
  format: "png",
  clip,
  captureBeyondViewport: true,
});
fs.writeFileSync(outPath, Buffer.from(shot.data, "base64"));
console.log(JSON.stringify({ url, width, mode, outPath }));
ws.close();
try {
  await fetch(`http://127.0.0.1:9230/json/close/${page.id}`);
} catch {}
process.exit(0);
