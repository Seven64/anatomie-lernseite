import * as THREE from "three";

/**
 * Farben (linear, wie in den GLB-Dateien) für Materialien, die der Blender-Export als
 * selbstleuchtendes Weiß ohne Grundfarbe abgelegt hat. Die Werte stammen aus den
 * gleichnamigen, richtig exportierten Materialien derselben Modelle.
 */
const LOST_COLORS: Record<string, readonly [number, number, number]> = {
  "Artery": [0.78, 0.16, 0.16],
  "Vein": [0.19, 0.17, 0.78],
  "Mucosa of stomach": [0.64, 0.19, 0.25],
};
/** Vorlage für Meshes ganz ohne Material (einzelne Lymphknoten und Siebbeinzellen). */
const FALLBACK_MATERIAL = /^(Lymph|Bone)/;

/** Stellt beim Export verlorene Farben wieder her. Einmal je geladenem Modell aufrufen. */
export function restoreLostColors(root: THREE.Object3D): void {
  const unnamed: THREE.Mesh[] = [];
  let fallback: THREE.Material | null = null;

  root.traverse(child => {
    if (!(child instanceof THREE.Mesh)) return;
    const materials: THREE.Material[] = Array.isArray(child.material) ? child.material : [child.material];
    for (const material of materials) {
      if (!fallback && FALLBACK_MATERIAL.test(material.name)) fallback = material;
      if (!(material instanceof THREE.MeshStandardMaterial)) continue;
      // Kein Gewebe leuchtet selbst: Der Export hat Gefäße mit weißem Leuchten überstrahlt.
      material.emissive.setRGB(0, 0, 0);
      const color = LOST_COLORS[material.name];
      if (color) material.color.setRGB(...color);
    }
    if (!Array.isArray(child.material) && !child.material.name) unnamed.push(child);
  });

  if (fallback) for (const mesh of unnamed) mesh.material = fallback;
}
