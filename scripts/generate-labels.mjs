#!/usr/bin/env node
/**
 * generate-labels.mjs — PROTOTYPE ONLY.
 *
 * Creates a synthetic sidecar <name>.json next to every image in src/films/
 * so the app has data to run before the dentist labels anything for real.
 *
 *   node scripts/generate-labels.mjs            # fills only missing labels
 *   node scripts/generate-labels.mjs --force    # overwrites existing too
 *
 * Every output is normalised (0..1 ROIs), marked roi_placeholder + _synthetic.
 * Values are VARIED across images (seeded by filename) so the question pool is
 * diverse, not 50 identical questions. NONE of this is clinically real.
 */

import { readdirSync, existsSync, writeFileSync, readFileSync } from 'fs';
import { join, extname, basename, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FILMS_DIR = join(__dirname, '..', 'src', 'films');
const FORCE = process.argv.includes('--force');
const IMG_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);

// tiny deterministic PRNG so each filename yields stable but varied data
function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const pickSome = (rng, arr, n) => [...arr].sort(() => rng() - 0.5).slice(0, n);

// value pools (must match enums.js values)
const WINTER = ['mesioangular', 'vertical', 'horizontal', 'distoangular', 'buccolingual'];
const PG_RAMUS = ['I', 'II', 'III'];
const PG_DEPTH = ['A', 'B', 'C'];
const PARANT = ['I', 'II', 'III', 'IV'];
const ERUPTION = ['erupted', 'partially_erupted', 'soft_tissue_impaction', 'partial_bony_impaction', 'full_bony_impaction'];
const IAN_SIGNS = ['darkening_of_root', 'deflection_of_root', 'narrowing_of_root', 'dark_bifid_apex', 'interruption_of_canal', 'diversion_of_canal', 'narrowing_of_canal'];
const QUALITY = ['adequate', 'ghost_artifact', 'positioning_error', 'overlap_obscuring', 'patient_movement', 'underexposed', 'overexposed'];

// malignancy feature pools by tendency (must match enums.js + validate.js rules:
// suspicion 'high' REQUIRES at least one malignant-tendency feature)
const BENIGN_FEATURES = ['well_defined_corticated', 'smooth_round_shape', 'displaces_teeth', 'displaces_canal', 'bone_expansion_remodel'];
const MALIGNANT_FEATURES = ['ill_defined_border', 'moth_eaten', 'permeative', 'irregular_shape', 'random_root_resorption', 'cortical_destruction', 'canal_destruction', 'periosteal_reaction'];

// fixed anatomy set with plausible normalised positions (same layout each film;
// the dentist will move them — they're placeholders by definition)
const ANATOMY = [
  { id: 's1', label: 'maxillary_sinus', region: 'maxilla_left', density: 'radiolucent', roi: ['bbox', [0.593, 0.232, 0.155, 0.201]], confused: ['nasal_cavity'] },
  { id: 's2', label: 'maxillary_sinus', region: 'maxilla_right', density: 'radiolucent', roi: ['bbox', [0.254, 0.232, 0.155, 0.201]], confused: ['nasal_cavity'] },
  { id: 's3', label: 'nasal_cavity', region: 'maxilla_midline', density: 'radiolucent', roi: ['bbox', [0.442, 0.193, 0.119, 0.178]], confused: ['maxillary_sinus'] },
  { id: 's4', label: 'nasal_septum', region: 'maxilla_midline', density: 'radiopaque', roi: ['bbox', [0.493, 0.178, 0.016, 0.193]], confused: [] },
  { id: 's5', label: 'hard_palate', region: 'maxilla_midline', density: 'radiopaque', roi: ['bbox', [0.335, 0.402, 0.331, 0.031]], confused: [] },
  { id: 's6', label: 'ian_canal', region: 'mandible_left', density: 'radiolucent', roi: ['poly', [[0.614, 0.635], [0.777, 0.681], [0.839, 0.774], [0.818, 0.797], [0.757, 0.712], [0.614, 0.666]]], confused: ['submandibular_fossa'] },
  { id: 's7', label: 'ian_canal', region: 'mandible_right', density: 'radiolucent', roi: ['poly', [[0.389, 0.635], [0.225, 0.681], [0.164, 0.774], [0.184, 0.797], [0.246, 0.712], [0.389, 0.666]]], confused: ['submandibular_fossa'] },
  { id: 's8', label: 'mental_foramen', region: 'mandible_left', density: 'radiolucent', roi: ['bbox', [0.606, 0.728, 0.029, 0.046]], confused: ['pulp'] },
  { id: 's9', label: 'mental_foramen', region: 'mandible_right', density: 'radiolucent', roi: ['bbox', [0.368, 0.728, 0.029, 0.046]], confused: ['pulp'] },
  { id: 's10', label: 'condyle', region: 'tmj_left', density: 'radiopaque', roi: ['bbox', [0.880, 0.178, 0.061, 0.116]], confused: ['coronoid_process'] },
  { id: 's11', label: 'condyle', region: 'tmj_right', density: 'radiopaque', roi: ['bbox', [0.061, 0.178, 0.061, 0.116]], confused: ['coronoid_process'] },
  { id: 's12', label: 'coronoid_process', region: 'maxilla_left', density: 'radiopaque', roi: ['bbox', [0.818, 0.279, 0.053, 0.116]], confused: ['condyle'] },
  { id: 's13', label: 'ramus', region: 'mandible_left', density: 'radiopaque', roi: ['bbox', [0.831, 0.310, 0.094, 0.402]], confused: [] },
  { id: 's14', label: 'mandibular_angle', region: 'mandible_left', density: 'radiopaque', roi: ['bbox', [0.843, 0.758, 0.074, 0.124]], confused: [] },
  { id: 's15', label: 'inferior_border', region: 'mandible_midline', density: 'radiopaque', roi: ['bbox', [0.368, 0.913, 0.266, 0.035]], confused: [] },
  { id: 's16', label: 'hyoid', region: 'skull_base', density: 'radiopaque', roi: ['bbox', [0.458, 0.890, 0.090, 0.039]], confused: ['inferior_border'] },
  { id: 's17', label: 'cervical_spine', region: 'skull_base', density: 'radiopaque', roi: ['bbox', [0.483, 0.813, 0.037, 0.186]], confused: [] },
];

function normRoi([kind, data], placeholder = true) {
  return kind === 'bbox'
    ? { type: 'bbox', norm: data, roi_placeholder: placeholder }
    : { type: 'polygon', norm: data, roi_placeholder: placeholder };
}

function buildLabel(name) {
  const rng = seeded(name);

  // 12–17 anatomy structures, varied subset per image
  const structCount = 12 + Math.floor(rng() * (ANATOMY.length - 12 + 1));
  const structures = ANATOMY.slice(0, structCount).map((a) => ({
    id: a.id,
    label: a.label,
    category: a.label === 'cervical_spine' || a.label === 'hyoid' ? 'artifact' : 'anatomy',
    region: a.region,
    radiographic_density: a.density,
    roi: normRoi(a.roi),
    commonly_confused_with: a.confused,
  }));

  // 1–2 wisdom teeth with internally-consistent decision logic, varied across
  // every diagnostic dimension so each module has diverse, testable items.
  const teeth = [];
  const makeTooth = (id, fdi, xNorm) => {
    const winter = pick(rng, WINTER);
    const ramus = pick(rng, PG_RAMUS);
    const depth = pick(rng, PG_DEPTH);
    // pederson score roughly from difficulty inputs
    const wScore = winter === 'distoangular' ? 3 : winter === 'horizontal' ? 2 : winter === 'mesioangular' ? 1 : 1;
    const rScore = { I: 1, II: 2, III: 3 }[ramus];
    const dScore = { A: 1, B: 2, C: 3 }[depth];
    const ped = wScore + rScore + dScore; // 3..9
    const band = ped <= 4 ? 'easy' : ped <= 6 ? 'moderate' : 'difficult';
    const parant = ped <= 3 ? 'I' : ped <= 5 ? 'II' : ped <= 7 ? 'III' : 'IV';

    // IAN relationship: not_close / close / (rarely) superimposed
    const ianRoll = rng();
    const ian_proximity = ianRoll > 0.85 ? 'superimposed' : ianRoll > 0.45 ? 'close' : 'not_close';
    const ian_signs = ian_proximity === 'not_close'
      ? ['none']
      : pickSome(rng, IAN_SIGNS, 1 + Math.floor(rng() * 2));

    // ---- lesion scenario: spans the benign↔malignant spectrum -------------
    let associated_pathology, malignancy_suspicion, malignancy_features;
    const lesion = rng();
    if (lesion < 0.45) {
      // no/incidental finding
      associated_pathology = [pick(rng, ['none', 'normal_follicle'])];
      malignancy_suspicion = 'none';
      malignancy_features = ['none'];
    } else if (lesion < 0.75) {
      // benign cystic lesion
      associated_pathology = [pick(rng, ['pericoronal_radiolucency', 'dentigerous_cyst'])];
      malignancy_suspicion = rng() > 0.6 ? 'low' : 'none';
      malignancy_features = pickSome(rng, BENIGN_FEATURES, 2 + Math.floor(rng() * 2));
    } else if (lesion < 0.9) {
      // aggressive-but-benign / borderline (OKC, ameloblastoma)
      associated_pathology = [pick(rng, ['okc', 'ameloblastoma'])];
      malignancy_suspicion = 'low';
      malignancy_features = [pick(rng, BENIGN_FEATURES), pick(rng, MALIGNANT_FEATURES)];
    } else {
      // frankly suspicious — must carry a malignant feature (validate.js rule)
      associated_pathology = [pick(rng, ['ameloblastoma', 'pericoronal_radiolucency'])];
      malignancy_suspicion = 'high';
      malignancy_features = pickSome(rng, MALIGNANT_FEATURES, 2 + Math.floor(rng() * 2));
    }

    // ---- removal indication + decision (kept consistent for validate.js) --
    const indications = [];
    const realPathology = associated_pathology.some((p) => !['none', 'normal_follicle'].includes(p));
    if (realPathology) indications.push('pathology');
    if (rng() > 0.6) { indications.push('recurrent_pericoronitis'); associated_pathology.push('pericoronitis'); }
    if (rng() > 0.75) { indications.push('untreatable_caries'); associated_pathology.push('caries_8'); }
    const hasIndication = indications.length > 0;
    const removal_indication = hasIndication ? indications : ['none'];
    const removal_recommended = hasIndication; // indication present <=> remove

    return {
      id, fdi,
      roi: normRoi(['bbox', [xNorm, 0.557, 0.070, 0.178]]),
      eruption_status: pick(rng, ERUPTION),
      winter_angulation: winter,
      pell_gregory_ramus: ramus,
      pell_gregory_depth: depth,
      parant_class: parant,
      pederson_score: ped,
      pederson_band: band,
      ian_signs,
      ian_proximity,
      associated_pathology,
      malignancy_suspicion,
      malignancy_features,
      removal_indication,
      removal_recommended,
      removal_rationale: removal_recommended
        ? `Removal indicated: ${removal_indication.join(', ')}.`
        : 'Asymptomatic, disease-free — monitor rather than prophylactic removal.',
    };
  };
  teeth.push(makeTooth('t38', '38', 0.769));
  if (rng() > 0.4) teeth.push(makeTooth('t48', '48', 0.161));

  return {
    _synthetic: true,
    image_id: name,
    native: { w: 2444, h: 1292 },
    image_meta: {
      patient_age: 17 + Math.floor(rng() * 18),
      view: 'panoramic',
      quality_flags: rng() > 0.6 ? pickSome(rng, QUALITY.filter((q) => q !== 'adequate'), 1).concat('adequate') : ['adequate'],
    },
    structures,
    wisdom_teeth: teeth,
  };
}

export { buildLabel };

// ---- run (only when invoked directly, not when imported for tests) ----
const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) runCli();

function runCli() {
if (!existsSync(FILMS_DIR)) {
  console.error(`✗ films dir not found: ${FILMS_DIR}\n  Create src/films/ and add images first.`);
  process.exit(1);
}

const files = readdirSync(FILMS_DIR);
const images = files.filter((f) => IMG_EXT.has(extname(f).toLowerCase()));

if (images.length === 0) {
  console.error('✗ No images found in src/films/ (jpg/png/webp).');
  process.exit(1);
}

let written = 0, skipped = 0;
for (const img of images) {
  const name = basename(img, extname(img));
  const jsonPath = join(FILMS_DIR, `${name}.json`);
  if (existsSync(jsonPath) && !FORCE) {
    // don't clobber real labels unless --force
    try {
      const existing = JSON.parse(readFileSync(jsonPath, 'utf8'));
      if (!existing._synthetic) { skipped++; console.log(`  skip (real label)  ${name}.json`); continue; }
    } catch { /* malformed — overwrite */ }
    if (!FORCE) { skipped++; console.log(`  skip (exists)       ${name}.json`); continue; }
  }
  writeFileSync(jsonPath, JSON.stringify(buildLabel(name), null, 2));
  written++; console.log(`  wrote               ${name}.json`);
}

console.log(`\n✓ ${written} synthetic label(s) written, ${skipped} skipped.`);
console.log('⚠ SYNTHETIC PLACEHOLDER DATA — not clinically real, ROIs uncalibrated.');
console.log('  Real labels (without "_synthetic": true) are never overwritten unless --force.');
}
