#!/usr/bin/env node
// The inventory of a proto-preact prototype: every detail a spec must account for, each with a stable ID.
// usage: node inventory.mjs <prototype.html> [--out <inventory.md>] [--work <dir>]
//   --out   write the markdown there (default: stdout)
//   --work  where the headless browser keeps its profile (default: the prototype folder's scratch/)
//
// Static, from the source: SHA-256, line count, the section outline (proto-preact's outline.mjs), every `Decision:` line
// (D#), every `Not in the app:` line (N#), and every component the prototype declares (K#), with the part it sits in.
// Rendered, by running each Scenarios step: its route, headings, dialogs, controls with accessible names and disabled
// reasons, form fields with help and errors, table headers, alerts, toasts and live messages (S#), and every in-app route
// reached (R#). Controls on at least half the steps are listed once, under Common; each step lists only the controls that
// are new since the step before it, so every control appears at least once and the shell is not repeated 30 times. The
// Scenarios panel is prototype chrome and is left out.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const protoScripts = resolve(here, "../../proto-preact/scripts");
const { launch, pageUrl } = await import(join(protoScripts, "cdp.mjs"));

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : null;
};
const file = args.find(
  (a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"),
);
if (!file || !existsSync(file)) {
  console.error(
    "usage: node inventory.mjs <prototype.html> [--out <inventory.md>] [--work <dir>]",
  );
  process.exit(2);
}
const abs = resolve(file);
const source = readFileSync(abs, "utf8");
const lines = source.replace(/\n$/, "").split("\n");
const workDir = resolve(flag("work") ?? join(dirname(dirname(abs)), "scratch"));
mkdirSync(workDir, { recursive: true });

/* ---------- static: pin, outline, markers ---------- */

const sha = createHash("sha256").update(source).digest("hex");
const outline = spawnSync(
  process.execPath,
  [join(protoScripts, "outline.mjs"), abs],
  { encoding: "utf8" },
).stdout.trim();

const commentText = (line) =>
  line
    .replace(/^\s*(\/\*+|\*+\/?|\/\/|<!--)\s?/, "")
    .replace(/\s*(\*\/|-->)\s*$/, "")
    .trim();
const isContinuation = (line) =>
  /^\s*(\*(?!\/)|\/\/)/.test(line) &&
  !/Decision|Not in the app:/.test(line) &&
  commentText(line) !== "";

const markers = (pattern) =>
  lines.flatMap((line, i) => {
    if (!pattern.test(line)) return [];
    const text = [commentText(line.slice(line.search(pattern)))];
    for (
      let j = i + 1;
      j < lines.length && j <= i + 6 && isContinuation(lines[j]);
      j++
    )
      text.push(commentText(lines[j]));
    return [{ line: i + 1, text: text.join(" ").replace(/\s+/g, " ") }];
  });
/** Every component the prototype declares (a capitalised arrow or function), with the part it sits in: the part's rule
 * comment usually names the real file it mirrors, which is where the reuse decision starts. */
const components = (() => {
  const found = [];
  let part = "";
  let section = "";
  lines.forEach((line, i) => {
    const rule = line.match(/\/\*\s*-{3,}\s*(.+?)\s*-{3,}\s*\*\//);
    if (rule) part = rule[1];
    if (/\/\*\s*={5,}/.test(line)) {
      section = commentText(lines[i + 1] ?? "").slice(0, 90);
      part = "";
    }
    const m = line.match(
      /^\s*(?:const|function)\s+([A-Z][a-z][A-Za-z0-9]*)\s*(?:=\s*(?:\(|[a-z_]\w*\s*=>|async)|\()/,
    );
    if (m) found.push({ name: m[1], line: i + 1, part, section });
  });
  return found;
})();
const decisions = markers(/Decision( \([^)]*\))?:/);
const notInApp = markers(/Not in the app:/);

/* ---------- rendered: run every step ---------- */

const SNAPSHOT = `(() => {
  const panel = document.querySelector("#panel-root");
  const inApp = (el) => !(panel && panel.contains(el)) && !el.closest("[data-scenarios]");
  const visible = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && getComputedStyle(el).visibility !== "hidden";
  const clean = (s) => (s ?? "").replace(/\\s+/g, " ").trim();
  const byIds = (ids) => clean((ids ?? "").split(/\\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" "));
  const nameOf = (el) =>
    clean(el.getAttribute("aria-label")) ||
    byIds(el.getAttribute("aria-labelledby")) ||
    clean([...(el.labels ?? [])].map((l) => l.textContent).join(" ")) ||
    clean(el.textContent) ||
    clean(el.getAttribute("title")) ||
    clean(el.getAttribute("placeholder"));
  const all = (sel) => [...document.querySelectorAll(sel)].filter(inApp).filter(visible);
  const roleOf = (el) =>
    el.getAttribute("role") || (el.tagName === "A" ? "link" : el.tagName === "BUTTON" ? "button" : el.tagName === "SELECT" ? "select" : el.tagName === "TEXTAREA" ? "textbox" : el.tagName === "INPUT" ? (el.type === "checkbox" || el.type === "radio" ? el.type : "textbox") : el.tagName.toLowerCase());
  const fieldSel = 'input:not([type="hidden"]), select, textarea';
  const controls = all('a[href], button, [role="button"], [role="menuitem"], [role="menuitemradio"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="option"]')
    .filter((el) => !el.matches(fieldSel))
    .map((el) => {
      const disabled = el.disabled || el.getAttribute("aria-disabled") === "true";
      const extra = [];
      if (disabled) extra.push("disabled" + (byIds(el.getAttribute("aria-describedby")) ? ": " + byIds(el.getAttribute("aria-describedby")) : ""));
      if (el.getAttribute("aria-pressed")) extra.push("pressed=" + el.getAttribute("aria-pressed"));
      if (el.getAttribute("aria-selected") === "true" || el.getAttribute("aria-current")) extra.push("current");
      const href = el.tagName === "A" ? el.getAttribute("href") : "";
      return { role: roleOf(el), name: nameOf(el), href: href && href.startsWith("#") ? href : "", extra: extra.join(", ") };
    });
  const fields = all(fieldSel).map((el) => ({
    role: roleOf(el),
    name: nameOf(el),
    type: el.type || el.tagName.toLowerCase(),
    required: el.required || el.getAttribute("aria-required") === "true",
    invalid: el.getAttribute("aria-invalid") === "true",
    checked: (el.type === "checkbox" || el.type === "radio") && el.checked,
    value: el.type === "password" || el.type === "checkbox" || el.type === "radio" ? "" : clean(el.value).slice(0, 80),
    described: byIds(el.getAttribute("aria-describedby")),
  }));
  const dialogs = all('[aria-modal="true"], [role="dialog"], [role="alertdialog"]').map((el) => ({
    role: el.getAttribute("role") || "dialog",
    name: nameOf(el).slice(0, 120),
    description: byIds(el.getAttribute("aria-describedby")),
  }));
  const headings = all("h1, h2, h3, h4").map((h) => h.tagName.toLowerCase() + " " + clean(h.textContent));
  const tables = all("table").map((t) => ({
    name: nameOf(t.querySelector("caption") ?? t).slice(0, 80) || "",
    headers: [...t.querySelectorAll("thead th")].map((th) => clean(th.textContent)).filter(Boolean),
    rows: t.querySelectorAll("tbody tr").length,
  }));
  const alerts = all('[role="alert"]').map((el) => clean(el.textContent)).filter(Boolean);
  const toasts = [...document.querySelectorAll("#toaster *")].filter((el) => el.children.length === 0 || el.matches("li,[role='status'],[role='alert']")).map((el) => clean(el.textContent)).filter(Boolean);
  const live = all('[role="status"], [aria-live="polite"], [aria-live="assertive"]').filter((el) => !el.closest("#toaster")).map((el) => clean(el.textContent)).filter(Boolean);
  const links = [...document.querySelectorAll('a[href^="#/"]')].filter(inApp).map((a) => a.getAttribute("href").slice(1));
  return JSON.stringify({ hash: location.hash.slice(1), title: document.title, headings, dialogs, controls, fields, tables, alerts, toasts: [...new Set(toasts)], live: [...new Set(live)], links });
})()`;

const { page, close } = await launch({ workDir, timezone: "UTC" });
await page.goto(pageUrl(abs));
await page.waitFor(
  `typeof window.STEPS !== "undefined" && typeof window.runStep === "function"`,
  15000,
);
const steps = JSON.parse(
  await page.eval(
    `JSON.stringify(window.STEPS.map((s) => ({ title: s.title ?? "", description: s.description ?? "", route: typeof s.route === "string" ? s.route : "" })))`,
  ),
);
const snaps = [];
for (let i = 0; i < steps.length; i++) {
  await page.eval(`runStep(${i})`);
  await page.settle(4000, 500);
  snaps.push(JSON.parse(await page.eval(SNAPSHOT)));
}
const consoleProblems = page.problems();
await close();

/* ---------- common: controls on at least half the steps ---------- */

const key = (c) => `${c.role}|${c.name}|${c.href}`;
const counts = new Map();
const firstSeen = new Map();
snaps.forEach((s) =>
  s.controls.forEach((c) => {
    if (!firstSeen.has(key(c))) firstSeen.set(key(c), c);
  }),
);
snaps.forEach((s) =>
  new Set(s.controls.map(key)).forEach((k) =>
    counts.set(k, (counts.get(k) ?? 0) + 1),
  ),
);
const commonKeys = new Set(
  snaps.length > 1
    ? [...counts].filter(([, n]) => n * 2 >= snaps.length).map(([k]) => k)
    : [],
);
const common = [...commonKeys].map((k) => ({
  ...firstSeen.get(k),
  seen: counts.get(k),
}));

const routes = [
  ...new Set(snaps.flatMap((s) => [s.hash, ...s.links]).filter(Boolean)),
].sort();

/* ---------- markdown ---------- */

const out = [];
const push = (...l) => out.push(...l);
const ctrl = (c) =>
  `${c.role} "${c.name}"${c.href ? ` → ${c.href}` : ""}${c.extra ? ` [${c.extra}]` : ""}`;
const uniq = (arr) => [
  ...new Map(arr.map((c) => [key(c) + c.extra, c])).values(),
];

push(
  `# Inventory: ${basename(abs)}`,
  "",
  `- File: \`${abs}\``,
  `- SHA-256: \`${sha}\``,
  `- Lines: ${lines.length}`,
  `- Steps: ${steps.length} (S1–S${steps.length}) · Routes: ${routes.length} (R#) · Decision lines: ${decisions.length} (D#) · Not in the app: ${notInApp.length} (N#) · Components: ${components.length} (K#)`,
  `- Console during the run: ${consoleProblems.length ? consoleProblems.map((p) => `${p.kind} ${p.text}`).join("; ") : "clean"}`,
  "",
  "Every ID below needs a home in the spec's traceability matrix. Writers (W#), collections (C#) and derivations (V#) are",
  "added by hand from the data and writer sections the outline names.",
  "",
  "## Outline",
  "",
  "```",
  outline,
  "```",
  "",
  "## Routes (R#)",
  "",
  ...routes.map((r, i) => `- R${i + 1} \`#${r}\``),
  "",
  "## Decision lines (D#)",
  "",
  ...decisions.map((d, i) => `- D${i + 1} L${d.line}: ${d.text}`),
  "",
  "## Not in the app (N#)",
  "",
  ...notInApp.map((d, i) => `- N${i + 1} L${d.line}: ${d.text}`),
  "",
  "## Components (K#)",
  "",
  "Each needs a reuse decision: reuse, extend, compose or new (spec §4). Kit components (runtime, Scenarios panel) are",
  "classed as kit and not ported.",
  "",
  ...components.map(
    (c, i) =>
      `- K${i + 1} \`${c.name}\` L${c.line}${c.part ? ` · part: ${c.part}` : ""}${c.section ? ` · section: ${c.section}` : ""}`,
  ),
  "",
  "## Common (controls on at least half the steps)",
  "",
  ...common.map((c) => `- ${ctrl(c)} (${c.seen}/${snaps.length} steps)`),
  "",
  "## Steps (S#)",
);
steps.forEach((step, i) => {
  const s = snaps[i];
  push(
    "",
    `### S${i + 1} ${step.title}`,
    "",
    `Route \`#${s.hash}\` · title "${s.title}"`,
    "",
    `> ${step.description.replace(/\s+/g, " ")}`,
    "",
  );
  if (s.headings.length) push(`- Headings: ${s.headings.join(" · ")}`);
  s.dialogs.forEach((d) =>
    push(
      `- Dialog (${d.role}) "${d.name}"${d.description ? `: ${d.description}` : ""}`,
    ),
  );
  s.tables.forEach((t) =>
    push(
      `- Table${t.name ? ` "${t.name}"` : ""}: ${t.headers.join(" | ") || "(no header row)"} · ${t.rows} rows`,
    ),
  );
  s.fields.forEach((f) =>
    push(
      `- Field ${f.role} "${f.name}" (${f.type}${f.required ? ", required" : ""}${f.invalid ? ", invalid" : ""}${f.checked ? ", checked" : ""})${f.value ? ` value "${f.value}"` : ""}${f.described ? ` — ${f.described}` : ""}`,
    ),
  );
  const before = new Set(
    i > 0 ? snaps[i - 1].controls.map((c) => key(c) + c.extra) : [],
  );
  const own = uniq(
    s.controls.filter(
      (c) => !commonKeys.has(key(c)) && !before.has(key(c) + c.extra),
    ),
  );
  if (own.length)
    push(
      `- Controls${i > 0 ? ` (new since S${i})` : ""}: ${own.map(ctrl).join(" · ")}`,
    );
  s.alerts.forEach((a) => push(`- Alert: ${a}`));
  s.toasts.forEach((t) => push(`- Toast: ${t}`));
  s.live.forEach((l) => push(`- Live: ${l}`));
});
push("");

const md = out.join("\n");
const outFile = flag("out");
if (outFile) {
  mkdirSync(dirname(resolve(outFile)), { recursive: true });
  writeFileSync(outFile, md);
  console.log(
    `${outFile}: ${steps.length} steps, ${routes.length} routes, ${decisions.length} D, ${notInApp.length} N, ${components.length} K, sha ${sha.slice(0, 16)}`,
  );
} else process.stdout.write(md);
