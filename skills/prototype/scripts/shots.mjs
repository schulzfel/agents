#!/usr/bin/env node
// Screenshots of a prototype's Scenarios steps, for the visual pass: look at them, compare with the real app.
// usage: node shots.mjs <prototype.html> <out-dir> [--steps 1,4,7] [--width 1440] [--height 900] [--dark] [--full] [--route /path]
//   --steps  1-based step numbers (default: every step)        --dark   the dark theme
//   --full   the whole page, not only the viewport             --route  shoot one hash route instead of the steps
// Writes <out-dir>/step-NN-<width>[-dark].png (or route-<width>.png). Read the PNGs with the Read tool.
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, pageUrl } from "./cdp.mjs";

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? null : args[i + 1];
};
const positional = args.filter((a, i) => !a.startsWith("--") && !["--steps", "--width", "--height", "--route"].includes(args[i - 1]));
const [file, outDir] = positional;
if (!file || !outDir || !existsSync(file)) {
  console.error(
    "usage: node shots.mjs <prototype.html> <out-dir> [--steps 1,4,7] [--width 1440] [--height 900] [--dark] [--full] [--route /path]",
  );
  process.exit(2);
}
const width = Number(flag("width") ?? 1440);
const height = Number(flag("height") ?? 900);
const dark = args.includes("--dark");
const fullPage = args.includes("--full");
const route = flag("route");
mkdirSync(outDir, { recursive: true });

const { page, close } = await launch({ width, height, workDir: resolve(outDir) });
const settle = () => page.settle();
try {
  if (dark) await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
  await page.goto(pageUrl(file, route ?? ""));
  await page.waitFor(`document.fonts.status === "loaded" && !!document.getElementById("app")?.firstElementChild`, 15000).catch(() => {});
  await settle();
  // A theme the prototype keeps in its own state follows the class, as the app's theme provider sets it.
  const applyDark = () => (dark ? page.eval(`document.documentElement.classList.add("dark")`) : null);
  const suffix = `${width}${dark ? "-dark" : ""}`;
  if (route) {
    await applyDark();
    const out = join(outDir, `route-${suffix}.png`);
    await page.screenshot(out, { fullPage });
    console.log(out);
  } else {
    const total = await page.eval(`typeof STEPS !== "undefined" ? STEPS.length : 0`);
    const wanted = (flag("steps") ?? "").split(",").filter(Boolean).map(Number);
    const steps = wanted.length ? wanted : Array.from({ length: total }, (_, i) => i + 1);
    for (const number of steps) {
      if (number < 1 || number > total) {
        console.error(`step ${number} does not exist (1-${total})`);
        continue;
      }
      await page.eval(`runStep(${number - 1})`);
      await settle();
      await applyDark();
      const out = join(outDir, `step-${String(number).padStart(2, "0")}-${suffix}.png`);
      await page.screenshot(out, { fullPage });
      console.log(`${out}  ${await page.eval(`STEPS[${number - 1}].title`)}`);
    }
  }
  const problems = page.problems();
  if (problems.length) console.error(`console: ${problems.map((p) => `${p.kind} ${p.text}`.slice(0, 140)).join(" | ")}`);
} finally {
  await close();
}

