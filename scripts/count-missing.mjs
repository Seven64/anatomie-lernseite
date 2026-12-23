#!/usr/bin/env node
/**
 * Zählt alle eindeutigen Basisnamen ohne echte deutsche Übersetzung
 * (fehlt, leer oder identisch mit dem englischen/lateinischen Basisnamen).
 * Berücksichtigt data/terms-de/allowlist.json (identische Begriffe mit Begründung).
 * Ergebnis schreibt nach data/fehlend.json.
 * Basisname und Zählweise entsprechen scripts/pruefen.mjs und
 * tests/germanNames.test.ts (structureBaseName aus src/utils/text.ts).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

// Gleiches Muster wie SUFFIX_PATTERN in src/utils/text.ts.
const SUFFIX_PATTERN = /^(.*\S)\s*\.([a-z]*?)(\d*)([lr]?)\s*$/;
function structureBaseName(name) {
  const match = SUFFIX_PATTERN.exec(name ?? "");
  return (match ? match[1] : (name ?? "")).trim();
}

// Strukturen laden
const manifest = JSON.parse(readFileSync(join(ROOT, "public", "structures.json"), "utf8"));

// Allowlist laden: Begriffe, die im Deutschen identisch sind ({"term": ..., "grund": ...}).
const allowlistPath = join(ROOT, "data", "terms-de", "allowlist.json");
const allowlistRaw = JSON.parse(readFileSync(allowlistPath, "utf8"));
const allowSet = new Set(allowlistRaw.map((entry) => entry.term ?? entry));

const missing = new Map(); // baseName -> count of structures

for (const structure of manifest.structures) {
  const base = structureBaseName(structure.nameLatin);
  if (allowSet.has(base)) continue;
  const nameDeBase = structureBaseName(structure.nameDe ?? "");
  if (!nameDeBase || nameDeBase.toLowerCase() === base.toLowerCase()) {
    missing.set(base, (missing.get(base) ?? 0) + 1);
  }
}

// Als JSON schreiben
const output = {
  generatedAt: new Date().toISOString(),
  totalStructures: manifest.structures.length,
  missingCount: missing.size,
  structuresWithMissing: Array.from(missing.entries()).map(([base, count]) => ({
    base,
    count,
    examples: manifest.structures
      .filter((s) => structureBaseName(s.nameLatin) === base)
      .slice(0, 3)
      .map((s) => ({
        id: s.id,
        nameLatin: s.nameLatin,
        nameDe: s.nameDe,
        nameEn: s.nameEn,
      })),
  })),
};

const outputPath = join(ROOT, "data", "fehlend.json");
mkdirSync(join(ROOT, "data"), { recursive: true });
writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n");

console.log(`✅ Fertig: ${missing.size} eindeutige Basisnamen ohne deutsche Übersetzung gefunden`);
console.log(`   Gesamtstrukturen: ${manifest.structures.length}`);
console.log(`   Datei geschrieben nach: ${outputPath}`);

if (missing.size > 0) {
  console.log("\nÜbersicht der fehlenden Basisnamen:");
  for (const [base, count] of missing.entries()) {
    console.log(`  - "${base}": ${count} Struktur(en)`);
  }
}
