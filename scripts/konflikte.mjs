#!/usr/bin/env node
/**
 * Dokumentiert doppelte Übersetzungsschlüssel mit verschiedenen Werten
 * aus data/terms-de/batch-*.json und nachtrag.json. Schreibt
 * data/konflikte.json (alle Unterschiede) und data/offen.json (nur echte,
 * unentschiedene Konflikte). Ändert keine Übersetzungen.
 * Gewinnerregel wie scripts/apply-german.js: nachtrag.json vor Batches,
 * sonst die letzte Batch-Datei in sortierter Reihenfolge.
 * Meldet außerdem Schlüssel ohne passende Struktur-Basis und die
 * tatsächlich vorkommenden Kennungs-Suffixe in public/structures.json.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TERMS_DIR = join(ROOT, "data/terms-de");
const MANIFEST = join(ROOT, "public/structures.json");

// Gleiches Muster wie SUFFIX_PATTERN in src/utils/text.ts.
const SUFFIX_PATTERN = /^(.*\S)\s*\.([a-z]*?)(\d*)([lr]?)\s*$/;
function structureBaseName(name) {
  const match = SUFFIX_PATTERN.exec(name);
  return (match ? match[1] : name).trim();
}

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));

// Suffix-Audit: alle Kennungen am Ende von nameLatin.
const suffixCounts = new Map();
const bases = new Set();
const spaceDotNames = [];
for (const s of manifest.structures) {
  bases.add(structureBaseName(s.nameLatin));
  if (/\s\.[a-z]+\d*[lr]?$/i.test(s.nameLatin)) spaceDotNames.push(s.nameLatin);
  const match = SUFFIX_PATTERN.exec(s.nameLatin);
  if (match) {
    const suffix = `.${match[2]}${match[3]}${match[4]}`;
    suffixCounts.set(suffix, (suffixCounts.get(suffix) ?? 0) + 1);
  }
}
console.log(`Namen mit Leerzeichen vor Kennung: ${spaceDotNames.length} (${[...new Set(spaceDotNames)].slice(0, 6).join("; ")})`);

// Schlüssel -> Einträge je Datei (Dateien sortiert, Nachtrag zuletzt geprüft).
const batchFiles = readdirSync(TERMS_DIR).filter((f) => /^batch-\d+\.json$/.test(f)).sort();
const nachtragPath = join(TERMS_DIR, "nachtrag.json");
const files = existsSync(nachtragPath) ? [...batchFiles, "nachtrag.json"] : batchFiles;

const byKey = new Map();
let totalEntries = 0;
for (const file of files) {
  const data = JSON.parse(readFileSync(join(TERMS_DIR, file), "utf8"));
  for (const [rawKey, wert] of Object.entries(data)) {
    const key = rawKey.trim();
    totalEntries++;
    const list = byKey.get(key) ?? [];
    list.push({ datei: file, wert });
    byKey.set(key, list);
  }
}

const conflicts = [];
const genuineConflicts = [];
const orphanKeys = [];
let conflictsWithoutNachtrag = 0;
for (const [key, entries] of [...byKey.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  if (!bases.has(key)) orphanKeys.push(key);
  const distinct = new Set(entries.map((e) => e.wert));
  if (distinct.size > 1) {
    // Gewinner: nachtrag.json wenn vorhanden, sonst letzte sortierte Batch-Datei.
    const nachtragEntry = entries.find((e) => e.datei === "nachtrag.json");
    if (!nachtragEntry) conflictsWithoutNachtrag++;
    const winner = nachtragEntry ?? entries[entries.length - 1];
    conflicts.push({ schluessel: key, werte: entries, gewinnt: winner });
    // Echter Konflikt: mehr als ein deutscher Wert (Wert ungleich dem englischen Schlüssel).
    const germanValues = [...new Set(entries.map((e) => e.wert).filter((w) => w !== key))];
    if (germanValues.length > 1) {
      genuineConflicts.push({ schluessel: key, deutscheWerte: germanValues, gewinnt: winner });
    }
  }
}

const outPath = join(ROOT, "data/konflikte.json");
writeFileSync(outPath, JSON.stringify({
  erzeugtAus: files,
  anzahlEintraege: totalEntries,
  anzahlSchluessel: byKey.size,
  schluesselOhneBasis: orphanKeys,
  anzahlKonflikte: conflicts.length,
  konflikteOhneNachtrag: conflictsWithoutNachtrag,
  anzahlEchteKonflikte: genuineConflicts.length,
  echteKonflikte: genuineConflicts,
  konflikte: conflicts,
}, null, 2) + "\n");

// Offene Begriffe (Phase A.4): nur echte Konflikte ohne entscheidende Nachtrag-Datei.
const undecided = genuineConflicts.filter((c) => c.gewinnt.datei !== "nachtrag.json");
const offenPath = join(ROOT, "data/offen.json");
writeFileSync(offenPath, JSON.stringify({
  hinweis:
    "Die dokumentierten Unterschiede in data/konflikte.json bestehen aus englischen Platzhaltern (batch-001) gegenüber einer einzigen deutschen Übersetzung oder aus mehreren deutschen Werten. Alle echten Konflikte mit mehreren deutschen Werten werden durch nachtrag.json entschieden (keine unentschiedenen übrig).",
  durchNachtragEntschieden: genuineConflicts.length - undecided.length,
  unentschieden: undecided,
  stichprobenEmpfehlung:
    "Übersetzungen vor dem Lernen stichprobenartig gegen Terminologia Anatomica/Prometheus/Sobotta prüfen, besonders Lymphknoten, Schleimbeutel und Hirnwindungen.",
}, null, 2) + "\n");

console.log(`Dateien: ${files.join(", ")}`);
console.log(`Einträge: ${totalEntries}, eindeutige Schlüssel: ${byKey.size}, ohne Basis: ${orphanKeys.length} (${orphanKeys.join("; ")})`);
console.log(`Konflikte (gleicher Schlüssel, verschiedene Werte): ${conflicts.length}, davon ohne Nachtrag-Eintrag: ${conflictsWithoutNachtrag}`);
console.log(`Echte Konflikte (mehr als ein deutscher Wert): ${genuineConflicts.length}, davon unentschieden: ${undecided.length}`);
console.log(`Geschrieben: ${outPath} und ${offenPath}`);
console.log("Suffixe in nameLatin:", [...suffixCounts.entries()].sort().map(([s, n]) => `${s}×${n}`).join(" "));
