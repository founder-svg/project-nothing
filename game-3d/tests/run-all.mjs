// Unified test runner executing all Milestone 1–11 automated Node unit tests.
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const suites = [
  "m1-core.test.mjs",
  "m2-world.test.mjs",
  "m3-player.test.mjs",
  "m4-vehicles.test.mjs",
  "m5-ai.test.mjs",
  "m6-env.test.mjs",
  "m7-combat.test.mjs",
  "m8-police.test.mjs",
  "m9-economy.test.mjs",
  "m10-missions-save.test.mjs",
  "m11-lod.test.mjs",
  "m12-living-city.test.mjs"
];

let passed = 0;
for (const file of suites) {
  const full = path.join(dir, file);
  console.log(`\n=== ${file} ===`);
  execFileSync(process.execPath, [full], { stdio: "inherit" });
  passed++;
}
console.log(`\nALL ${passed}/${suites.length} MILESTONE TEST SUITES PASSED.`);
