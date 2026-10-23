#!/usr/bin/env node
// The prototype gate: one command that proves a prototype holds the house conventions.
// usage: node check.mjs <prototype.html> [--routes /a,/b?x=1] [--widths 320,768,1280,1920] [--json report.json] [--work <dir>]
// Exit code 0 = PASS (warnings allowed), 1 = FAIL, 2 = could not run. Takes a minute or two. Run one at a time: the CDNs throttle bursts.
//
// What it proves (builder-guide.md, "Self-check"):
//   static   one self-contained file, CDN-only references, one import map pinned to exact versions, inline script parses, no leftover markers
//   unused   (warning) top-level names declared and never used: leftovers of the base to delete
//   boot     the runtime contract is there (STEPS, runStep, #app, #main-content) and the page boots with a clean console
//   steps    every Scenarios step runs: no exception, no undefined/NaN/null text, focus never dropped to <body>
//   order    steps reach the same state run backwards (each step rebuilds its own state)
//   names    no interactive control without an accessible name, in every step and on every route
//   dialogs  every dialog a step leaves open traps Tab, closes on Escape and hands focus back
//   routes   every route the steps and the in-app links reach renders, plus a route that does not exist
//   reflow   every step at every width: no page-level sideways scroll, no clipped text
//   targets  (warning) controls smaller than 24 by 24 CSS px, to fix or to justify in the report
// What it cannot prove, and the builder still owes: the feature's own flows end to end (scratch/check-flows.mjs),
// and that the screens look like the app (shots.mjs, then look at them).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { launch, pageUrl } from "./cdp.mjs";

const args = process.argv.slice(2);
const flag = (name, fallback = null) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const file = args.find((a, i) => !a.startsWith("--") && !(args[i - 1] ?? "").startsWith("--"));
if (!file || !existsSync(file)) {
  console.error("usage: node check.mjs <prototype.html> [--routes /a,/b] [--widths 320,768,1280,1920] [--json report.json] [--work <dir>]");
  process.exit(2);
}
const extraRoutes = (flag("routes") ?? "").split(",").filter(Boolean);
const widths = (flag("widths") ?? "320,768,1280,1920").split(",").map(Number);
const jsonOut = flag("json");
// Throwaway browser profile: beside the prototype (<prototype>/scratch/) when it sits in content/, else the OS temp dir.
const inContent = basename(dirname(resolve(file))) === "content";
const workDir = resolve(flag("work") ?? (inContent ? join(dirname(dirname(resolve(file))), "scratch") : tmpdir()));
const MAX_ROUTES = 60;
const DEFAULT_WIDTH = 1440;

const results = [];
const record = (level, name, detail = "") => {
  results.push({ level, name, detail });
  console.log(`${level.padEnd(4)} ${name}${detail ? ` — ${detail}` : ""}`);
};
const list = (items, max = 6) => {
  const shown = items.slice(0, max).map((item) => (typeof item === "string" ? item : JSON.stringify(item)));
  return shown.join(" | ") + (items.length > max ? ` | … ${items.length - max} more` : "");
};

/* ---------- static: before any browser starts ---------- */

const source = readFileSync(file, "utf8");
const staticProblems = [];
if (!/^\s*<!doctype html>/i.test(source)) staticProblems.push("does not start with <!doctype html>");
const refs = [...source.matchAll(/<(?:script|link|img|source|iframe)\b[^>]*?\s(?:src|href)=["']([^"']+)["']/gi)].map((m) => m[1]);
const localRefs = refs.filter((ref) => !/^(https:\/\/|data:|#)/.test(ref) && !ref.includes("${"));
if (localRefs.length) staticProblems.push(`references that are not https CDN URLs: ${list(localRefs)}`);
const leftovers = [...new Set([...(source.match(/@@[A-Z_]+@@|\bTODO\b|\bFIXME\b/g) ?? []), ...(source.match(/lorem ipsum/gi) ?? [])])];
if (leftovers.length) staticProblems.push(`leftover markers or placeholder text: ${list(leftovers)}`);
const inlineTags = [...source.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/gi)]
  .map((m) => ({ type: (m[1].match(/\stype=["']([^"']+)["']/) ?? [])[1] ?? "", code: m[2] }))
  .filter((tag) => tag.code.trim());
// The import map: every library comes from an https CDN, pinned to an exact version.
const importMaps = inlineTags.filter((tag) => tag.type === "importmap");
if (importMaps.length > 1) staticProblems.push(`${importMaps.length} import maps; keep one`);
importMaps.forEach((tag) => {
  let map;
  try {
    map = JSON.parse(tag.code);
  } catch (error) {
    staticProblems.push(`the import map is not valid JSON: ${error.message}`);
    return;
  }
  Object.entries({ ...map.imports, ...Object.assign({}, ...Object.values(map.scopes ?? {})) }).forEach(([name, url]) => {
    if (!/^https:\/\//.test(url)) staticProblems.push(`import map "${name}" is not an https CDN URL: ${url}`);
    else if (!/@\d+\.\d+\.\d+/.test(url)) staticProblems.push(`import map "${name}" is not pinned to an exact version: ${url}`);
  });
});
const scriptTags = inlineTags.filter((tag) => ["", "module", "text/javascript"].includes(tag.type));
const inlineScripts = scriptTags.map((tag) => tag.code);
if (!inlineScripts.length) staticProblems.push("no inline <script> found");
mkdirSync(workDir, { recursive: true });
const syntaxDir = mkdtempSync(join(workDir, "check-syntax-"));
inlineScripts.forEach((code, i) => {
  const path = join(syntaxDir, `inline-${i}.${scriptTags[i].type === "module" ? "mjs" : "js"}`);
  writeFileSync(path, code);
  const run = spawnSync(process.execPath, ["--check", path], { encoding: "utf8" });
  if (run.status !== 0)
    staticProblems.push(`inline script ${i + 1} does not parse: ${run.stderr.split("\n").slice(0, 4).join(" ").trim()}`);
});
rmSync(syntaxDir, { recursive: true, force: true });
// Dead code: a top-level name that is declared and never used again (a leftover of the base, or of an earlier idea).
const scriptText = inlineScripts.join("\n");
const bannerLine = scriptText.split("\n").find((line) => /^\s*\/\* ={10,}\s*$/.test(line));
const topIndent = bannerLine ? bannerLine.match(/^\s*/)[0].length : null;
const codeOnly = scriptText.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
const unused =
  topIndent === null
    ? []
    : scriptText
        .split("\n")
        .map((line) => line.match(/^(\s*)(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/))
        .filter((m) => m && m[1].length === topIndent)
        .map((m) => m[2])
        .filter((name) => (codeOnly.match(new RegExp(`(?<![\\w$])(?:(?<=\\.\\.\\.)|(?<!\\.))${name.replace(/\$/g, "\\$")}(?![\\w$])`, "g")) ?? []).length <= 1);
if (staticProblems.length) record("FAIL", "static", list(staticProblems, 10));
else
  record(
    "PASS",
    "static",
    `${basename(file)}, ${source.trimEnd().split("\n").length} lines, ${refs.length} CDN references, ${importMaps.length} import map, ${inlineScripts.length} inline script`,
  );
if (unused.length) record("WARN", "unused", `${unused.length} top-level names are never used, delete them — ${list(unused, 12)}`);
if (staticProblems.some((p) => p.includes("does not parse"))) finish();

/* ---------- in-page probes (strings evaluated in the prototype) ---------- */

const FORBIDDEN = `(() => {
  const bad = /\\b(undefined|NaN|null)\\b|\\[object Object\\]|Invalid Date/;
  const text = document.body.innerText;
  const hits = [...new Set(text.match(new RegExp(bad.source, "g")) ?? [])];
  const context = hits.map((hit) => { const i = text.indexOf(hit); return text.slice(Math.max(0, i - 40), i + hit.length + 20).replace(/\\s+/g, " ").trim(); });
  const attrs = [...document.querySelectorAll("[aria-label],[title],[href],[datetime],[placeholder],[alt],[value]")]
    .flatMap((el) => ["aria-label", "title", "href", "datetime", "placeholder", "alt", "value"].map((a) => [a, el.getAttribute(a) ?? ""]))
    .filter(([, v]) => bad.test(v)).map(([a, v]) => a + '="' + v.slice(0, 60) + '"');
  return { text: context, attrs: [...new Set(attrs)].slice(0, 5) };
})()`;

const STATE = `(() => {
  const dialogs = [...document.querySelectorAll('[aria-modal="true"]')];
  const active = document.activeElement;
  const main = document.getElementById("main-content");
  return {
    hash: location.hash,
    title: document.title,
    h1: [...(main?.querySelectorAll("h1") ?? [])].map((h) => h.textContent.trim()).join(" / "),
    dialogs: dialogs.map((d) => (d.getAttribute("aria-label") ?? document.getElementById(d.getAttribute("aria-labelledby") ?? "")?.textContent ?? "").trim()),
    rows: main?.querySelectorAll("tbody tr").length ?? 0,
    focusOnBody: !active || active === document.body || active === document.documentElement,
    focus: active?.dataset?.fk ?? active?.getAttribute?.("aria-label") ?? active?.id ?? active?.tagName ?? "",
    links: [...document.querySelectorAll('a[href^="#/"]')].map((a) => a.getAttribute("href").slice(1)),
    errorToasts: [...document.querySelectorAll('#toaster [role="alert"], [data-sonner-toast][data-type="error"]')].map((t) => t.innerText.replace(/\\s+/g, " ").trim().slice(0, 140)),
  };
})()`;

const REFLOW = `(() => {
  const main = document.getElementById("main-scroll");
  const insideOwnScroller = (el) => {
    for (let box = el.parentElement; box && box !== document.body && box !== main; box = box.parentElement) {
      if (["auto", "scroll"].includes(getComputedStyle(box).overflowX) && box.scrollWidth > box.clientWidth + 1) return true;
    }
    return false;
  };
  const clipped = [];
  for (const el of document.querySelectorAll("body *")) {
    // Not clipping: a select or combobox shows its chosen value on one line, as a native select does; and anything inside a
    // box that scrolls sideways on its own (a wide table's container, a tab strip) is reachable by scrolling that box.
    if (el.closest(".sr-only, [aria-hidden=true], [data-slot=table-container], [role=tablist], [role=combobox], select, pre, svg")) continue;
    if (insideOwnScroller(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || !el.getClientRects().length) continue;
    const clips = ["hidden", "clip"].includes(cs.overflowX) || cs.textOverflow === "ellipsis";
    if (clips && el.scrollWidth > el.clientWidth + 1 && el.textContent.trim()) clipped.push(el.textContent.trim().replace(/\\s+/g, " ").slice(0, 50));
  }
  return {
    pageScroll: document.documentElement.scrollWidth > innerWidth + 1,
    mainScroll: main ? main.scrollWidth > main.clientWidth + 1 : false,
    clipped: [...new Set(clipped)].slice(0, 6),
  };
})()`;

const TARGETS = `(() => [...document.querySelectorAll('a[href], button, select, input:not([type="hidden"]), textarea, [role="button"], [role="menuitem"], [role="tab"], [tabindex="0"]')]
  .filter((el) => el.getClientRects().length && !el.closest(".sr-only") && getComputedStyle(el).visibility !== "hidden")
  // WCAG 2.5.8 exceptions the check can see: a link in a sentence, and a native checkbox or radio.
  .filter((el) => !(el.tagName === "A" && getComputedStyle(el).display.startsWith("inline") && el.parentElement && el.parentElement.textContent.trim().length > el.textContent.trim().length + 12))
  .filter((el) => !(el.tagName === "INPUT" && ["checkbox", "radio"].includes(el.type)))
  .map((el) => { const b = el.getBoundingClientRect(); return { el, w: Math.round(b.width), h: Math.round(b.height) }; })
  .filter((x) => x.w < 24 || x.h < 24)
  .map((x) => (x.el.getAttribute("aria-label") ?? x.el.textContent.trim().slice(0, 30) ?? x.el.tagName) + " " + x.w + "x" + x.h))()`;

const INSIDE_TOP_DIALOG = `(() => { const d = [...document.querySelectorAll('[aria-modal="true"]')].pop(); return !!d && d.contains(document.activeElement); })()`;
const DIALOG_COUNT = `document.querySelectorAll('[aria-modal="true"]').length`;

/** A CDN throttling or failing for a moment (429, 5xx, no connection) is reported as a warning: run again. A 404 is a defect. */
const isPassingFault = (p) =>
  p.kind === "network" &&
  /^(429|5\d\d) |ERR_(INTERNET_DISCONNECTED|NAME_NOT_RESOLVED|CONNECTION_\w+|TIMED_OUT|NETWORK_\w+|ADDRESS_UNREACHABLE)/.test(p.text);

const NAMED_ROLES = new Set([
  "button",
  "link",
  "textbox",
  "combobox",
  "listbox",
  "option",
  "menuitem",
  "tab",
  "checkbox",
  "radio",
  "searchbox",
  "switch",
  "slider",
  "spinbutton",
  "menu",
  "dialog",
  "alertdialog",
  "tabpanel",
  "table",
  "navigation",
]);

/* ---------- the browser run ---------- */

function finish() {
  const fails = results.filter((r) => r.level === "FAIL").length;
  const warns = results.filter((r) => r.level === "WARN").length;
  console.log(
    `\nRESULT: ${fails ? "FAIL" : "PASS"} — ${fails} failed, ${warns} warnings, ${results.filter((r) => r.level === "PASS").length} passed — ${basename(file)}`,
  );
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ file: resolve(file), results }, null, 2));
  process.exit(fails ? 1 : 0);
}

const { page, close } = await launch({ width: DEFAULT_WIDTH, workDir });

/** Waits until the page stops changing: simulated latency over, toasts in, the step's own timers done. */
const settle = (max = 5000) => page.settle(max);
const boot = async (width) => {
  await page.viewport(width);
  await page.goto("about:blank");
  await page.goto(pageUrl(file));
  // Fonts and a CSS framework's browser build finish after the load event; a page that never renders is caught by "boot" below.
  await page.waitFor(`document.fonts.status === "loaded" && !!document.getElementById("app")?.firstElementChild`, 15000).catch(() => {});
  await settle();
};
const go = async (route) => {
  await page.eval(`location.hash = ${JSON.stringify(route)}`);
  await settle(2500);
};
const unnamed = async () => {
  const nodes = await page.axTree();
  const bad = nodes.filter((n) => !n.ignored && NAMED_ROLES.has(n.role?.value) && !(n.name?.value ?? "").trim());
  const described = [];
  for (const node of bad.slice(0, 5)) {
    try {
      const { outerHTML } = await page.send("DOM.getOuterHTML", { backendNodeId: node.backendDOMNodeId });
      described.push(
        `${node.role.value}: ${outerHTML
          .replace(/\sclass="[^"]*"/g, "")
          .replace(/\s+/g, " ")
          .slice(0, 140)}`,
      );
    } catch {
      described.push(node.role.value);
    }
  }
  return { count: bad.length, described };
};
const problemsSince = (mark) =>
  page
    .problems()
    .slice(mark)
    .filter((p) => !isPassingFault(p));
/** Runs a step; returns the error text when runStep itself throws (a step whose setup breaks), else null. */
const runStep = async (index, max) => {
  try {
    await page.eval(`runStep(${index})`);
  } catch (error) {
    return String(error.message ?? error)
      .split("\n")[0]
      .slice(0, 160);
  }
  await settle(max);
  return null;
};

try {
  /* ---------- boot ---------- */
  await boot(DEFAULT_WIDTH);
  const contract = await page.eval(`({
    steps: typeof STEPS !== "undefined" && Array.isArray(STEPS) ? STEPS.length : -1,
    runStep: typeof runStep === "function",
    app: !!document.getElementById("app"),
    main: !!document.getElementById("main-content"),
    untitled: typeof STEPS !== "undefined" && Array.isArray(STEPS) ? STEPS.map((s, i) => (!s.title?.trim() || !s.description?.trim() ? i + 1 : null)).filter(Boolean) : [],
  })`);
  const contractProblems = [];
  if (contract.steps < 1) contractProblems.push("no STEPS array with at least one step");
  if (!contract.runStep) contractProblems.push("no runStep(index) function");
  if (!contract.app) contractProblems.push("no #app root");
  if (!contract.main) contractProblems.push("no #main-content region");
  if (contract.untitled.length) contractProblems.push(`steps without a title or description: ${contract.untitled.join(", ")}`);
  const bootProblems = page.problems().filter((p) => !isPassingFault(p));
  if (contractProblems.length) record("FAIL", "boot", `runtime contract: ${list(contractProblems)}`);
  else if (bootProblems.length)
    record("FAIL", "boot", `console at load: ${list(bootProblems.map((p) => `${p.kind} ${p.text}`.slice(0, 160)))}`);
  else record("PASS", "boot", `${await page.eval("document.title")}; ${contract.steps} steps; console clean`);
  if (contractProblems.length) {
    await close();
    finish();
  }

  /* ---------- steps, forward: run, text, focus, names, targets, dialogs ---------- */
  const stepCount = contract.steps;
  const forward = [];
  const stepFails = [];
  const nameFails = [];
  const dialogFails = [];
  const smallTargets = new Set();
  const expectedRefusals = [];
  const routes = new Set();
  let dialogsChecked = 0;
  for (let i = 0; i < stepCount; i++) {
    const label = `step ${i + 1}`;
    const mark = page.problems().length;
    const threw = await runStep(i);
    const state = await page.eval(STATE);
    const forbidden = await page.eval(FORBIDDEN);
    forward.push(state);
    if (threw) stepFails.push(`${label}: ${threw}`);
    routes.add(state.hash.slice(1));
    state.links.forEach((link) => routes.add(link));
    const thrown = problemsSince(mark);
    if (thrown.length) stepFails.push(`${label}: ${thrown[0].kind} ${thrown[0].text.slice(0, 140)}`);
    if (forbidden.text.length || forbidden.attrs.length)
      stepFails.push(`${label}: bad text ${list([...forbidden.text, ...forbidden.attrs], 3)}`);
    if (state.focusOnBody) stepFails.push(`${label}: focus dropped to <body>`);
    state.errorToasts.forEach((toast) => expectedRefusals.push(`${label}: ${toast}`));
    const names = await unnamed();
    if (names.count) nameFails.push(`${label}: ${names.count} unnamed — ${list(names.described, 2)}`);
    (await page.eval(TARGETS)).forEach((target) => smallTargets.add(target));

    // A dialog the step leaves open: Tab and Shift+Tab stay inside it, Escape closes it, focus lands on a control.
    if (state.dialogs.length) {
      dialogsChecked++;
      let escaped = 0;
      for (const shift of [false, true]) {
        for (let n = 0; n < 30; n++) {
          await page.key("Tab", { shift });
          if (!(await page.eval(INSIDE_TOP_DIALOG))) escaped++;
        }
      }
      if (escaped) dialogFails.push(`${label} "${state.dialogs.at(-1)}": focus left the dialog on ${escaped} of 60 Tab presses`);
      // One Escape per layer (a menu or a nested confirm closes first); a layer that does not close within a second never will.
      let open = state.dialogs.length;
      for (let n = 0; n < 6 && open > 0; n++) {
        await page.key("Escape");
        const closed = await page.waitFor(`${DIALOG_COUNT} < ${open}`, 1000).catch(() => false);
        if (!closed && n >= 1) break;
        open = await page.eval(DIALOG_COUNT);
      }
      if (open > 0) dialogFails.push(`${label} "${state.dialogs.at(-1)}": Escape did not close it`);
      else if ((await page.eval(STATE)).focusOnBody)
        dialogFails.push(`${label} "${state.dialogs.at(-1)}": focus dropped to <body> after Escape`);
    }
  }
  if (stepFails.length) record("FAIL", "steps", list(stepFails, 8));
  else record("PASS", "steps", `${stepCount} steps ran: no exception, no undefined/NaN/null text, focus always on a control`);
  if (nameFails.length) record("FAIL", "names (steps)", list(nameFails, 6));
  else record("PASS", "names (steps)", "0 unnamed interactive controls");
  if (dialogFails.length) record("FAIL", "dialogs", list(dialogFails, 6));
  else
    record(
      "PASS",
      "dialogs",
      dialogsChecked ? `${dialogsChecked} step dialogs: Tab trapped, Escape closes, focus returns` : "no step leaves a dialog open",
    );
  if (expectedRefusals.length)
    record("WARN", "error toasts", `confirm each is a refusal its step means to show — ${list(expectedRefusals, 6)}`);

  /* ---------- order: backwards, each step must rebuild the same state ---------- */
  const print = (s) => JSON.stringify([s.hash, s.h1, s.dialogs, s.rows]);
  const orderFails = [];
  for (let i = stepCount - 1; i >= 0; i--) {
    const threw = await runStep(i);
    const again = await page.eval(STATE);
    if (threw) orderFails.push(`step ${i + 1} throws when run after step ${i + 2}: ${threw}`);
    else if (print(again) !== print(forward[i])) orderFails.push(`step ${i + 1}: forward ${print(forward[i])} ≠ backward ${print(again)}`);
  }
  if (orderFails.length) record("FAIL", "order", `a step depends on the step before it — ${list(orderFails, 4)}`);
  else record("PASS", "order", "every step reaches the same route, heading, dialogs and row count when run backwards");

  /* ---------- routes: everything the steps and links reach, plus one that does not exist ---------- */
  extraRoutes.forEach((route) => routes.add(route));
  routes.add("/__no-such-route__");
  const allRoutes = [...routes].filter(Boolean);
  const visited = allRoutes.slice(0, MAX_ROUTES);
  await boot(DEFAULT_WIDTH);
  const routeFails = [];
  const routeNameFails = [];
  for (const route of visited) {
    const mark = page.problems().length;
    await go(route);
    const state = await page.eval(STATE);
    const forbidden = await page.eval(FORBIDDEN);
    const thrown = problemsSince(mark);
    if (thrown.length) routeFails.push(`${route}: ${thrown[0].kind} ${thrown[0].text.slice(0, 120)}`);
    if (forbidden.text.length || forbidden.attrs.length)
      routeFails.push(`${route}: bad text ${list([...forbidden.text, ...forbidden.attrs], 3)}`);
    if (!state.h1 && !(await page.eval(`!!document.getElementById("main-content")?.innerText.trim()`)))
      routeFails.push(`${route}: renders nothing`);
    const names = await unnamed();
    if (names.count) routeNameFails.push(`${route}: ${names.count} unnamed — ${list(names.described, 2)}`);
    (await page.eval(TARGETS)).forEach((target) => smallTargets.add(target));
  }
  const skipped = allRoutes.length - visited.length;
  if (routeFails.length) record("FAIL", "routes", list(routeFails, 8));
  else
    record("PASS", "routes", `${visited.length} routes render${skipped ? ` (${skipped} more not visited: pass them with --routes)` : ""}`);
  if (routeNameFails.length) record("FAIL", "names (routes)", list(routeNameFails, 6));
  else record("PASS", "names (routes)", "0 unnamed interactive controls");

  /* ---------- reflow: every step at every width ---------- */
  const reflowFails = [];
  for (const width of widths) {
    await boot(width);
    for (let i = 0; i < stepCount; i++) {
      if (await runStep(i, 2500)) continue; // already reported by "steps"
      const r = await page.eval(REFLOW);
      if (r.pageScroll) reflowFails.push(`${width}px step ${i + 1}: the page scrolls sideways`);
      if (r.mainScroll) reflowFails.push(`${width}px step ${i + 1}: the main column scrolls sideways`);
      if (r.clipped.length) reflowFails.push(`${width}px step ${i + 1}: clipped text ${list(r.clipped, 3)}`);
    }
  }
  if (reflowFails.length) record("FAIL", "reflow", list(reflowFails, 8));
  else record("PASS", "reflow", `${stepCount} steps × ${widths.join(", ")}px: no sideways page scroll, no clipped text`);

  /* ---------- targets and the console, over the whole run ---------- */
  if (smallTargets.size)
    record("WARN", "targets", `${smallTargets.size} under 24×24px, fix or justify (WCAG 2.5.8) — ${list([...smallTargets], 8)}`);
  else record("PASS", "targets", "every control is at least 24×24px");
  const faults = [
    ...new Set(
      page
        .problems()
        .filter(isPassingFault)
        .map((p) => p.text.slice(0, 120)),
    ),
  ];
  if (faults.length)
    record(
      "WARN",
      "network",
      `a CDN failed for a moment, run again; if it repeats the page is broken for the owner too — ${list(faults, 4)}`,
    );
  const consoleProblems = page.problems().filter((p) => !isPassingFault(p));
  if (consoleProblems.length)
    record("FAIL", "console", list([...new Set(consoleProblems.map((p) => `${p.kind} ${p.text}`.slice(0, 160)))], 6));
  else record("PASS", "console", "0 errors, warnings or failed requests over the whole run");
} catch (error) {
  record("FAIL", "check crashed", String(error.message ?? error).slice(0, 400));
} finally {
  await close();
}
finish();

