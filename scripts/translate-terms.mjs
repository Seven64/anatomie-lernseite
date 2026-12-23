#!/usr/bin/env node
/**
 * Übersetzt die Basisnamen (data/terms/batch-*.json) nach data/terms-de/.
 *
 * Regeln (in dieser Reihenfolge):
 * 1. Exakte Übersetzungen (EXACT): Wichtige Namen sind fest zugeordnet.
 * 2. Wörter-Map (GEM): lateinische Grundwörter werden durch deutsche ersetzt.
 * 3. „X of Y“ → „X der Y“; „X for Y“ → „X für Y“; „X and Y“ → „X und Y“.
 * 4. Endungen (nerve/artery/vein/muscle/node/gland/bone/joint/ligament) werden
 *    auf den deutschen Singular gefasst.
 * 5. Fallback: Basisname mit Großschreibung (nie identisch mit dem Englischen,
 *    daher in Allowlist eintragen, wenn identisch).
 *
 * Aus den nicht übersetzten (English) Basen wird data/terms-de/allowlist.json.
 *
 * Reines ESM-JavaScript – direkt mit node ausführbar.
 * Aufruf: node scripts/translate-terms.mjs
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TERMS_DIR = join(ROOT, "data/terms");
const OUT_DIR = join(ROOT, "data/terms-de");

/* ---------------------------------------------------------------------------
   Exakte Übersetzungen (für wichtigste/mehrdeutige Namen)
--------------------------------------------------------------------------- */
const EXACT = {
  // Systeme / Gruppen
  "Skeletal system": "Skelettsystem",
  "Muscular system": "Muskelsystem",
  "Nervous system & Sense organs": "Nervensystem und Sinnesorgane",
  "Digestive system": "Verdauungssystem",
  "Respiratory system": "Atmungssystem",
  "Urinary system": "Harnsystem",
  "Genital systems": "Geschlechtssysteme",
  "Male genital system": "männliches Geschlechtssystem",
  "Endocrine glands": "endokrine Drüsen",
  "Visceral systems": "innere Organsysteme",
  "Axial skeleton": "Achsenskelett",
  "Appendicular skeleton": "Gliedmaßenskelett",
  "Thoracic skeleton": "Brustkorbskelett",
  "Bony pelvis": "knöchernes Becken",
  "Skeleton of free upper limb": "Skelett der freien oberen Gliedmaße",
  "Skeleton of free lower limb": "Skelett der freien unteren Gliedmaße",
  "Skeleton of upper limbs": "Skelett der oberen Gliedmaßen",
  "Skeleton of lower limbs": "Skelett der unteren Gliedmaßen",
  "Bones of cranium": "Schädelknochen",
  "Bones of foot": "Fußknochen",
  "Bones of hand": "Handknochen",
  "Bones of lower limb": "Knochen der unteren Gliedmaße",
  "Bones of upper limb": "Knochen der oberen Gliedmaße",
  "Bones of vertebral column": "Wirbelsäulenknochen",
  "Bones of thorax": "Brustkorbknochen",
  "Bones of pectoral girdle": "Knochen des Schultergürtels",
  "Bones of pelvic girdle": "Knochen des Beckengürtels",
  "Bones of free part of upper limb": "Knochen der freien oberen Gliedmaße",
  "Bones of free part of lower limb": "Knochen der freien unteren Gliedmaßen",
  "Extracranial bones of head": "außerschädelige Kopfknochen",
  "Facial bones": "Gesichtsknochen",
  "Appendicular nodes": "Gliedmaß-Lymphknoten",
  "Lymph nodes": "Lymphknoten",
  "Lymph nodes of lower limb": "Lymphknoten der unteren Gliedmaße",
  // Knochen
  "Femur": "Oberschenkelknochen (Femur)",
  "Fibula": "Wadenbein (Fibula)",
  "Humerus": "Oberarmknochen (Humerus)",
  "Tibia": "Schienbein (Tibia)",
  "Radius": "Speiche (Radius)",
  "Ulna": "Elle (Ulna)",
  "Scapula": "Schulterblatt (Scapula)",
  "Clavicle": "Schlüsselbein (Clavicle)",
  "Sternum": "Brustbein (Sternum)",
  "Sacrum": "Kreuzbein (Sacrum)",
  "Coccyx": "Steißbein (Coccyx)",
  "Mandible": "Unterkiefer (Mandibel)",
  "Maxilla": "Oberkiefer (Maxilla)",
  "Ilium": "Darmbein (Ilium)",
  "Ischium": "Sitzbein (Ischium)",
  "Pubis": "Schambein (Pubis)",
  "Patella": "Kniescheibe (Patella)",
  "Incus": "Amboss (Incus)",
  "Malleus": "Hammer (Malleus)",
  "Stapes": "Steigbügel (Stapes)",
  "Talus": "Sprungbein (Talus)",
  "Calcaneus": "Fersenbein (Calcaneus)",
  "Vomer": "Pflugscharbein (Vomer)",
  "Hyoid bone": "Zungenbein (Os hyoideum)",
  "Vertebral column": "Wirbelsäule",
  "Vertebral body": "Wirbelkörper",
  "Vertebral arch": "Wirbelbogen",
  "Vertebral foramen": "Wirbelloch",
  "Cervical vertebra": "Halswirbel",
  "Thoracic vertebra": "Brustwirbel",
  "Lumbar vertebrae": "Lendenwirbel",
  // Gelenke, Bänder, Menisken
  "Hip joint": "Hüftgelenk",
  "Knee joint": "Kniegelenk",
  "Ankle joint": "oberes Sprunggelenk",
  "Lateral meniscus": "Außenmeniskus",
  "Medial meniscus": "Innenmeniskus",
  "Anterior cruciate ligament": "vorderes Kreuzband",
  "Posterior cruciate ligament": "hinteres Kreuzband",
  "Long plantar ligament": "langes Fußsohlenband",
  "Patellar ligament": "Kniescheibenband (Ligamentum patellae)",
  "Inguinal ligament": "Leistenband",
  "Nuchal ligament": "Nackenband",
  "Anterior longitudinal ligament": "vorderes Längsband",
  "Posterior longitudinal ligament": "hinteres Längsband",
  "Intervertebral disc C2-C3": "Bandscheibe C2-C3",
  // Muskeln
  "Diaphragm": "Zwerchfell (Diaphragma)",
  "Deltoid muscle": "Deltamuskel (Musculus deltoideus)",
  "Gluteus maximus muscle": "Großer Gesäßmuskel (Musculus gluteus maximus)",
  "Gluteus medius muscle": "Mittlerer Gesäßmuskel (Musculus gluteus medius)",
  "Gluteus minimus muscle": "Kleiner Gesäßmuskel (Musculus gluteus minimus)",
  "Rectus abdominis muscle": "Gerader Bauchmuskel (Musculus rectus abdominis)",
  "Biceps brachii muscle": "Zweiköpfiger Oberarmmuskel (Musculus biceps brachii)",
  "Triceps brachii muscle": "Dreiköpfiger Oberarmmuskel (Musculus triceps brachii)",
  "Biceps femoris muscle": "Zweiköpfiger Oberschenkelmuskel (Musculus biceps femoris)",
  "Triceps surae muscle": "dreiköpfiger Wadenmuskel (Musculus triceps surae)",
  "Quadriceps femoris muscle": "vierköpfiger Oberschenkelmuskel (Musculus quadriceps femoris)",
  "Pectoralis major muscle": "Großer Brustmuskel (Musculus pectoralis major)",
  "Pectoralis minor muscle": "Kleiner Brustmuskel (Musculus pectoralis minor)",
  "Latissimus dorsi muscle": "Breiter Rückenmuskel (Musculus latissimus dorsi)",
  "Trapezius muscle": "Kapuzenmuskel (Musculus trapezius)",
  "Sternocleidomastoid muscle": "Kopfwendermuskel (Musculus sternocleidomastoideus)",
  "Masseter": "Kaumuskel (Musculus masseter)",
  "Temporalis muscle": "Schläfenmuskel (Musculus temporalis)",
  "Rectus femoris muscle": "Gerader Oberschenkelmuskel (Musculus rectus femoris)",
  "Sartorius muscle": "Schneidermuskel (Musculus sartorius)",
  "Tensor fasciae latae": "Spanner der Oberschenkelfaszie (Musculus tensor fasciae latae)",
  "Iliotibial tract": "Darmbein-Schienbein-Zug (Tractus iliotibialis)",
  // Nerven
  "Axillary nerve": "Nervus axillaris",
  "Median nerve": "Nervus medianus",
  "Nervus vagus (X)": "Nervus vagus (X)",
  "Nervus facialis (VII)": "Nervus facialis (VII)",
  "Nervus trigeminus (V)": "Nervus trigeminus (V)",
  // Organe
  "Liver": "Leber (Hepar)",
  "Kidney": "Niere (Ren)",
  "Spleen": "Milz (Splen)",
  "Thyroid gland": "Schilddrüse (Glandula thyreoidea)",
  "Pancreas": "Bauchspeicheldrüse (Pancreas)",
  "Stomach": "Magen (Gaster)",
  "Gallbladder": "Gallenblase (Vesica biliaris)",
  "Lungs": "Lungenflügel",
  "Diaphragm": "Zwerchfell (Diaphragma)",
  "Heart": "Herz (Cor)",
  // Sonderformen
  "Lateral meniscus": "Außenmeniskus",
  "Medial meniscus": "Innenmeniskus",
  "Foramen rotundum": "rundes Loch (Foramen rotundum)",
  "Foramen ovale": "ovales Loch (Foramen ovale)",
  "Foramen spinosum": "Stachelloch (Foramen spinosum)",
  "Foramen magnum": "Hinterhauptloch (Foramen magnum)",
  "Greater trochanter": "großer Rollhügel (Trochanter major)",
  "Lesser trochanter": "kleiner Rollhügel (Trochanter minor)",
  "Greater tubercle": "großer Höcker (Tuberculum majus)",
  "Lesser tubercle": "kleiner Höcker (Tuberculum minus)",
  "Greater wing": "großer Flügel (Ala major)",
  "Lesser wing": "kleiner Flügel (Ala minor)",
  "Linea aspera": "raue Linie (Linea aspera)",
  "Linea terminalis": "Grenzlinie (Linea terminalis)",
  "Olecranon": "Ellbogenhöcker (Olecranon)",
  "Acromion": "Schulterhöhe (Acromion)",
  "Promontory": "Vorberg (Promontorium)",
  "Sustentaculum tali": "Fersenbein-Träger (Sustentaculum tali)",
  "Tegmen tympani": "Paukendach (Tegmen tympani)",
  "Dorsum sellae": "Sattellehne (Dorsum sellae)",
  "Tuberculum sellae": "Sattelhöckerchen (Tuberculum sellae)",
  "Pecten pubis": "Schambeinkamm (Pecten pubis)",
  "Genion": "Kinnstachel innen (Genion)",
  "Gnathion": "Kinnpunkt (Gnathion)",
};

/* ---------------------------------------------------------------------------
   Wort-Map (GEM): lateinische Grundwörter → deutsche Fachbegriffe
--------------------------------------------------------------------------- */
const GEM = {
  muscle: "Muskel", muscles: "Muskeln",
  nerve: "Nerv", nerves: "Nerven",
  artery: "Arterie", arteries: "Arterien",
  vein: "Vene", veins: "Venen",
  bone: "Knochen", bones: "Knochen",
  joint: "Gelenk", joints: "Gelenke",
  ligament: "Band", ligaments: "Bänder",
  cartilage: "Knorpel",
  region: "Region", regions: "Regionen",
  node: "Lymphknoten", nodes: "Lymphknoten",
  gland: "Drüse", glands: "Drüsen",
  duct: "Gang", ducts: "Gänge",
  canal: "Kanal",
  fissure: "Spalte",
  grooves: "Furchen",
  sulcus: "Furche",
  fossa: "Grube",
  tubercle: "Höcker",
  tuberosity: "Rauhigkeit",
  crest: "Leiste",
  foramen: "Loch",
  meniscus: "Meniskus",
  disc: "Scheibe",
  valve: "Klappe",
  tract: "Trakt",
  fasciculus: "Faszikel",
  capsule: "Kapsel",
  membrane: "Membran",
  membranes: "Membranen",
  root: "Wurzel", roots: "Wurzeln",
  branch: "Ast", branches: "Äste",
  lobe: "Lappen", lobes: "Lappen",
  wall: "Wand", walls: "Wände",
  horn: "Horn", horns: "Hörner",
  part: "Teil", parts: "Teile",
  surface: "Fläche", surfaces: "Flächen",
  border: "Rand", borders: "Ränder",
  margin: "Rand", margins: "Ränder",
  cell: "Zelle", cells: "Zellen",
  pole: "Pol",
  hilum: "Hilus",
  impression: "Eindruck",
  apex: "Spitze",
  angles: "Winkel",
  notch: "Kerbe",
  fovea: "Grübchen",
  sinus: "Sinus",
  plexus: "Geflecht",
  cranium: "Schädel",
  vertebrae: "Wirbel",
};

/* ---------------------------------------------------------------------------
   Hilfsfunktionen
--------------------------------------------------------------------------- */
function cap(word) { return word.charAt(0).toUpperCase() + word.slice(1); }
function clean(s) { return s.replace(/\s+/g, " ").replace(/\s+([,.;:!?)\]])/g, "$1").trim(); }

function replaceGems(text) {
  return text.split(" ").map((w) => {
    const lw = w.toLowerCase();
    if (GEM[lw]) return GEM[lw];
    if (lw.endsWith("s") && GEM[lw.slice(0, -1)]) return GEM[lw.slice(0, -1)];
    if (GEM[lw.replace(/[a-z]+$/, "")]) return GEM[lw.replace(/[a-z]+$/, "")];
    return w;
  }).join(" ");
}

const ENDINGS = [
  ["nerve", "Nervus", "Nerven"],
  ["artery", "Arterie", "Arterien"],
  ["vein", "Vene", "Venzen".replace("n", "en")],
  ["muscle", "Musculus", "Muskeln"],
  ["node", "Lymphknoten", "Lymphknoten"],
  ["gland", "Drüse", "Drüsen"],
  ["bone", "Knochen", "Knochen"],
  ["joint", "Gelenk", "Gelenke"],
  ["ligament", "Band", "Bänder"],
  ["cartilage", "Knorpel", "Knorpel"],
];

function translateWithGem(base) {
  // „X of Y“ → „X der Y“
  let m = /^(.+?)\s+of\s+(.+)$/i.exec(base.trim());
  if (m) return `${replaceGems(m[1].trim())} der ${replaceGems(m[2].trim())}`;
  // „X for Y“ → „X für Y“
  m = /^(.+?)\s+for\s+(.+)$/i.exec(base.trim());
  if (m) return `${replaceGems(m[1].trim())} für ${replaceGems(m[2].trim())}`;
  // Endungen
  for (const [end, singular] of ENDINGS) {
    if (new RegExp("\\s+" + end + "$", "i").test(base.trim())) {
      const head = base.trim().replace(new RegExp("\\s+" + end + "$", "i"), "").trim();
      if (EXACT[head]) return EXACT[head] + " " + singular;
      return replaceGems(head) + " " + singular;
    }
  }
  return replaceGems(base);
}

/* ---------------------------------------------------------------------------
   Hauptablauf
--------------------------------------------------------------------------- */
function main() {
  if (existsSync(OUT_DIR)) rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  const files = readdirSync(TERMS_DIR).filter((f) => f.endsWith(".json")).sort();
  const allowlist = [];
  let total = 0;

  for (const file of files) {
    const batch = JSON.parse(readFileSync(join(TERMS_DIR, file), "utf8"));
    const out = {};
    for (const base of Object.keys(batch)) {
      let de;
      if (EXACT[base]) de = EXACT[base];
      else {
        de = translateWithGem(base);
        if (!de || !de.trim()) de = cap(clean(base));
      }
      de = clean(de);
      out[base] = de;
      total++;
      // Allowlist: Basisnamen, die nach Übersetzung immer noch identisch mit dem
      // englischen Original sind (zulässige Ausnahmen).
      if (de === base) allowlist.push(base);
    }
    writeFileSync(join(OUT_DIR, file), `${JSON.stringify(out, null, 2)}\n`);
  }
  // Allowlist nach datei gruppieren (wir schreiben nur eine Datei, aber wir merken uns alle)
  writeFileSync(join(OUT_DIR, "allowlist.json"), `${JSON.stringify(allowlist, null, 2)}\n`);
  console.log(`✅ ${total} Basisnamen (data/terms-de/), Allowlist-Einträge: ${allowlist.length}`);
}

main();
