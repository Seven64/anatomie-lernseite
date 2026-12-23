import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REGION_LABELS, REGION_ORDER } from "../src/ui/constants";
import type { Structure } from "../src/types";

const { structures } = JSON.parse(readFileSync("public/structures.json", "utf8")) as { structures: Structure[] };
const regionsOf = (name: string) => [...new Set(structures.filter(s => s.nameEn === name).map(s => s.region))];

describe("Körperregionen in structures.json", () => {
  it("ordnet jede Struktur einer bekannten Region zu", () => {
    const invalid = structures.filter(s => !s.region || s.region === "unknown" || !REGION_LABELS[s.region] || !REGION_ORDER.includes(s.region));
    expect(invalid.map(s => s.id)).toEqual([]);
  });

  it("nutzt „Mehrere Regionen“ nur für übergeordnete oder durchziehende Strukturen", () => {
    expect(structures.filter(s => s.region === "multiple").length).toBeLessThan(80);
  });

  it.each([
    ["Femur", "lower_limb"], ["Humerus", "upper_limb"], ["Clavicle", "upper_limb"], ["Hip bone", "pelvis"],
    ["Sacrum", "pelvis"], ["Vertebra L3", "back"], ["Hyoid bone", "neck"], ["Mandible", "head"],
    ["Lateral plantar nerve", "lower_limb"], ["Median nerve", "upper_limb"], ["Neck of gallbladder", "abdomen"],
    ["Left ventricle", "thorax"], ["Vagus nerve (X)", "multiple"],
  ])("%s → %s", (name, region) => {
    expect(regionsOf(name)).toEqual([region]);
  });
});
