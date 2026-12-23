// Ordnet jede Struktur in public/structures.json einer Körperregion zu.
//
//   node scripts/assign-regions.mjs           schreibt structures.json
//   node scripts/assign-regions.mjs --report  zeigt nur Verteilung und Widersprüche
//
// Reihenfolge: Korrekturen → vorhandene Region → Einzelentscheidungen → Lage im 3D-Modell
// (nächstgelegene Knochen) bzw. Namensregeln. Was mehrere Regionen durchzieht, wird „multiple“.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readModelPoints } from "./regions/glbPoints.mjs";
import { BY_NAME, CORRECTIONS } from "./regions/overrides.mjs";
import { regionByName } from "./regions/rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(root, "public/structures.json");
const report = process.argv.includes("--report");
const NEAREST = 5;
const LIMBS = new Set(["upper_limb", "lower_limb"]);
/** Anteil der Punkte, ab dem die Lage als eindeutig gilt. */
const CLEAR_SHARE = 0.7;

const match = (rules, name) => rules.find(([, pattern]) => pattern.test(name))?.[0];

const text = readFileSync(file, "utf8");
const data = JSON.parse(text);
const points = await readModelPoints(root);
const pointsOf = structure => points.get(`${structure.system}/${structure.objectName}`);

/** Ohne Geometrie: Region aus Korrekturen, Export oder Namen. */
function decideByName(structure) {
  const name = structure.nameEn;
  const known = structure.region && !["unknown", "multiple"].includes(structure.region) ? structure.region : undefined;
  return match(CORRECTIONS, name) ?? known ?? match(BY_NAME, name) ?? regionByName(name);
}

// Knochen mit sicherer Region bilden die Landkarte für alles andere.
const anchors = [];
for (const structure of data.structures) {
  if (structure.system !== "skeletal") continue;
  const region = decideByName(structure);
  if (region && region !== "multiple") for (const point of pointsOf(structure) ?? []) anchors.push([...point, region]);
}

/** Anteil je Region nach den nächstgelegenen Knochenpunkten. */
function regionShares(samples) {
  const shares = new Map();
  const step = Math.max(1, Math.floor(samples.length / 14));
  let total = 0;
  for (let i = 0; i < samples.length; i += step) {
    const [x, y, z] = samples[i];
    const best = [];
    for (const [ax, ay, az, region] of anchors) {
      const distance = (ax - x) ** 2 + (ay - y) ** 2 + (az - z) ** 2;
      if (best.length === NEAREST && distance >= best[NEAREST - 1][0]) continue;
      best.push([distance, region]);
      best.sort((a, b) => a[0] - b[0]);
      if (best.length > NEAREST) best.pop();
    }
    for (const [, region] of best) shares.set(region, (shares.get(region) ?? 0) + 1);
    total += best.length;
  }
  return [...shares].map(([region, count]) => [region, count / total]).sort((a, b) => b[1] - a[1]);
}

const cache = new Map();
const conflicts = new Map();
const counts = {};
for (const structure of data.structures) {
  const name = structure.nameEn;
  let region = decideByName(structure);
  const samples = pointsOf(structure);
  if (samples?.length && (!region || report)) {
    const key = `${structure.system}/${name}`;
    if (!cache.has(key)) cache.set(key, regionShares(samples));
    const [top, share] = cache.get(key)[0];
    if (!region) region = share >= CLEAR_SHARE || LIMBS.has(top) && share > 0.5 ? top : "multiple";
    else if (region !== "multiple" && top !== region && share >= CLEAR_SHARE && (LIMBS.has(top) || LIMBS.has(region))) {
      conflicts.set(key, `${key}: ${region}, Lage ${top} ${Math.round(share * 100)} %`);
    }
  }
  structure.region = region ?? "multiple";
  if (!region) conflicts.set(`?${structure.system}/${name}`, `ohne Regel: ${structure.system}/${name}`);
  counts[structure.region] = (counts[structure.region] ?? 0) + 1;
}

console.log("Strukturen je Region:", counts);
if (report) console.log([...conflicts.values()].join("\n"));
else writeFileSync(file, JSON.stringify(data, null, 2) + (text.endsWith("\n") ? "\n" : ""));
