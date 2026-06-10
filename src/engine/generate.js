// Template engine: iterates images × templates, applies preconditions,
// binds slots from annotations, generates distractors, emits questions.

import {
  ANATOMY_LABELS, ERUPTION, WINTER, PG_RAMUS, PG_DEPTH, PARANT, PEDERSON_BAND,
  IAN_SIGNS, PATHOLOGY, MALIGNANCY_SUSPICION, MALIGNANCY_FEATURES,
  ACTIONS, DENSITY, QUALITY_FLAGS, REMOVAL_INDICATION, lookup,
} from '../schema/enums.js';
import { CANVAS_W, CANVAS_H } from '../data/loadImages.js';
import { TEMPLATE_TO_MODULE } from '../curriculum/modules.js';

// ---- distractor helpers -------------------------------------------------

function sample(arr, n, exclude = []) {
  const pool = arr.filter((x) => !exclude.includes(x));
  const out = [];
  const copy = [...pool];
  while (out.length < n && copy.length) {
    const i = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(i, 1)[0]);
  }
  return out;
}

function otherEnumValues(enumArr, correct, n = 3) {
  return sample(enumArr.map((e) => e.value), n, [correct]);
}

// ordinal neighbours first (for Pell&Gregory, Pederson)
function adjacentClasses(enumArr, correct, n = 3) {
  const vals = enumArr.map((e) => e.value);
  const idx = vals.indexOf(correct);
  const neighbours = [vals[idx - 1], vals[idx + 1]].filter(Boolean);
  const rest = vals.filter((v) => v !== correct && !neighbours.includes(v));
  return [...neighbours, ...rest].slice(0, n);
}

// build option objects {value,en,vi,correct} given enum + correct + distractor values
function buildOptions(enumArr, correct, distractorVals) {
  const all = [correct, ...distractorVals];
  // shuffle
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.map((v) => ({ ...lookup(enumArr, v), correct: v === correct }));
}

const isMeaningful = (v) => v != null && !(Array.isArray(v) && v.length === 0);
const notNone = (arr) => (Array.isArray(arr) ? arr.filter((x) => x !== 'none') : arr === 'none' ? [] : [arr]);

// stable question id
const qid = (tpl, img, ref) => `${tpl}::${img}::${ref}`;

// ---- the 12 templates ---------------------------------------------------
// Each returns an array of question objects for one image (may be empty).

const templates = [
  // ===== TIER 1 — RECALL =====
  {
    id: 'T1_locate_structure', tier: 'recall', outcome: 'identify_anatomy',
    gen(img) {
      return img.structures.map((s) => ({
        qid: qid('T1_locate', img.image_id, s.id),
        templateId: 'T1_locate_structure', tier: 'recall', outcome: 'identify_anatomy',
        type: 'click_roi', imageId: img.image_id, roi: s.roi,
        stem_en: `Click on the ${lookup(ANATOMY_LABELS, s.label).en}.`,
        stem_vi: `Hãy nhấp vào ${lookup(ANATOMY_LABELS, s.label).vi}.`,
        answerRoi: s.roi,
        rationale: 'Correct if the click falls within the labelled region.',
      }));
    },
  },
  {
    id: 'T1_name_highlighted', tier: 'recall', outcome: 'identify_anatomy',
    gen(img) {
      const labelsInImage = [...new Set(img.structures.map((s) => s.label))];
      return img.structures.map((s) => {
        const distractors = sample(labelsInImage, 3, [s.label]);
        // pad from full anatomy list if not enough other structures in image
        const padded = distractors.length < 3
          ? [...distractors, ...sample(ANATOMY_LABELS.map((a) => a.value), 3 - distractors.length, [s.label, ...distractors])]
          : distractors;
        return {
          qid: qid('T1_name', img.image_id, s.id),
          templateId: 'T1_name_highlighted', tier: 'recall', outcome: 'identify_anatomy',
          type: 'single_select', imageId: img.image_id, highlight: s.roi,
          stem_en: 'What is the highlighted structure?',
          stem_vi: 'Cấu trúc được đánh dấu là gì?',
          options: buildOptions(ANATOMY_LABELS, s.label, padded),
          rationale: 'Distractors are other structures present in the same film.',
        };
      });
    },
  },
  {
    id: 'T1_winter_classify', tier: 'recall', outcome: 'identify_wisdom_issue',
    gen(img) {
      return (img.wisdom_teeth || []).filter((t) => isMeaningful(t.winter_angulation)).map((t) => ({
        qid: qid('T1_winter', img.image_id, t.id),
        templateId: 'T1_winter_classify', tier: 'recall', outcome: 'identify_wisdom_issue',
        type: 'single_select', imageId: img.image_id, highlight: t.roi,
        stem_en: `The highlighted tooth (${t.fdi}) — what is its Winter angulation?`,
        stem_vi: `Răng được đánh dấu (${t.fdi}) có trục nghiêng theo Winter là gì?`,
        options: buildOptions(WINTER, t.winter_angulation, otherEnumValues(WINTER, t.winter_angulation)),
        rationale: 'Winter classifies by long-axis tilt relative to the second molar.',
      }));
    },
  },

  {
    id: 'T1_eruption_classify', tier: 'recall', outcome: 'identify_wisdom_issue',
    gen(img) {
      return (img.wisdom_teeth || []).filter((t) => isMeaningful(t.eruption_status)).map((t) => ({
        qid: qid('T1_erupt', img.image_id, t.id),
        templateId: 'T1_eruption_classify', tier: 'recall', outcome: 'identify_wisdom_issue',
        type: 'single_select', imageId: img.image_id, highlight: t.roi,
        stem_en: `The highlighted tooth (${t.fdi}) — what is its eruption / impaction status?`,
        stem_vi: `Răng được đánh dấu (${t.fdi}) — tình trạng mọc / ngầm là gì?`,
        options: buildOptions(ERUPTION, t.eruption_status, otherEnumValues(ERUPTION, t.eruption_status)),
        rationale: 'Ranges from fully erupted through soft-tissue impaction to full bony impaction.',
      }));
    },
  },
  {
    id: 'T1_pg_ramus_classify', tier: 'recall', outcome: 'identify_wisdom_issue',
    gen(img) {
      return (img.wisdom_teeth || []).filter((t) => isMeaningful(t.pell_gregory_ramus)).map((t) => ({
        qid: qid('T1_pgr', img.image_id, t.id),
        templateId: 'T1_pg_ramus_classify', tier: 'recall', outcome: 'identify_wisdom_issue',
        type: 'single_select', imageId: img.image_id, highlight: t.roi,
        stem_en: `Tooth ${t.fdi}: how much of the crown is covered by the ascending ramus (Pell & Gregory class)?`,
        stem_vi: `Răng ${t.fdi}: thân răng bị cành lên che phủ bao nhiêu (phân loại Pell & Gregory)?`,
        options: buildOptions(PG_RAMUS, t.pell_gregory_ramus, otherEnumValues(PG_RAMUS, t.pell_gregory_ramus)),
        rationale: 'Ramus relationship: I = space anterior, II = half covered, III = mostly within the ramus.',
      }));
    },
  },
  {
    id: 'T1_pg_depth_classify', tier: 'recall', outcome: 'identify_wisdom_issue',
    gen(img) {
      return (img.wisdom_teeth || []).filter((t) => isMeaningful(t.pell_gregory_depth)).map((t) => ({
        qid: qid('T1_pgd', img.image_id, t.id),
        templateId: 'T1_pg_depth_classify', tier: 'recall', outcome: 'identify_wisdom_issue',
        type: 'single_select', imageId: img.image_id, highlight: t.roi,
        stem_en: `Tooth ${t.fdi}: at what depth does it lie relative to the second molar (Pell & Gregory position)?`,
        stem_vi: `Răng ${t.fdi}: nằm ở độ sâu nào so với răng 7 (vị trí Pell & Gregory)?`,
        options: buildOptions(PG_DEPTH, t.pell_gregory_depth, otherEnumValues(PG_DEPTH, t.pell_gregory_depth)),
        rationale: 'Depth A = at/above occlusal plane, B = between occlusal & cervical, C = below cervical line.',
      }));
    },
  },

  // ===== TIER 2 — COMPARE =====
  {
    id: 'T2_confusion_pair', tier: 'compare', outcome: 'identify_anatomy',
    gen(img) {
      return img.structures
        .filter((s) => (s.commonly_confused_with || []).length > 0)
        .map((s) => {
          const conf = s.commonly_confused_with;
          return {
            qid: qid('T2_conf', img.image_id, s.id),
            templateId: 'T2_confusion_pair', tier: 'compare', outcome: 'identify_anatomy',
            type: 'single_select', imageId: img.image_id, highlight: s.roi, _distractorClose: true,
            stem_en: `The highlighted structure — is it the ${lookup(ANATOMY_LABELS, s.label).en}, or one of these look-alikes?`,
            stem_vi: `Cấu trúc được đánh dấu là ${lookup(ANATOMY_LABELS, s.label).vi}, hay một cấu trúc dễ nhầm?`,
            options: buildOptions(ANATOMY_LABELS, s.label, sample(conf, 3, [s.label]).length ? conf.slice(0, 3) : otherEnumValues(ANATOMY_LABELS, s.label)),
            rationale: 'Apply a distinguishing feature (e.g. continuity of lamina dura) between true look-alikes.',
          };
        });
    },
  },
  {
    id: 'T2_follicle_vs_cyst', tier: 'compare', outcome: 'benign_vs_malignant',
    gen(img) {
      const pool = ['normal_follicle', 'pericoronal_radiolucency', 'dentigerous_cyst', 'ameloblastoma'];
      return (img.wisdom_teeth || [])
        .map((t) => {
          const matched = (t.associated_pathology || []).find((p) => pool.includes(p));
          if (!matched) return null;
          return {
            qid: qid('T2_cyst', img.image_id, t.id),
            templateId: 'T2_follicle_vs_cyst', tier: 'compare', outcome: 'benign_vs_malignant',
            type: 'single_select', imageId: img.image_id, highlight: t.roi,
            stem_en: `The pericoronal radiolucency around tooth ${t.fdi} is most consistent with:`,
            stem_vi: `Vùng thấu quang quanh thân răng ${t.fdi} phù hợp nhất với:`,
            options: buildOptions(PATHOLOGY, matched, sample(pool, 3, [matched])),
            rationale: 'A follicle >2.5–3 mm with a corticated border suggests a dentigerous cyst.',
          };
        })
        .filter(Boolean);
    },
  },
  {
    id: 'T2_density_match', tier: 'compare', outcome: 'identify_anatomy', minStructures: 3,
    gen(img) {
      if (img.structures.length < 3) return [];
      const picks = sample(img.structures, Math.min(4, img.structures.length));
      return [{
        qid: qid('T2_density', img.image_id, 'img'),
        templateId: 'T2_density_match', tier: 'compare', outcome: 'identify_anatomy',
        type: 'matching', imageId: img.image_id,
        stem_en: 'Match each highlighted structure to its radiographic density.',
        stem_vi: 'Ghép mỗi cấu trúc được đánh dấu với mức cản/thấu quang.',
        left: picks.map((s) => ({ id: s.id, label: lookup(ANATOMY_LABELS, s.label), roi: s.roi })),
        right: DENSITY,
        answer: Object.fromEntries(picks.map((s) => [s.id, s.radiographic_density])),
        rationale: 'Radiopaque = bright (bone/enamel); radiolucent = dark (air/soft tissue spaces).',
      }];
    },
  },

  // ===== TIER 3 — APPLY =====
  {
    id: 'T3_ian_next_step', tier: 'apply', outcome: 'diagnose_wisdom',
    gen(img) {
      return (img.wisdom_teeth || [])
        .filter((t) => ['close', 'superimposed'].includes(t.ian_proximity))
        .map((t) => {
          const signs = notNone(t.ian_signs).map((s) => lookup(IAN_SIGNS, s).en).join(', ') || 'proximity to the canal';
          return {
            qid: qid('T3_ian', img.image_id, t.id),
            templateId: 'T3_ian_next_step', tier: 'apply', outcome: 'diagnose_wisdom',
            type: 'single_select', imageId: img.image_id, highlight: t.roi,
            stem_en: `Tooth ${t.fdi} shows: ${signs}. On this panoramic film, the appropriate next step is:`,
            stem_vi: `Răng ${t.fdi} có dấu hiệu liên quan ống răng dưới. Trên phim toàn cảnh, bước tiếp theo phù hợp là:`,
            options: buildOptions(ACTIONS, 'order_cbct', sample(ACTIONS.map((a) => a.value), 3, ['order_cbct'])),
            rationale: '2D panoramic cannot resolve the true 3D nerve relationship; proximity signs mandate CBCT before surgery.',
          };
        });
    },
  },
  {
    id: 'T3_removal_decision', tier: 'apply', outcome: 'diagnose_wisdom',
    gen(img) {
      return (img.wisdom_teeth || [])
        .filter((t) => t.removal_recommended != null && isMeaningful(t.removal_indication))
        .map((t) => {
          const correct = t.removal_recommended ? 'remove' : 'monitor';
          const ind = notNone(t.removal_indication).map((i) => lookup(REMOVAL_INDICATION, i).en).join(', ');
          return {
            qid: qid('T3_remove', img.image_id, t.id),
            templateId: 'T3_removal_decision', tier: 'apply', outcome: 'diagnose_wisdom',
            type: 'single_select', imageId: img.image_id, highlight: t.roi,
            stem_en: `${img.image_meta.patient_age}yo patient. Tooth ${t.fdi}: indication = ${ind || 'none'}. Should it be removed?`,
            stem_vi: `Bệnh nhân ${img.image_meta.patient_age} tuổi. Răng ${t.fdi}. Có nên nhổ không?`,
            options: buildOptions(
              [{ value: 'remove', en: 'Remove', vi: 'Nhổ' }, { value: 'monitor', en: 'Monitor', vi: 'Theo dõi' }],
              correct, [correct === 'remove' ? 'monitor' : 'remove']
            ),
            rationale: 'Asymptomatic disease-free impactions are monitored; a positive indication warrants removal.',
          };
        });
    },
  },
  {
    id: 'T3_parant_from_findings', tier: 'apply', outcome: 'diagnose_wisdom',
    gen(img) {
      return (img.wisdom_teeth || [])
        .filter((t) => isMeaningful(t.parant_class) && isMeaningful(t.winter_angulation))
        .map((t) => ({
          qid: qid('T3_parant', img.image_id, t.id),
          templateId: 'T3_parant_from_findings', tier: 'apply', outcome: 'diagnose_wisdom',
          type: 'single_select', imageId: img.image_id, highlight: t.roi,
          stem_en: `Tooth ${t.fdi}: ${lookup(WINTER, t.winter_angulation).en}, Pell & Gregory ${t.pell_gregory_ramus}/${t.pell_gregory_depth}. Which surgical (Parant) class applies?`,
          stem_vi: `Răng ${t.fdi}: ${lookup(WINTER, t.winter_angulation).vi}, Pell & Gregory ${t.pell_gregory_ramus}/${t.pell_gregory_depth}. Thuộc phân loại Parant nào?`,
          options: buildOptions(PARANT, t.parant_class, otherEnumValues(PARANT, t.parant_class)),
          rationale: 'Translates radiographic classification into the surgical technique required.',
        }));
    },
  },
  {
    id: 'T3_difficulty_estimate', tier: 'apply', outcome: 'diagnose_wisdom',
    gen(img) {
      return (img.wisdom_teeth || [])
        .filter((t) => isMeaningful(t.pederson_band) && isMeaningful(t.winter_angulation))
        .map((t) => ({
          qid: qid('T3_diff', img.image_id, t.id),
          templateId: 'T3_difficulty_estimate', tier: 'apply', outcome: 'diagnose_wisdom',
          type: 'single_select', imageId: img.image_id, highlight: t.roi, _distractorClose: true,
          stem_en: `Tooth ${t.fdi}: ${lookup(WINTER, t.winter_angulation).en}, Pell & Gregory ${t.pell_gregory_ramus}/${t.pell_gregory_depth}. Estimated removal difficulty (Pederson)?`,
          stem_vi: `Răng ${t.fdi}: ${lookup(WINTER, t.winter_angulation).vi}, Pell & Gregory ${t.pell_gregory_ramus}/${t.pell_gregory_depth}. Độ khó nhổ ước tính (Pederson)?`,
          options: buildOptions(PEDERSON_BAND, t.pederson_band, adjacentClasses(PEDERSON_BAND, t.pederson_band)),
          rationale: 'Pederson index sums angulation, depth and ramus relationship into an easy/moderate/difficult band.',
        }));
    },
  },

  // ===== TIER 4 — ANALYZE =====
  {
    id: 'T4_malignancy_eval', tier: 'analyze', outcome: 'benign_vs_malignant',
    gen(img) {
      return (img.wisdom_teeth || [])
        .filter((t) => isMeaningful(t.malignancy_suspicion))
        .map((t) => ({
          qid: qid('T4_malig', img.image_id, t.id),
          templateId: 'T4_malignancy_eval', tier: 'analyze', outcome: 'benign_vs_malignant',
          type: 'multi_part', imageId: img.image_id, highlight: t.roi,
          stem_en: `Evaluate the lesion around tooth ${t.fdi}.`,
          stem_vi: `Đánh giá tổn thương quanh răng ${t.fdi}.`,
          parts: [
            {
              sub: 'features', type: 'multi_select',
              stem_en: 'Which radiographic features are present? (select all)',
              stem_vi: 'Có những đặc điểm X-quang nào? (chọn tất cả)',
              options: buildMultiOptions(MALIGNANCY_FEATURES, t.malignancy_features || ['none']),
              answer: t.malignancy_features || ['none'],
            },
            {
              sub: 'tier', type: 'single_select',
              stem_en: 'Based on these features, the malignancy suspicion is:',
              stem_vi: 'Dựa trên các đặc điểm này, mức nghi ngờ ác tính là:',
              options: buildOptions(MALIGNANCY_SUSPICION, t.malignancy_suspicion, otherEnumValues(MALIGNANCY_SUSPICION, t.malignancy_suspicion)),
            },
            {
              sub: 'limitation', type: 'single_select',
              stem_en: 'Can malignancy be confirmed from this radiograph alone?',
              stem_vi: 'Có thể khẳng định ác tính chỉ bằng phim này không?',
              options: buildOptions(
                [{ value: 'yes', en: 'Yes', vi: 'Có' }, { value: 'no_biopsy_required', en: 'No — biopsy required', vi: 'Không — cần sinh thiết' }],
                'no_biopsy_required', ['yes']
              ),
            },
          ],
          rationale: 'Separates feature-spotting from judgement, and reinforces that imaging never confirms malignancy.',
        }));
    },
  },
  {
    // The growing synthesis diagnosis. One per wisdom tooth; the dropdowns shown
    // are decided at render time by which modules the student has completed
    // (progression.synthDimensions()), so this single item grows from 1 dropdown
    // to the full diagnosis as the curriculum advances. Carries the tooth's
    // annotated fields so each dimension can be graded.
    id: 'T_synthesis_diagnosis', tier: 'analyze', outcome: 'diagnose_wisdom',
    gen(img) {
      const age = img.image_meta?.patient_age ?? '?';
      return (img.wisdom_teeth || []).map((t) => ({
        qid: qid('Tsynth', img.image_id, t.id),
        templateId: 'T_synthesis_diagnosis', tier: 'analyze', outcome: 'diagnose_wisdom',
        type: 'synthesis_diagnosis', imageId: img.image_id, highlight: t.roi,
        fdi: t.fdi,
        tooth: t, // annotated truth, for per-dimension grading
        vignette_en: `${age}yo patient. Build the diagnosis for tooth ${t.fdi} from the radiograph.`,
        vignette_vi: `Bệnh nhân ${age} tuổi. Hãy lập chẩn đoán cho răng ${t.fdi} từ phim.`,
        stem_en: 'Complete each diagnostic dimension you have learned.',
        stem_vi: 'Hoàn thành từng tiêu chí chẩn đoán bạn đã học.',
        rationale: 'Capstone: integrates every learned dimension into one structured diagnosis.',
      }));
    },
  },
  {
    id: 'T4_film_quality_critique', tier: 'analyze', outcome: 'identify_anatomy',
    gen(img) {
      const flags = (img.image_meta.quality_flags || []).filter((f) => f !== 'adequate');
      if (flags.length === 0) return [];
      return [{
        qid: qid('T4_quality', img.image_id, 'img'),
        templateId: 'T4_film_quality_critique', tier: 'analyze', outcome: 'identify_anatomy',
        type: 'multi_select', imageId: img.image_id,
        stem_en: 'Evaluate this radiograph\u2019s diagnostic quality. Which problems are present?',
        stem_vi: 'Đánh giá chất lượng chẩn đoán của phim. Có những lỗi nào?',
        options: buildMultiOptions(QUALITY_FLAGS.filter((q) => q.value !== 'adequate'), flags),
        answer: flags,
        rationale: 'Critical appraisal before interpretation — fires only on films flagged imperfect.',
      }];
    },
  },
];

// multi-select option builder: shows correct + distractor flags, marks which are correct
function buildMultiOptions(enumArr, correctVals) {
  const correctSet = new Set(correctVals);
  const distractors = sample(enumArr.map((e) => e.value), 4, correctVals);
  const all = [...new Set([...correctVals, ...distractors])];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.map((v) => ({ ...lookup(enumArr, v), correct: correctSet.has(v) }));
}

// ---- difficulty + module tagging ----------------------------------------

// Fraction of the canvas a region occupies (0..1). Smaller = harder to spot.
function roiAreaFrac(roi) {
  if (!roi) return null;
  if (roi.type === 'bbox' && roi.coords) {
    const [, , w, h] = roi.coords;
    return (Math.abs(w) * Math.abs(h)) / (CANVAS_W * CANVAS_H);
  }
  if (roi.type === 'polygon' && roi.points) {
    let a = 0;
    const p = roi.points;
    for (let i = 0; i < p.length; i++) {
      const [x1, y1] = p[i];
      const [x2, y2] = p[(i + 1) % p.length];
      a += x1 * y2 - x2 * y1;
    }
    return Math.abs(a / 2) / (CANVAS_W * CANVAS_H);
  }
  return null;
}

// Prior difficulty `b` (~logit scale, roughly -1..+3). Refined online later by
// the learner model; here it is derived deterministically from item features.
const TIER_BASE = { recall: -0.5, compare: 0.3, apply: 1.0, analyze: 1.6 };

function computeDifficulty(q) {
  let b = TIER_BASE[q.tier] ?? 0;

  // Spotting tasks: small target regions are harder to locate.
  if (q.type === 'click_roi' || q.templateId === 'T1_name_highlighted') {
    const area = roiAreaFrac(q.roi || q.highlight);
    if (area != null && area > 0) {
      b += Math.max(0, Math.min(1.5, -0.5 - Math.log10(area) * 0.6));
    }
  }
  if (q._distractorClose) b += 0.5;            // adjacent / look-alike distractors
  if (q.type === 'multi_select') b += 0.3;     // selection from a longer set
  if (q.type === 'matching') b += 0.4;
  if (Array.isArray(q.parts)) b += 0.2 * (q.parts.length - 1);

  return Math.round(b * 100) / 100;
}

// Attach moduleId + difficulty; drop internal hint fields.
function annotate(q) {
  q.moduleId = TEMPLATE_TO_MODULE[q.templateId] ?? null;
  q.difficulty = computeDifficulty(q);
  delete q._distractorClose;
  return q;
}

// ---- public API ---------------------------------------------------------

export function generateQuestions(images) {
  const out = [];
  for (const img of images) {
    for (const tpl of templates) {
      try {
        for (const q of tpl.gen(img)) out.push(annotate(q));
      } catch (e) {
        console.warn(`Template ${tpl.id} failed on ${img.image_id}`, e);
      }
    }
  }
  return out;
}

export const TEMPLATE_COUNT = templates.length;
export const TIER_ORDER = ['recall', 'compare', 'apply', 'analyze'];
export const TIER_LABEL = {
  recall: 'Identification & Recall',
  compare: 'Comparison & Contrast',
  apply: 'Application & Problem-Solving',
  analyze: 'Analysis & Evaluation',
};
