import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Structure } from "../src/types";
import { createGroupNameLookup } from "../src/ui/groupNames";
import { countChildrenByParent, groupArea, groupBySystem } from "../src/ui/treeModel";

const { structures } = JSON.parse(readFileSync("public/structures.json", "utf8")) as { structures: Structure[] };

describe("Deutsche Gruppennamen im Strukturbaum", () => {
  const lookup = createGroupNameLookup(structures);

  it("übersetzt Kennungen aus der Liste und über gleichnamige Strukturen", () => {
    expect(lookup("anterior_teethg")).toBe("Frontzähne");
    expect(lookup("facial_bonesg")).toBe("Gesichtsknochen");
    expect(lookup("gibt_es_nichtg")).toBeUndefined();
  });

  it("lässt keine angezeigte Gruppe auf Englisch", () => {
    const known = new Set(structures.map(structure => structure.id));
    const missing = new Set<string>();
    groupBySystem(structures).forEach((items, system) => {
      groupArea(system, items, countChildrenByParent(items)).subgroups.forEach(({ parentId }) => {
        if (!known.has(parentId) && !lookup(parentId)) missing.add(parentId);
      });
    });
    expect([...missing]).toEqual([]);
  });
});
