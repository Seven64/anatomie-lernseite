import { readFileSync, writeFileSync } from 'node:fs';
const pfad = 'data/terms-de/allowlist.json';
const liste = JSON.parse(readFileSync(pfad, 'utf8'));
if (!liste.some((e) => e.term === 'Axis (C2)')) {
  liste.push({ term: 'Axis (C2)', grund: 'Im Deutschen ist der Fachbegriff identisch.' });
}
writeFileSync(pfad, JSON.stringify(liste, null, 2), 'utf8');
