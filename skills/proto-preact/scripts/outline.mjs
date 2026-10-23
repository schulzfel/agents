#!/usr/bin/env node
// The map of a prototype file, so nobody has to read 5,000 lines to find one section.
// usage: node outline.mjs <prototype.html> [--decls]
//   --decls  also list the top-level names declared in each part
// Sections are the banner comments (/* ===== … ===== */); parts are the rule comments (/* ---------- name ---------- */).
// Read a section with the Read tool: offset = its first line, limit = its length.
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const [file, ...flags] = process.argv.slice(2);
if (!file) {
  console.error("usage: node outline.mjs <prototype.html> [--decls]");
  process.exit(2);
}
const withDecls = flags.includes("--decls");
const lines = readFileSync(file, "utf8").replace(/\n$/, "").split("\n");
const pad = (n) => String(n).padStart(5);
const range = (from, to) => `${pad(from)}-${String(to).padEnd(5)}`;

console.log(`${basename(file)}  ${lines.length} lines\n`);

/* ---------- the document around the script ---------- */

const deps = [];
const styles = [];
let styleStart = null;
let scriptStart = null;
let scriptEnd = null;
let inImportMap = false;
const roots = [];
lines.forEach((line, i) => {
  const n = i + 1;
  // The import map's libraries are dependencies too; the map is not the script.
  if (/<script\b[^>]*type=["']importmap["']/.test(line)) inImportMap = true;
  if (inImportMap) {
    for (const m of line.matchAll(/"(https:\/\/[^"]+)"/g)) deps.push({ n, url: m[1].replace(/^https:\/\//, "").split("?")[0] });
    if (/<\/script>/.test(line)) inImportMap = false;
    return;
  }
  // A tag's src or href may sit on its own line (Prettier wraps long <link> tags).
  const dep = scriptStart === null ? line.match(/(?:^|\s)(?:src|href)="(https:\/\/[^"]+)"/) : null;
  if (dep && !/rel="preconnect"/.test(line)) deps.push({ n, url: dep[1].replace(/^https:\/\//, "").split("?")[0] });
  const style = line.match(/<style\b([^>]*)>/);
  if (style) styleStart = { n, type: (style[1].match(/type="([^"]+)"/) ?? [])[1] ?? "" };
  if (/<\/style>/.test(line) && styleStart) {
    styles.push({ ...styleStart, end: n });
    styleStart = null;
  }
  if (scriptStart === null && /<script(?![^>]*\ssrc=)[^>]*>\s*$/.test(line)) scriptStart = n;
  if (scriptStart !== null && scriptEnd === null && /<\/script>/.test(line) && n > scriptStart) scriptEnd = n;
  if (scriptStart === null) {
    const root = line.match(/<(?:div|section|main|aside)\b[^>]*\sid="([^"]+)"/);
    if (root) roots.push({ n, id: root[1] });
  }
});
if (deps.length) console.log(`head    ${range(deps[0].n, deps.at(-1).n)} ${deps.map((d) => d.url).join(" · ")}`);
styles.forEach((s) => console.log(`style   ${range(s.n, s.end)} ${s.type || "plain css"}`));
if (roots.length) console.log(`roots   ${range(roots[0].n, roots.at(-1).n)} ${roots.map((r) => `#${r.id}`).join(" ")}`);
if (scriptStart === null) {
  console.log("\nno inline <script> found");
  process.exit(0);
}
console.log(`script  ${range(scriptStart, scriptEnd ?? lines.length)}\n`);

/* ---------- sections and parts inside the script ---------- */

const sections = [];
let current = { start: scriptStart + 1, title: "(before the first banner)", parts: [] };
let part = null;
const declRe = /^\s{0,8}(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/;
const baseIndent = (() => {
  const banner = lines.slice(scriptStart, scriptEnd ?? lines.length).find((line) => /^\s*\/\* ={10,}\s*$/.test(line));
  return banner ? banner.match(/^\s*/)[0].length : 0;
})();
for (let i = scriptStart; i < (scriptEnd ?? lines.length) - 1; i++) {
  const line = lines[i];
  const n = i + 1;
  if (/^\s*\/\* ={10,}\s*$/.test(line)) {
    const text = [];
    let j = i + 1;
    while (j < lines.length && !/={10,} \*\/\s*$/.test(lines[j])) text.push(lines[j++].replace(/^\s*\*\s?/, "").trim());
    current.end = n - 1;
    if (current.end >= current.start && (current.parts.length || sections.length === 0)) sections.push(current);
    current = { start: n, title: text.join(" ").replace(/\s+/g, " "), parts: [] };
    part = null;
    i = j;
    continue;
  }
  const rule = line.match(/^\s*\/\* -{5,} (.*?) -{5,} \*\/\s*$/);
  if (rule) {
    part = { n, name: rule[1], decls: [] };
    current.parts.push(part);
    continue;
  }
  const decl = line.match(declRe);
  if (decl && line.match(/^\s*/)[0].length === baseIndent) {
    if (!part) {
      part = { n, name: "", decls: [] };
      current.parts.push(part);
    }
    part.decls.push(decl[1]);
  }
}
current.end = (scriptEnd ?? lines.length) - 1;
sections.push(current);

const clip = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
sections.forEach((section, index) => {
  if (section.title === "(before the first banner)" && !section.parts.some((p) => p.decls.length)) return;
  console.log(`[${index}] ${range(section.start, section.end)} ${clip(section.title, 150)}`);
  section.parts.forEach((p) => {
    const label = p.name ? clip(p.name, 100) : "(unnamed part)";
    console.log(`        ${pad(p.n)}  ${label}${p.decls.length ? `  (${p.decls.length})` : ""}`);
    if (withDecls && p.decls.length) {
      let row = "";
      for (const name of p.decls) {
        if (row.length + name.length > 110) {
          console.log(`               ${row}`);
          row = "";
        }
        row += `${name} `;
      }
      if (row) console.log(`               ${row}`);
    }
  });
});

