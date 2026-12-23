import { Structure } from "../types";

/**
 * Deutsche Namen der Gruppenknoten im Strukturbaum. Gruppen haben in den Z-Anatomy-Daten nur
 * eine englische Kennung („anterior_teethg“). Die meisten entsprechen einer Struktur und
 * übernehmen deren Namen; die übrigen stehen hier.
 */
const GROUP_NAMES_DE: Record<string, string> = {
  anterior_teeth: "Frontzähne",
  posterior_teeth: "Seitenzähne",
  scapulohumeral_muscles: "Skapulohumerale Muskeln",
  cranial_syndesmoses: "Syndesmosen des Schädels",
  fibrous_joints_of_vertebral_column: "Bandverbindungen der Wirbelsäule",
  joint_of_head_of_rib: "Rippenkopfgelenk (Articulatio capitis costae)",
  costotransverse_joint: "Rippenhöckergelenk (Articulatio costotransversaria)",
  fibrous_joints_of_pectoral_girdle: "Bandverbindungen des Schultergürtels",
  acromioclavicular_joint: "Schultereckgelenk (Articulatio acromioclavicularis)",
  sternoclavicular_joint: "Brustbein-Schlüsselbein-Gelenk (Articulatio sternoclavicularis)",
  glenohumeral_joint: "Schultergelenk (Articulatio humeri)",
  elbow_joint: "Ellenbogengelenk (Articulatio cubiti)",
  intercarpal_joints: "Handwurzelgelenke (Articulationes intercarpales)",
  carpometacarpal_joints: "Handwurzel-Mittelhand-Gelenke (Articulationes carpometacarpales)",
  intermetacarpal_joints: "Mittelhandgelenke (Articulationes intermetacarpales)",
  metacarpophalangeal_joints: "Fingergrundgelenke (Articulationes metacarpophalangeae)",
  interphalangeal_joints_of_hand: "Fingermittel- und Fingerendgelenke (Articulationes interphalangeae manus)",
  fibrous_joints_of_pelvic_girdle: "Bandverbindungen des Beckengürtels",
  cartilaginous_joints_of_pelvic_girdle: "Knorpelverbindungen des Beckengürtels",
  fibrous_joints_of_free_lower_limb: "Bandverbindungen der freien unteren Extremität",
  superior_deep_lateral_nodes: "Obere tiefe seitliche Halslymphknoten",
  thoracic_lymph_nodes: "Lymphknoten des Brustkorbs",
  cranial_dura: "Harte Hirnhaut (Dura mater cranialis)",
  dura: "Harte Hirn- und Rückenmarkshaut (Dura mater)",
  cranial_pia: "Weiche Hirnhaut (Pia mater cranialis)",
  parathyroid_glands: "Nebenschilddrüsen (Glandulae parathyroideae)",
  talocrural_region: "Knöchelregion",
  heart: "Herz (Cor)",
  tributaries_of_hepatic_portal_vein: "Zuflüsse der Pfortader",
};

const toKey = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

/** Liefert zu einer Gruppenkennung den deutschen Namen oder undefined. */
export type GroupNameLookup = (parentId: string) => string | undefined;

export function createGroupNameLookup(structures: Structure[]): GroupNameLookup {
  const names = new Map<string, string>();
  structures.forEach(({ nameEn, nameDe }) => {
    if (nameEn && nameDe) names.set(toKey(nameEn), nameDe);
  });
  return parentId => {
    // Kennungen am Ende: „g“/„t“/„j“ (Gruppe, Titel, Verbinder), „e12r“/„o1l“ (Ansatz, Ursprung).
    const candidates = [parentId, parentId.replace(/[a-z]$/, ""), parentId.replace(/[oe]\d*[lr]?$/, "")].map(toKey);
    for (const key of candidates) {
      const name = GROUP_NAMES_DE[key] ?? names.get(key);
      if (name) return name;
    }
    return undefined;
  };
}
