// Curriculum: the diagnostic-dimension modules and their prerequisite graph.
// Single source of truth for (a) which templates belong to which module,
// (b) the unlock order (DAG), and (c) the synthesis dropdown each module adds.
//
// A module is "completed" by passing its Test (see srs/progression.js). On
// completion its templates join the Revision pool and its synthesis dimension(s)
// appear in the growing diagnosis form.

import {
  ERUPTION, WINTER, PG_RAMUS, PG_DEPTH, PARANT, PEDERSON_BAND,
  IAN_PROXIMITY, PATHOLOGY, MALIGNANCY_SUSPICION,
} from '../schema/enums.js';

// Inline enum for the binary management decision (mirrors the option set the
// removal templates already build by hand).
export const REMOVAL_DECISION = [
  { value: 'remove', en: 'Remove', vi: 'Nhổ' },
  { value: 'monitor', en: 'Monitor', vi: 'Theo dõi' },
];

// Each module:
//   id        stable key (used in progression state + question.moduleId)
//   label     bilingual display name
//   prereqs   module ids that must be completed first (DAG edges)
//   templates template ids whose generated questions belong to this module
//   synth     ordered synthesis-dropdown specs this module contributes; [] for
//             foundational modules that are not part of the per-tooth diagnosis.
//             Each spec: { field, enum, label, scope:'tooth', match?, adjacent? }
//               field    annotation field on the wisdom tooth to grade against
//               enum     option list to render
//               match    'array_member' => correct if choice ∈ tooth[field] (arrays)
//                        'bool_remove'   => correct if (choice==='remove') === tooth.removal_recommended
//               adjacent prefer ordinal-neighbour distractors / partial credit
//
// MODULES is kept in a valid topological order so array order == teaching order.
export const MODULES = [
  {
    id: 'anatomy',
    label: { en: 'Anatomy identification', vi: 'Nhận diện giải phẫu' },
    prereqs: [],
    templates: ['T1_locate_structure', 'T1_name_highlighted', 'T2_confusion_pair', 'T2_density_match'],
    synth: [],
  },
  {
    id: 'film_quality',
    label: { en: 'Film quality appraisal', vi: 'Đánh giá chất lượng phim' },
    prereqs: [],
    templates: ['T4_film_quality_critique'],
    synth: [],
  },
  {
    id: 'eruption',
    label: { en: 'Eruption / impaction status', vi: 'Tình trạng mọc / ngầm' },
    prereqs: ['anatomy'],
    templates: ['T1_eruption_classify'],
    synth: [
      { field: 'eruption_status', enum: ERUPTION, scope: 'tooth',
        label: { en: 'Eruption status', vi: 'Tình trạng mọc' } },
    ],
  },
  {
    id: 'winter',
    label: { en: 'Winter angulation', vi: 'Trục nghiêng theo Winter' },
    prereqs: ['anatomy'],
    templates: ['T1_winter_classify'],
    synth: [
      { field: 'winter_angulation', enum: WINTER, scope: 'tooth',
        label: { en: 'Winter angulation', vi: 'Trục Winter' } },
    ],
  },
  {
    id: 'pell_gregory',
    label: { en: 'Pell & Gregory classification', vi: 'Phân loại Pell & Gregory' },
    prereqs: ['anatomy'],
    templates: ['T1_pg_ramus_classify', 'T1_pg_depth_classify'],
    synth: [
      { field: 'pell_gregory_ramus', enum: PG_RAMUS, scope: 'tooth',
        label: { en: 'P&G ramus (I–III)', vi: 'P&G cành lên (I–III)' } },
      { field: 'pell_gregory_depth', enum: PG_DEPTH, scope: 'tooth',
        label: { en: 'P&G depth (A–C)', vi: 'P&G độ sâu (A–C)' } },
    ],
  },
  {
    id: 'ian',
    label: { en: 'IAN canal relationship', vi: 'Liên quan ống răng dưới' },
    prereqs: ['anatomy'],
    templates: ['T3_ian_next_step'],
    synth: [
      { field: 'ian_proximity', enum: IAN_PROXIMITY, scope: 'tooth',
        label: { en: 'IAN proximity', vi: 'Liên quan ống răng dưới' } },
    ],
  },
  {
    id: 'pathology',
    label: { en: 'Associated pathology', vi: 'Bệnh lý liên quan' },
    prereqs: ['anatomy'],
    templates: ['T2_follicle_vs_cyst'],
    synth: [
      { field: 'associated_pathology', enum: PATHOLOGY, scope: 'tooth', match: 'array_member',
        label: { en: 'Associated pathology', vi: 'Bệnh lý liên quan' } },
    ],
  },
  {
    id: 'malignancy',
    label: { en: 'Malignancy suspicion', vi: 'Nghi ngờ ác tính' },
    prereqs: ['pathology'],
    templates: ['T4_malignancy_eval'],
    synth: [
      { field: 'malignancy_suspicion', enum: MALIGNANCY_SUSPICION, scope: 'tooth',
        label: { en: 'Malignancy suspicion', vi: 'Mức nghi ngờ ác tính' } },
    ],
  },
  {
    id: 'difficulty',
    label: { en: 'Removal difficulty (Pederson)', vi: 'Độ khó nhổ (Pederson)' },
    prereqs: ['winter', 'pell_gregory'],
    templates: ['T3_difficulty_estimate'],
    synth: [
      { field: 'pederson_band', enum: PEDERSON_BAND, scope: 'tooth', adjacent: true,
        label: { en: 'Removal difficulty', vi: 'Độ khó nhổ' } },
    ],
  },
  {
    id: 'parant',
    label: { en: 'Parant surgical class', vi: 'Phân loại phẫu thuật Parant' },
    prereqs: ['winter', 'pell_gregory'],
    templates: ['T3_parant_from_findings'],
    synth: [
      { field: 'parant_class', enum: PARANT, scope: 'tooth',
        label: { en: 'Parant class', vi: 'Phân loại Parant' } },
    ],
  },
  {
    id: 'removal',
    label: { en: 'Removal decision', vi: 'Quyết định nhổ răng' },
    prereqs: ['ian', 'pathology', 'difficulty'],
    templates: ['T3_removal_decision'],
    synth: [
      { field: 'removal_recommended', enum: REMOVAL_DECISION, scope: 'tooth', match: 'bool_remove',
        label: { en: 'Management', vi: 'Xử trí' } },
    ],
  },
];

// ---- lookups -------------------------------------------------------------

export const moduleById = Object.fromEntries(MODULES.map((m) => [m.id, m]));

// template id -> module id, derived from each module's `templates`.
export const TEMPLATE_TO_MODULE = (() => {
  const map = {};
  for (const m of MODULES) for (const t of m.templates) map[t] = m.id;
  // The capstone synthesis diagnosis is not owned by a single module; it is the
  // growing diagnosis itself, gated by whichever dimensions are unlocked.
  map.T_synthesis_diagnosis = 'synthesis';
  return map;
})();

// ---- progression helpers (pure; state lives in srs/progression.js) -------

// Is `id` unlockable given the set of completed module ids?
export function prereqsMet(id, completedSet) {
  const m = moduleById[id];
  if (!m) return false;
  return m.prereqs.every((p) => completedSet.has(p));
}

// 'completed' | 'available' | 'locked' for one module.
export function statusOf(id, completedSet) {
  if (completedSet.has(id)) return 'completed';
  return prereqsMet(id, completedSet) ? 'available' : 'locked';
}

// Ordered synthesis dropdown specs unlocked by the completed modules.
// Returns specs in teaching order (MODULES order), each tagged with moduleId.
export function synthDimensions(completedSet) {
  const out = [];
  for (const m of MODULES) {
    if (!completedSet.has(m.id)) continue;
    for (const spec of m.synth) out.push({ ...spec, moduleId: m.id });
  }
  return out;
}

export const MODULE_COUNT = MODULES.length;
