import { readFileSync, writeFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('public/structures.json', 'utf8'));
const erlaubt = new Set(JSON.parse(readFileSync('data/terms-de/allowlist.json','utf8')).map(e => e.term ?? e));
/* Gleiches Muster wie in src/utils/text.ts (Kennung .j/.l/.e12r usw. entfernen, trimmen). */
const SUFFIX_PATTERN = /^(.*\S)\s*\.([a-z]*?)(\d*)([lr]?)\s*$/;
const basis = (s = '') => {
  const match = SUFFIX_PATTERN.exec(s ?? '');
  return (match ? match[1] : (s ?? '')).trim();
};

const fehlend = new Set();
let strukturen = 0;
for (const s of manifest.structures) {
  const original = basis(s.nameLatin);
  const de = basis(s.nameDe);
  if (erlaubt.has(original)) continue;
  if (!de || de.toLowerCase() === original.toLowerCase()) {
    fehlend.add(original);
    strukturen++;
  }
}

writeFileSync('data/fehlend-geprueft.json',
  JSON.stringify([...fehlend].sort(), null, 2), 'utf8');
console.log(`${fehlend.size} Basisnamen, ${strukturen} Strukturen ohne Übersetzung`);

