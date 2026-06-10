// Lightweight validator. Catches the contradictions discussed in design:
//  - removal_recommended vs removal_indication
//  - malignancy_suspicion vs malignancy_features tendency
//  - pederson_band vs pederson_score
//  - null (skip) vs 'none' (explicit) is handled by the engine, not flagged here
// Returns an array of { level: 'error'|'warn', image_id, msg }.

import { MALIGNANCY_FEATURES, lookup } from './enums.js';

export function validateDataset(images) {
  const issues = [];
  for (const img of images) {
    for (const t of img.wisdom_teeth || []) {
      const ctx = `${img.image_id}/${t.fdi}`;

      // removal consistency
      if (t.removal_indication && t.removal_recommended != null) {
        const hasIndication = !(
          (Array.isArray(t.removal_indication) && t.removal_indication.every((v) => v === 'none')) ||
          t.removal_indication === 'none'
        );
        if (hasIndication && t.removal_recommended === false) {
          issues.push({ level: 'error', image_id: ctx, msg: 'Has a removal indication but removal_recommended=false' });
        }
        if (!hasIndication && t.removal_recommended === true) {
          issues.push({ level: 'warn', image_id: ctx, msg: 'removal_recommended=true but no indication listed' });
        }
      }

      // pederson band vs score
      if (t.pederson_score != null && t.pederson_band) {
        const band = t.pederson_score <= 4 ? 'easy' : t.pederson_score <= 6 ? 'moderate' : 'difficult';
        if (band !== t.pederson_band) {
          issues.push({ level: 'warn', image_id: ctx, msg: `pederson_score ${t.pederson_score} implies '${band}', labelled '${t.pederson_band}'` });
        }
      }

      // suspicion vs features tendency
      if (t.malignancy_suspicion === 'high' && Array.isArray(t.malignancy_features)) {
        const anyMalignant = t.malignancy_features.some(
          (f) => lookup(MALIGNANCY_FEATURES, f).tendency === 'malignant'
        );
        if (!anyMalignant) {
          issues.push({ level: 'error', image_id: ctx, msg: "suspicion='high' but no malignant-tendency features tagged" });
        }
      }

      // ian proximity vs signs
      if (t.ian_proximity === 'close' && Array.isArray(t.ian_signs)) {
        if (t.ian_signs.length === 0 || (t.ian_signs.length === 1 && t.ian_signs[0] === 'none')) {
          issues.push({ level: 'warn', image_id: ctx, msg: "ian_proximity='close' but ian_signs is empty/none" });
        }
      }
    }
  }
  return issues;
}
