// Regeln für die Zuordnung der Strukturen zu Körperregionen (nach dem englischen Basisnamen).
// Gliederung wie in der Terminologia Anatomica: Schulter- und Beckengürtelmuskeln zählen zu den
// Gliedmaßen, der Schultergürtel zum Arm, Kreuz- und Steißbein zum Becken, das Zungenbein zum Hals.

export const REGIONS = ["head", "neck", "thorax", "abdomen", "pelvis", "back", "upper_limb", "lower_limb", "multiple"];

/** Übergeordnete Gruppen und Strukturen, die durch mehrere Regionen ziehen. */
const MULTIPLE = new RegExp([
  "^(skeletal|muscular|nervous|visceral|digestive|lymphatic|cardiovascular|respiratory) system",
  "^visceral systems$", "^(axial|appendicular) skeleton$", "^(muscles|fasciae|synovial bursae|tendon sheaths|joints|sutures|bursae)$",
  "^(fibrous|cartilaginous|bony|synovial) joints?$", "^(syndesmos[ei]s|schindylesis|synchondros[ei]s|synostosis|symphysis|gomphosis|synovial joint)$",
  "^systemic (arteries|veins)$", "^(central|peripheral) nervous system$", "^autonomic division", "^(spinal nerves|ganglia|roots of nerves)$",
  "^vagus nerve", "^sympathetic trunk", "^(lymph nodes|lymphoid organs|primary lymphoid organs|secondary lymphoid organs)$",
  "^endocrine glands$", "^digestive canal$", "^regions of human body$", "^(aorta|arteries|veins)$", "^skin$",
].join("|"), "i");

/** Reihenfolge ist wichtig: Die erste passende Regel gewinnt. */
const RULES = [
  ["abdomen", /^neck of (gallbladder|pancreas)$/i],
  // Gliedmaßen: eindeutige Hand-/Fußbegriffe zuerst
  ["lower_limb", /\b(foot|toes?|hallu\w*|plantar\w*|plantae|pedis|tars(al|us|i)\w*|metatars\w*|calcane\w*|tal(us|ar)\b|talo\w*|navicular\w*|cuboid\w*|cuneiform (bone|part)|cuneo\w*|ankle|malleol\w*|sustentaculum|bifurcate)/i],
  ["upper_limb", /\b(hands?|palmar\w*|carp(al|us|i)\w*|metacarp\w*|pollicis|thumb|scaphoid bone|lunate bone|hamate|capitate|triquetr\w*|pisi\w*|trapezium|trapezoid (bone|line|ligament)|wrist|thenar|hypothenar|midcarpal)/i],
  ["lower_limb", /\b(femor(al|is)\w*|femur|thigh|knee|genicular\w*|patell\w*|tibi(a|al|alis|o\w*)\b|fibul\w*|crural|crus\b|leg\b|sural\w*|saphenous\w*|poplite\w*|gastrocnemi\w*|soleus|gemell\w*|glute(al|us)\w*|obturator (internus|externus)( muscle)?$|piriformis( muscle)?$|quadratus femoris|sartorius|gracilis|semi(tendinosus|membranosus)|vastus|adductor (longus|brevis|magnus|minimus)|pectineus|tensor fasciae latae|iliotibial|iliopsoas muscle|lower limbs?|trochanter\w*|inguinal nodes?|lacunar node|sciatic nerve|hip joint|cruciate ligament of knee|menisc\w*)/i],
  ["upper_limb", /\b(humer(us|al|o\w*)\b|forearm|antebrachi\w*|brachi(al|alis|i|oradialis|al\w*)\b|arm\b|elbow|cubital\w*|radi(us|al|alis)\b|radio-?\w+|uln(a|ar|aris|o\w*)\b|olecran\w*|scapul\w*|subscapul\w*|suprascapul\w*|clavic(le|ul\w*)\b|acromi\w*|coraco\w*|glenoid|glenohumeral|shoulder|axill\w*|deltoid\w*|delto\w*|rotator cuff|supraspin(atus|ous)\w*|infraspinatus\w*|teres (major|minor)|biceps brachii|triceps brachii|anconeus|pronator|supinator|cephalic vein|basilic vein|upper limbs?|pectoral girdle|supratrochlear nodes|conoid|median nerve|musculocutaneous nerve|thoracodorsal|brachial plexus)/i],
  // Kopf
  ["head", /\b(brain|cerebr\w*|cerebell\w*|crani(um|al)\w*|skull|neurocranium|viscerocranium|facial|face\b|eyeball|iris|pupil\w*|cornea\w*|sclera\w*|eye\b|optic|orbit\w*|lacrimal|ear\b|auricular region|nasal|nose|paranasal|oral|mouth|tongue|lingual|teeth|tooth|dental|gingiva\w*|palat(e|ine)\b|uvula|parotid|sublingual|submandibular|salivary|mandib\w*|maxill\w*|temporal|temporo\w*|occipital|parietal bone|frontal bone|sphenoid\w*|ethmoid\w*|glabella|hypophys\w*|pineal|adenohypophysis|neurohypophysis|infundibular stalk|ventricle of|lateral ventricle|diencephal\w*|mesencephal\w*|pontine|pons|medulla oblongata|cuneate tubercle|gracile tubercle|olive|olivary|trigemin\w*|ophthalmic|abducens|trochlear nerve|oculomotor|mental nerve|mylohyoid|masseter|pterygoid\w*|zygomatic\w*|buccinator|mentalis|orbicularis|procerus|nas(i|alis|olabialis)\b|anguli oris|labii|risorius|epicran\w*|galea|digastric|auditory|malleus|incus|stapes|tympan\w*|cavernous sinus|basilar (venous )?plexus|nasopharynx|fauces|lymph nodes of head|suprahyoid muscles)/i],
  // Hals
  ["neck", /\b(neck|cervical (nerves|plexus)|laryn\w*|thyroid\w*|parathyroid\w*|cricoid\w*|crico\w*|arytenoid\w*|corniculate|epiglott\w*|vocal|hyoid\w*|thyrohyoid|sternohyoid|omohyoid|sternothyroid|infrahyoid|suprahyoid region|pharyn\w*|oropharynx|laryngopharynx|jugular vein|carotid|scalen\w*|platysma|sternocleidomastoid|longus (colli|capitis)|thyrocervical|costocervical|transverse cervical|cervical nodes|cervical fascia|stylopharyngeus|palatopharyngeus|oblong fovea|triangular fovea|pyramidal lobe|phrenic nerve|retropharyngeal)/i],
  // Becken
  ["pelvis", /\b(pelvi[cs]\w*|sacr(um|al)\b|sacro\w*|promontory|coccy\w*|hip bone|ili(um|ac)\b.*(bone|spine|crest|fossa|line|tuber\w*|surface)|ilium|ischi\w*|pub(is|ic)\b|pubo\w*|acetabul\w*|sciatic (foramen|notch)|obturator\w*|perine\w*|bladder|prostat\w*|urethr\w*|penis|scrot\w*|test(is|icle)|epididym\w*|seminal|ejaculatory|genital\w*|ductus deferens|rectum|anorectal|anal|anus|vesical|pudendal|iliac (arter|vein|nodes)\w*|paravesical|pararectal|lunate surface|linea terminalis|inguinal ligament|pecten|obturator nodes|sacral nodes|levator ani|cauda equina|bulbospongiosus|ischiocavernosus|cremaster)/i],
  // Brust
  ["thorax", /\b(thora(x|cic (aorta|cavity|skeleton|joints|lymph node|part|duct|aperture))|heart|cardiac (?!impression of liver|notch$)|atri(um|al|oventricular)|interatrial|interventricular|ventricle|coronary|pulmonary|aortic (valve|arch|leaflet)|ascending aorta|root of aorta|leaflet|papillary muscle|circumflex artery of heart|lungs?|lung\b|bronch\w*|trache\w*|pleura\w*|mediastin\w*|oesophagus|juxta-oesophageal|thymus|ribs?|costal (cartilage|arch|groove|notch)\w*|intercostal\w*|stern(um|al|o\w*)\b|xiphoid|manubri\w*|breast|mammary|pectoral(is)?\b|azygos|hemi-azygos|brachiocephalic|superior vena cava|subclavian|internal thoracic|pericard\w*|parasternal|diaphragm$|diaphragmatic nodes|phrenic (vein|arteries)|subcostal|serratus anterior|costo\w*|lateral thoracic|long thoracic|interpectoral|infraclavicular nodes)/i],
  // Bauch
  ["abdomen", /\b(abdom\w*|liver|hepat\w*|gallbladder|bile|biliary|cystic|stomach|gastr(ic|o\w*)\b|pylor\w*|cardia\b|cardiac notch|duoden\w*|jejun\w*|ile(um|al|ocolic)\b|colon|colic|coli\b|caec\w*|retrocaecal|precaecal|append(ix|icular (artery|nodes))|sigmoid|intestin\w*|mesenter\w*|mesocolon|omental|omentum|periton\w*|pancrea\w*|splen(ic|o\w*)\b|spleen|kidneys?|ren(al|is)\b|intrarenal|ureter|suprarenal|coeliac|caval|lumbar (arter|vein|nerve|plexus|nodes|part)\w*|ascending lumbar|lumbosacral plexus|aortic (nodes|bifurcation)|pre-aortic|retro-aortic|subaortic|testicular|epigastric|umbilic\w*|rectus abdominis|oblique muscle|transversus abdominis|quadratus lumborum|psoas|hypochond\w*|portal|porta hepatis|quadrate lobe|caudate lobe|papillary process|ligamentum (teres|venosum)|right lobe|left lobe|angular incisure|iliohypogastric|ilio-inguinal|genitofemoral|musculophrenic|inferior phrenic|inferior vena cava|linea alba|kidney)/i],
  // Rücken
  ["back", /\b(vertebra\w*|vertebral|atlas|axis \(c2\)|dens\b|atlanto\w*|spin(al cord|al dura|ous process|al reticular|otectal|othalamic|ocerebellar)|\w*spinal tract|funiculus|fasciculus|central canal|nucleus proprius|intermedio\w* nucleus|intermediate substance|posterolateral tract|zygapophys\w*|uncovertebral|uncinate process|transverse process|articular (facet|process) of|lateral mass|foramen transversarium|spinalis|longissimus|iliocostalis|multifid\w*|rotatores|semispinalis|splenius|interspin\w*|intertransvers\w*|erector spinae|transversospinales|trapezius|latissimus dorsi|rhomboid\w*|levator scapulae|serratus posterior|thoracolumbar|ligament(a|um) flav\w*|nuchal|supraspinous ligament|interspinous|longitudinal ligament|root of spinal nerve|spinal ganglion|posterior horn|anterior horn|intermediate zone of spinal|vertebral column|suboccipital|obliquus capitis|rectus capitis posterior)/i],
];

/** @returns {string | undefined} */
export function regionByName(name) {
  if (MULTIPLE.test(name.replace(/[()]/g, "").trim())) return "multiple";
  return RULES.find(([, pattern]) => pattern.test(name))?.[0];
}
