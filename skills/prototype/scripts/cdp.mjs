// Minimal Chrome DevTools Protocol driver for prototype checks: headless Chromium, no dependencies (Node 22+).
// Used by check.mjs and shots.mjs; import it from a prototype's scratch/ scripts to drive feature flows with real key presses.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** file:// URL of a prototype, with an optional hash route ("/payments/123"). */
export const pageUrl = (file, route = "") => `${pathToFileURL(resolve(file)).href}${route ? `#${route}` : ""}`;

const newestFirst = (dir, prefix) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((name) => name.startsWith(prefix))
        .sort((a, b) => Number(b.split("-").pop()) - Number(a.split("-").pop()))
        .map((name) => join(dir, name))
    : [];

const firstExisting = (paths) => paths.find((p) => existsSync(p)) ?? null;

/**
 * A Chromium to drive, in order: $PROTOTYPE_CHROME, Playwright's headless shell, Playwright's Chromium, an installed
 * Chrome-family browser. Returns { path, headlessFlag } or throws with the install command.
 */
export const findChrome = () => {
  if (process.env.PROTOTYPE_CHROME) return { path: process.env.PROTOTYPE_CHROME, headlessFlag: "--headless=new" };
  const caches = [join(homedir(), "Library/Caches/ms-playwright"), join(homedir(), ".cache/ms-playwright")];
  for (const cache of caches) {
    for (const dir of newestFirst(cache, "chromium_headless_shell-")) {
      const shell = firstExisting(readdirSync(dir).map((sub) => join(dir, sub, "chrome-headless-shell")));
      if (shell) return { path: shell, headlessFlag: null };
    }
    for (const dir of newestFirst(cache, "chromium-")) {
      const app = firstExisting(
        readdirSync(dir).flatMap((sub) => [
          join(dir, sub, "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"),
          join(dir, sub, "Chromium.app/Contents/MacOS/Chromium"),
          join(dir, sub, "chrome"),
        ]),
      );
      if (app) return { path: app, headlessFlag: "--headless=new" };
    }
  }
  const installed = firstExisting([
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ]);
  if (installed) return { path: installed, headlessFlag: "--headless=new" };
  throw new Error("No Chromium found. Run `npx playwright install chromium-headless-shell`, or set PROTOTYPE_CHROME to a Chrome binary.");
};

/**
 * Starts a headless browser with one page. `workDir` holds the throwaway profile (default: the OS temp dir); it is
 * removed on close(). `timezone` ("UTC") pins the page's time zone, for checks that assert on a rendered time.
 * Returns { page, close }.
 */
export const launch = async ({ width = 1440, height = 900, workDir = tmpdir(), timezone = null } = {}) => {
  const chrome = findChrome();
  mkdirSync(workDir, { recursive: true });
  const profile = mkdtempSync(join(workDir, "chrome-profile-"));
  const proc = spawn(
    chrome.path,
    [
      ...(chrome.headlessFlag ? [chrome.headlessFlag] : []),
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-gpu",
      "--hide-scrollbars",
      "--lang=en-US",
      `--window-size=${width},${height}`,
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  const wsUrl = await new Promise((resolveUrl, reject) => {
    let buf = "";
    proc.stderr.on("data", (d) => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) resolveUrl(m[1]);
    });
    proc.on("exit", (code) => reject(new Error(`chrome exited ${code}: ${buf.slice(-600)}`)));
    setTimeout(() => reject(new Error(`no devtools url after 20s: ${buf.slice(-600)}`)), 20000);
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((r, reject) => {
    ws.addEventListener("open", r, { once: true });
    ws.addEventListener("error", () => reject(new Error("devtools websocket failed")), { once: true });
  });
  let seq = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve: ok, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(`${msg.error.message} ${msg.error.data ?? ""}`));
      else ok(msg.result);
    } else if (msg.method) listeners.forEach((fn) => fn(msg));
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((ok, reject) => {
      const id = ++seq;
      pending.set(id, { resolve: ok, reject });
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (method, params) => send(method, params, sessionId);

  /**
   * Everything the page logged: { kind, text }. Kinds: "console.<type>", "exception", "browser.<level>", and "network" for a
   * request that failed or answered 400 or above (text: "<status or error> <url>").
   */
  const log = [];
  const requests = new Map();
  listeners.add((msg) => {
    if (msg.sessionId !== sessionId) return;
    const p = msg.params;
    if (msg.method === "Runtime.consoleAPICalled")
      log.push({ kind: `console.${p.type}`, text: p.args.map((a) => a.value ?? a.description ?? "").join(" ") });
    if (msg.method === "Runtime.exceptionThrown")
      log.push({ kind: "exception", text: p.exceptionDetails.exception?.description ?? p.exceptionDetails.text });
    // Browser-level entries (security, deprecation, intervention). Network ones come from the Network events below, with the URL and status.
    if (msg.method === "Log.entryAdded" && p.entry.source !== "network" && ["error", "warning"].includes(p.entry.level))
      log.push({ kind: `browser.${p.entry.level}`, text: `${p.entry.text} ${p.entry.url ?? ""}`.trim() });
    if (msg.method === "Network.requestWillBeSent") requests.set(p.requestId, { url: p.request.url, status: null });
    if (msg.method === "Network.responseReceived") {
      const request = requests.get(p.requestId) ?? { url: p.response.url };
      requests.set(p.requestId, { ...request, status: p.response.status });
      if (p.response.status >= 400) log.push({ kind: "network", text: `${p.response.status} ${p.response.url}` });
    }
    // The raw status line: the only place the status shows when the browser refuses the body (an image answered with a 429 page).
    if (msg.method === "Network.responseReceivedExtraInfo") {
      const request = requests.get(p.requestId) ?? { url: "" };
      requests.set(p.requestId, { ...request, rawStatus: p.statusCode });
    }
    if (msg.method === "Network.loadingFailed" && !p.canceled) {
      const request = requests.get(p.requestId);
      // A response of 400 or above is already logged; its body being refused afterwards adds nothing.
      if (request?.status >= 400) return;
      const status = request?.rawStatus >= 400 ? `${request.rawStatus} ` : "";
      log.push({ kind: "network", text: `${status}${p.errorText} ${request?.url ?? ""}`.trim() });
    }
  });
  await s("Runtime.enable");
  await s("Log.enable");
  await s("Page.enable");
  await s("Network.enable");
  await s("Accessibility.enable");
  await s("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  if (timezone) await s("Emulation.setTimezoneOverride", { timezoneId: timezone });

  const KEY_CODES = {
    Tab: 9,
    Enter: 13,
    Escape: 27,
    " ": 32,
    ArrowLeft: 37,
    ArrowUp: 38,
    ArrowRight: 39,
    ArrowDown: 40,
    Home: 36,
    End: 35,
  };
  const page = {
    log,
    send: s,
    /** Console errors and warnings, uncaught exceptions and failed requests so far (log, info and debug lines left out). */
    problems: () => log.filter((e) => !/^console\.(log|info|debug)$/.test(e.kind)),
    async viewport(w, h = 900) {
      await s("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    },
    async goto(url) {
      const loaded = new Promise((ok) => {
        const fn = (msg) => {
          if (msg.sessionId !== sessionId || msg.method !== "Page.loadEventFired") return;
          listeners.delete(fn);
          ok();
        };
        listeners.add(fn);
      });
      await s("Page.navigate", { url });
      await loaded;
    },
    /** Evaluates an expression in the page (top-level `const`s of the prototype's script are in scope) and returns its value. */
    async eval(expression) {
      const r = await s("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails)
        throw new Error(`eval failed: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}\n${expression}`);
      return r.result.value;
    },
    /**
     * Polls an expression every 50 ms until it is truthy and returns its value; throws after `timeoutMs`.
     * Checks wait on the condition they need (a toast, a row, a closed dialog), never on a fixed sleep.
     */
    async waitFor(expression, timeoutMs = 5000) {
      const deadline = Date.now() + timeoutMs;
      for (;;) {
        const value = await page.eval(expression);
        if (value) return value;
        if (Date.now() > deadline) throw new Error(`waitFor timed out after ${timeoutMs} ms: ${expression}`);
        await sleep(50);
      }
    },
    /**
     * For a sweep that cannot know what to wait for: returns once the page has not changed (text length, node count, route)
     * for `calmMs`, long enough to outlast a prototype's simulated latency; gives up quietly after `maxMs`.
     */
    async settle(maxMs = 5000, calmMs = 700) {
      const look = () => page.eval(`document.body.innerText.length + ":" + document.querySelectorAll("*").length + ":" + location.hash`);
      let last = await look();
      let calmSince = Date.now();
      const start = calmSince;
      while (Date.now() - calmSince < calmMs && Date.now() - start < maxMs) {
        await sleep(100);
        const now = await look();
        if (now !== last) calmSince = Date.now();
        last = now;
      }
    },
    /** A real key press on the focused element: Tab, Enter, Escape, " ", arrows, Home, End. */
    async key(key, { shift = false } = {}) {
      const base = { key, code: key === " " ? "Space" : key, windowsVirtualKeyCode: KEY_CODES[key], modifiers: shift ? 8 : 0 };
      const text = key === "Enter" ? { text: "\r" } : key === " " ? { text: " " } : {};
      await s("Input.dispatchKeyEvent", { type: "keyDown", ...base, ...text });
      await s("Input.dispatchKeyEvent", { type: "keyUp", ...base });
    },
    /** Types into the focused field, as a paste would. */
    async type(text) {
      await s("Input.insertText", { text });
    },
    /** Focuses and activates the first element matching the selector; throws when nothing matches. */
    async press(selector) {
      const found = await page.eval(
        `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.focus(); el.click(); return true; })()`,
      );
      if (!found) throw new Error(`press: nothing matches ${selector}`);
    },
    async screenshot(path, { fullPage = false } = {}) {
      const { data } = await s("Page.captureScreenshot", { format: "png", captureBeyondViewport: fullPage });
      writeFileSync(path, Buffer.from(data, "base64"));
    },
    async axTree() {
      const { nodes } = await s("Accessibility.getFullAXTree");
      return nodes;
    },
  };
  const close = async () => {
    try {
      await send("Browser.close");
    } catch {
      /* already gone */
    }
    proc.kill();
    ws.close();
    await sleep(150);
    rmSync(profile, { recursive: true, force: true });
  };
  return { page, close };
};

