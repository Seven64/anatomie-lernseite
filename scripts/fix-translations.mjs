#!/usr/bin/env node
/**
 * Fixes known translation issues in data/terms-de/batch-*.json
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DIR = "data/terms-de";
const files = readdirSync(DIR).filter(f => f.endsWith(".json")).sort();

const fixes = [
  [/ofer Kopf des Musculus (\w+)/g, "des Kopfes des $1"],
  [/ofer Kopf des Musculus/g, "des Kopfes"],
  [/mittelfußen Knochens/g, "Mittelfußknochens"],
  [/mittelhanden Knochens/g, "Mittelhandknochens"],
  [/dritteen mittelhanden Knochens/g, "dritten Mittelhandknochens"],
  [/Basalteil des Musculus occipitalis bone/g, "Basilarteil des Hinterhauptbeins"],
  [/Basalteil des Musculus pons/g, "Basilarteil der Brücke (Pons)"],
  [/Lateralteil des Musculus occipitalis bone/g, "Lateralteil des Hinterhauptbeins"],
  [/Schuppigteil des Musculus occipitalis bone/g, "Schuppenanteil des Hinterhauptbeins"],
  [/Crest ofer Kopf des Musculus rib/g, "Kamm des Kopfes der Rippe"],
  [/Fovea for ligament ofer Kopf des Musculus femur/g, "Grübchen für das Band des Oberschenkelkopfes"],
  [/Intra-articular ligament ofer Kopf des Musculus rib/g, "Intraartikuläres Band des Rippenkopfes"],
  [/Radiate ligament ofer Kopf des Musculus rib/g, "Radiärer Band des Rippenkopfes"],
  [/Kopf des mittelhanden Knochens/g, "Kopf des Mittelhandknochens"],
  [/Kopf des mittelfußen Knochens/g, "Kopf des Mittelfußknochens"],
  [/Styloider Fortsatz des dritteen mittelhanden Knochens/g, "Styloider Fortsatz des dritten Mittelhandknochens"],
  [/Styloider Fortsatz des dritteen Mittelhandknochens/g, "Styloider Fortsatz des dritten Mittelhandknochens"],
  [/Körper des mittelhanden Knochens/g, "Körper des Mittelhandknochens"],
  [/Körper des mittelfußen Knochens/g, "Körper des Mittelfußknochens"],
  [/Basis des mittelfußen Knochens/g, "Basis des Mittelfußknochens"],
  [/Apex ofer Kopf des Musculus fibula/g, "Spitze des Köpfchens der Fibula"],
  [/Articular circumference ofer Kopf des Musculus radius/g, "Artikulärer Umfang des Radiusköpfchens"],
  [/Articular circumference ofer Kopf des Musculus ulna/g, "Artikulärer Umfang des Ulnaöpfchens"],
  [/Articular facet ofer Kopf des Musculus fibula/g, "Artikuläre Facette des Fibulaköpfchens"],
  [/Articular facet ofer Kopf des Musculus malleus/g, "Artikuläre Facette des Hammerköpfchens"],
  [/Articular facet ofer Kopf des Musculus radius/g, "Artikuläre Facette des Radiusköpfchens"],
  [/Articular facet ofer Kopf des Musculus stapes/g, "Artikuläre Facette des Steigbügelköpfchens"],
  [/Articular facets ofer Kopf des Musculus rib/g, "Artikuläre Facetten des Rippenkopfes"],
  [/kurzer Wadenbeinmuskel \(Musculus fibularis brevis\)/g, "Musculus fibularis brevis"],
  [/langer Wadenbeinmuskel \(Musculus fibularis longus\)/g, "Musculus fibularis longus"],
  [/Musculus fibularis tertius/g, "Musculus fibularis tertius (dritter Wadenbeinmuskel)"],
  [/Hinterhauptsmuskel \(Musculus occipitalis\)/g, "Musculus occipitalis (Hinterhauptsmuskel)"],
  [/Plantare Sehnenscheide des Musculus fibularis longus/g, "Plantare Sehnenscheide des Musculus fibularis longus"],
  // Fix English words in German translations
  [/\(Arteria canalis for vertebralis\)/g, "(Kanal für die Wirbelarterie)"],
  [/Facet for calcaneonavicularteil des Musculus bifurcate ligament/g, "Fazette für den calcaneonavikulären Teil des bifurkaten Bandes"],
  [/Fovea for ligament des Kopfes des femur/g, "Grübchen für das Band des Oberschenkelkopfes"],
  [/Arteria groove for meningea media/g, "Furche für die Arteria meningea media"],
  [/Musculus groove for popliteus/g, "Furche für den Musculus popliteus"],
  [/Nervus groove for spinalis/g, "Furche für den Nervus spinalis"],
  [/Musculus groove for subclavius/g, "Furche für den Musculus subclavius"],
  [/Nervus groove for ulnaris/g, "Furche für den Nervus ulnaris"],
  [/Arteria groove for vertebralis/g, "Furche für die Arteria vertebralis"],
  [/Internal surface of squamösteil des Musculus frontalis bone/g, "Innere Fläche des Schuppenanteils des Stirnbeins"],
  [/Sehnenscheide des Musculus extensor digitorum and extensor indicis/g, "Sehnenscheide des Musculus extensor digitorum und extensor indicis"],
  [/Branches of anteriorteil des Musculus lumbar plexus/g, "Äste des vorderen Teils des Lendenplexus"],
  [/Branches of posteriorteil des Musculus lumbar plexus/g, "Äste des hinteren Teils des Lendenplexus"],
  [/Arteria division of interna iliaca anterior/g, "Arteria iliaca interna, vordere Teilung"],
  [/Vena division of retromandibularis anterior/g, "Vena retromandibularis, vordere Teilung"],
  [/Arteria division of interna iliaca posterior/g, "Arteria iliaca interna, hintere Teilung"],
  [/Vena division of retromandibularis posterior/g, "Vena retromandibularis, hintere Teilung"],
  [/Venae union of brachiocephalicus/g, "Vereinigung der Venae brachiocephalicae"],
];

let fixedCount = 0;
for (const file of files) {
  const filepath = join(DIR, file);
  let content = readFileSync(filepath, "utf-8");
  const original = content;
  for (const [pattern, replacement] of fixes) {
    content = content.replace(pattern, replacement);
  }
  if (content !== original) {
    writeFileSync(filepath, content);
    console.log("Fixed:", file);
    fixedCount++;
  }
}
console.log(`Done! Fixed ${fixedCount} files.`);