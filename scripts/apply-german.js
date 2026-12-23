#!/usr/bin/env node
/**
 * Setzt nameDe (und nameEn) in public/structures.json für alle Strukturen.
 *
 * - nameDe wird aus data/terms-de/ gelesen (Priorität: nachtrag.json > batch-*.json).
 * - nameEn wird aus dem englischen Basisnamen gesetzt.
 * - version wird auf 1.3.1 gesetzt (muss mit STRUCTURES_VERSION in
 *   src/utils/DataManager.ts passen).
 *
 * scripts/sync-structures.js darf nameDe nicht überschreiben.
 *
 * Reines ESM-JavaScript – direkt mit node ausführbar.
 * Aufruf: node scripts/apply-german.js
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TERMS_DIR = join(ROOT, "data/terms-de");
const MANIFEST = join(ROOT, "public/structures.json");

/* Gleiches Muster wie SUFFIX_PATTERN/structureBaseName in src/utils/text.ts
   (Kennung wie .j, .l, .e12r, .ol sowie Leerraum davor und am Ende werden entfernt). */
const SUFFIX_PATTERN = /^(.*\S)\s*\.([a-z]*?)(\d*)([lr]?)\s*$/;
function structureBaseName(name) {
  const match = SUFFIX_PATTERN.exec(name);
  return (match ? match[1] : name).trim();
}

/* ---------------------------------------------------------------------------
   Hauptablauf
   --------------------------------------------------------------------------- */
// Zuerst nach Nachtrag-Datei suchen (höchste Priorität)
const NACHTRAG_PATH = join(TERMS_DIR, "nachtrag.json");
let nameDeByBase = new Map();
if (existsSync(NACHTRAG_PATH)) {
  const nachtrag = JSON.parse(readFileSync(NACHTRAG_PATH, 'utf8'));
  for (const [base, de] of Object.entries(nachtrag)) {
    if (de) nameDeByBase.set(base.trim(), de);
  }
}
// Danach Batch-Dateien in fester (sortierter) Reihenfolge lesen (niedrigere Priorität):
// Nur batch-*.json, damit allowlist.json/allowlist-neu.json nie als Übersetzungen gelesen werden.
const existingBases = new Set(nameDeByBase.keys());
for (const file of readdirSync(TERMS_DIR).filter((f) => /^batch-\d+\.json$/.test(f)).sort()) {
  const batch = JSON.parse(readFileSync(join(TERMS_DIR, file), "utf8"));
  for (const [base, de] of Object.entries(batch)) {
    // Nur überschreiben, wenn die Basis noch nicht durch Nachtrag abgedeckt ist
    if (!existingBases.has(base.trim())) {
      if (de) nameDeByBase.set(base.trim(), de);
    }
  }
}

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
let count = 0;
for (const structure of manifest.structures) {
  const base = structureBaseName(structure.nameLatin);
  // nameDe setzt den übersetzten Basisnamen, falls vorhanden, sonst undefined
  structure.nameDe = nameDeByBase.has(base) ? nameDeByBase.get(base) : undefined;
  structure.nameEn = base;
  count++;
}
manifest.version = "1.3.1";
writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`✅ ${count} Strukturen haben nameDe/nameEn, Version ${manifest.version}`);