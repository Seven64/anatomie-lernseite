import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STRUCTURES_VERSION } from "../src/utils/DataManager";
import { structureBaseName } from "../src/utils/text";
import { Structure } from "../src/types";

interface Manifest {
  version: string;
  structures: Structure[];
}

const manifest = JSON.parse(readFileSync(new URL("../public/structures.json", import.meta.url), "utf-8")) as Manifest;

/* Basisname über das kanonische structureBaseName aus src/utils/text.ts
   (entfernt die Z-Anatomy-Kennung am Ende, z. B. .j, .l, .e12r, und trimmt). */

/** Allowlist: Basen, deren deutsche Übersetzung nicht automatisiert erzeugt werden konnte
 *  (etablierte lateinische Fachbegriffe, die im Deutschen unverändert übernommen werden). */
const allowlistPath = new URL("../data/terms-de/allowlist.json", import.meta.url);
const allowlistRaw: Array<{term: string, grund: string}> = existsSync(allowlistPath) ? JSON.parse(readFileSync(allowlistPath, "utf-8")) : [];
const allowSet = new Set(allowlistRaw.map(entry => entry.term));

/* ---------------------------------------------------------------------------
   Test-Suite: German structure names (nameDe)
--------------------------------------------------------------------------- */

describe("German structure names (nameDe)", () => {
  it("passt zur STRUCTURES_VERSION im DataManager", () => {
    expect(manifest.version).toBe(STRUCTURES_VERSION);
  });

  it("deckt alle Strukturen ab (kein leeres nameDe)", () => {
    const violations: string[] = [];
    for (const structure of manifest.structures) {
      if (!structure.nameDe || (structure.nameDe as string).trim().length === 0) {
        const base = structureBaseName(structure.nameLatin);
        violations.push(base);
      }
    }
    const uniqueViolations = new Set(violations).size;
    expect(violations, `${uniqueViolations} eindeutige Basisnamen ohne deutsche Übersetzung`).toHaveLength(0);
  });

  it("enthält keine Kennungsreste wie .j, .l, .r, .i, .ol, .or, .er, .g, .o5r, .el", () => {
    const violations: string[] = [];
    for (const structure of manifest.structures) {
      if (structure.nameDe && (structure.nameDe as string).match(/\.[a-z]+$/i)) {
        const base = structureBaseName(structure.nameLatin);
        violations.push(base);
      }
    }
    const uniqueViolations = new Set(violations).size;
    expect(violations, `${uniqueViolations} eindeutige Basisnamen enthalten Kennungsreste`).toHaveLength(0);
  });

  it("ist kein Eintrag identisch mit dem englischen Original (außer Allowlist)", () => {
    const violations: string[] = [];
    for (const structure of manifest.structures) {
      const base = structureBaseName(structure.nameLatin);
      if (allowSet.has(base)) continue;
      if (structure.nameDe === base) {
        violations.push(base);
      }
    }
    const uniqueViolations = new Set(violations).size;
    expect(violations, `${uniqueViolations} eindeutige Basisnamen sind identisch mit Englisch`).toHaveLength(0);
  });

  it("mischt kein Englisch in deutsche Namen (z. B. „Head der humerus“)", () => {
    const english =
      /\b(?:of|the|and|for|to|with|bones?|muscles?|nerves?|arter(?:y|ies)|veins?|surfaces?|borders?|head|neck|body|limb|parts?|branch(?:es)?|nodes?|left|right|upper|lower|middle|deep|grooves?|process|joints?|ligaments?|cartilages?|lung|liver|kidney|spleen|heart|foot|finger of|rib|tooth|sheaths?|articular|cervical|lumbar|thoracic|sacral|iliac|femoral|temporal|parietal|occipital|frontal|superficial|transverse|oblique|external|internal|common)\b/;
    const latinHead = /^(?:Anterior|Posterior|Superior|Inferior|Medial|Lateral|Middle|Deep|Superficial|Head|Body|Neck|Base|Left|Right) /;
    const violations = new Set(
      manifest.structures.map(s => s.nameDe ?? "").filter(name => english.test(name) || latinHead.test(name)),
    );
    expect([...violations]).toEqual([]);
  });

  it("enthält keine doppelten oder überzähligen Leerzeichen", () => {
    const violations = manifest.structures.filter(s => s.nameDe !== s.nameDe?.trim().replace(/\s+/g, " "));
    expect(violations.map(s => s.nameDe)).toEqual([]);
  });

  it("hat nameEn aus dem englischen Basisnamen (ohne Kennung)", () => {
    const violations: string[] = [];
    for (const structure of manifest.structures) {
      if (structure.nameEn !== structureBaseName(structure.nameLatin)) {
        const base = structureBaseName(structure.nameLatin);
        violations.push(base);
      }
    }
    const uniqueViolations = new Set(violations).size;
    expect(violations, `${uniqueViolations} eindeutige Basisnamen haben falsches nameEn`).toHaveLength(0);
  });

  it("deckt die unique Basisnamen aus data/terms-de ab", () => {
    // Jeder Basisname muss eine deutsche Übersetzung haben (Allowlist zählt als Übersetzung).
    // Übereinstimmend mit count-missing.mjs: zählt, wenn nameDe fehlt, leer ist oder identisch mit nameEn ist.
    const violations: string[] = [];
    for (const structure of manifest.structures) {
      const base = structureBaseName(structure.nameLatin);
      const nameDe = structure.nameDe as string | undefined;
      // nameDe fehlt, ist leer, oder identisch mit nameEn (englischer Fallback)
      const hasNoGermanTranslation = 
        !nameDe || nameDe.trim() === "" || nameDe === structure.nameEn;
      // Allowlist-Einträge (Atlas, Axis, Neurocranium) gelten als übersetzt
      if (hasNoGermanTranslation && !allowSet.has(base)) {
        violations.push(base);
      }
    }
    const uniqueViolations = new Set(violations).size;
    expect(violations, `${uniqueViolations} eindeutige Basisnamen fehlen die deutsche Übersetzung`).toHaveLength(0);
  });
});