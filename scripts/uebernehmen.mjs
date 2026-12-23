import { readFileSync, writeFileSync } from 'node:fs';
const lesen = (p) => JSON.parse(readFileSync(p, 'utf8'));
const pfad = 'data/terms-de/allowlist.json';
const alle = new Map();
for (const e of [...lesen(pfad), ...lesen('data/terms-de/allowlist-neu.json')]) {
  if (e.term) alle.set(e.term, e);
}
writeFileSync(pfad, JSON.stringify([...alle.values()], null, 2), 'utf8');
console.log('Allowlist:', alle.size);
