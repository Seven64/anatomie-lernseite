#!/usr/bin/env node
/**
 * Erzeugt die Liste aller eindeutigen Basisnamen aus public/structures.json.
 *
 * Basisname = Name ohne Z-Anatomy-Kennung (`.j`, `.l`, `.r`, `.i`, `.e12r`, `.ol`, …),
 * exakt wie `structureBaseName()` in src/utils/text.ts sie ermittelt. Die Namen werden
 * nach System gruppiert (in der Reihenfolge unten) und in Batches zu je ca. 150 Begriffen
 * als leere Vorlage nach data/terms/batch-XXX.json geschrieben. Die deutschen Übersetzungen
 * stehen in data/terms-de/batch-XXX.json (gleiche Schlüssel), angewendet wird mit
 * scripts/apply-german.js.
 *
 * Reines ESM-JavaScript – wird direkt mit node ausgeführt.
 * Aufruf: node scripts/extract-terms.js
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const MANIFEST = join(ROOT, "public/structures.json");
const OUT_DIR = join(ROOT, "data/terms");
const BATCH_SIZE = 150;

/** Reihenfolge der Systeme wie in der Aufgabenstellung (unbekannte Systeme folgen alphabetisch). */
const SYSTEM_ORDER = [
  "skeletal", "muscular", "articular", "nervous", "cardiovascular",
  "insertions", "regions", "visceral", "lymphatic",
];

/** Gleiches Muster wie SUFFIX_PATTERN in src/utils/text.ts. */
const SUFFIX_PATTERN = /^(.*\S)\s*\.([a-z]*?)(\d*)([lr]?)\s*$/;

/** @param {string} name */
function structureBaseName(name) {
  const match = SUFFIX_PATTERN.exec(name);
  return (match ? match[1] : name).trim();
}

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
/** @type {Map<string, Set<string>>} Basisname -> Systeme, in denen er vorkommt */
const systemsByBase = new Map();
for (const structure of manifest.structures) {
  const base = structureBaseName(structure.nameLatin);
  const systems = systemsByBase.get(base) ?? new Set();
  systems.add(structure.system);
  systemsByBase.set(base, systems);
}

/** Primärsystem je Basisname (erstes in der Reihenfolge), dann alphabetisch sortieren. */
const systemRank = (/** @type {string} */ system) => {
  const index = SYSTEM_ORDER.indexOf(system);
  return index >= 0 ? index : SYSTEM_ORDER.length;
};
const bases = [...systemsByBase.entries()]
  .map(([base, systems]) => ({
    base,
    system: [...systems].sort((a, b) => systemRank(a) - systemRank(b) || a.localeCompare(b))[0],
  }))
  .sort((a, b) => systemRank(a.system) - systemRank(b.system) || a.base.localeCompare(b.base, "en"));

if (existsSync(OUT_DIR)) rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

const bySystem = {};
for (let start = 0; start < bases.length; start += BATCH_SIZE) {
  const chunk = bases.slice(start, start + BATCH_SIZE);
  /** @type {Record<string, string>} */
  const batch = {};
  for (const { base, system } of chunk) {
    batch[base] = "";
    bySystem[system] = (bySystem[system] ?? 0) + 1;
  }
  const number = String(start / BATCH_SIZE + 1).padStart(3, "0");
  writeFileSync(join(OUT_DIR, `batch-${number}.json`), `${JSON.stringify(batch, null, 2)}\n`);
}

const batchCount = Math.ceil(bases.length / BATCH_SIZE);
console.log(`✅ ${bases.length} eindeutige Basisnamen in ${batchCount} Batches à ${BATCH_SIZE} (data/terms/)`);
console.log("Nach System:", bySystem);
