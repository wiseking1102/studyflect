import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";

const CHROME =
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
const url = process.argv[2];
const out = process.argv[3];
const width = Number(process.argv[4] ?? 390);
const height = Number(process.argv[5] ?? 844);
const mobile = width < 500;
const script = process.argv[6] ?? "";
const fullPage = process.argv[7] !== "viewport";

const chrome = spawn(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  "--hide-scrollbars",
  "--remote-debugging-port=9333",
  "--host-resolver-rules=MAP uniprep-tau.vercel.app 216.198.79.1",
  "about:blank",
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWs() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch("http://127.0.0.1:9333/json/version");
      const json = await res.json();
      if (json.webSocketDebuggerUrl) return json.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("Chrome did not start");
}

const ws = new WebSocket(await getWs());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));

let id = 0;
const pending = new Map();
ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  }
});

function send(method, params = {}, sessionId) {
  id += 1;
  const payload = { id, method, params };
  if (sessionId) payload.sessionId = sessionId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify(payload));
  });
}

const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", {
  targetId,
  flatten: true,
});

await send(
  "Emulation.setDeviceMetricsOverride",
  { width, height, deviceScaleFactor: 1, mobile },
  sessionId,
);
await send("Page.enable", {}, sessionId);
await send("Page.navigate", { url }, sessionId);
await sleep(5000);
if (script) {
  await send("Runtime.evaluate", { expression: script }, sessionId);
  await sleep(800);
}
const { data } = await send(
  "Page.captureScreenshot",
  { format: "png", captureBeyondViewport: fullPage },
  sessionId,
);
const metrics = await send(
  "Runtime.evaluate",
  {
    expression:
      "JSON.stringify({w: document.documentElement.scrollWidth, vw: window.innerWidth, h: document.documentElement.scrollHeight})",
    returnByValue: true,
  },
  sessionId,
);
mkdirSync("shots", { recursive: true });
writeFileSync(out, Buffer.from(data, "base64"));
console.log(metrics.result.value);
chrome.kill();
process.exit(0);
