// Curriculum progression state, persisted to localStorage (same fallback
// behaviour as the SRS scheduler: silently in-memory inside sandboxes).
//
// State shape: { completed: { [moduleId]: { bestScore, completedAt } } }
// Everything else (available / locked) is derived from the prereq DAG, so the
// stored state stays minimal and forward-compatible as modules are added.

import { MODULES, statusOf, synthDimensions } from '../curriculum/modules.js';

const STORAGE_KEY = 'opg_progression_v1';

// Passing threshold for a module Test (fraction correct).
export const PASS_THRESHOLD = 0.8;

function safeLoad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.completed ? parsed : { completed: {} };
  } catch {
    return { completed: {} };
  }
}

function safeSave(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* in-memory only */
  }
}

export class Progression {
  constructor() {
    this.state = safeLoad();
  }

  _completedSet() {
    return new Set(Object.keys(this.state.completed));
  }

  // Record a Test result. Marks the module completed iff score >= threshold.
  // Always keeps the best score seen. Returns true if this call newly completed it.
  recordTest(moduleId, score) {
    const passed = score >= PASS_THRESHOLD;
    const prev = this.state.completed[moduleId];
    const wasComplete = !!prev;
    if (passed) {
      this.state.completed[moduleId] = {
        bestScore: Math.max(score, prev?.bestScore ?? 0),
        completedAt: prev?.completedAt ?? Date.now(),
      };
    }
    safeSave(this.state);
    return passed && !wasComplete;
  }

  isCompleted(moduleId) {
    return !!this.state.completed[moduleId];
  }

  statusOf(moduleId) {
    return statusOf(moduleId, this._completedSet());
  }

  // All modules with their current status, in teaching order.
  modules() {
    const set = this._completedSet();
    return MODULES.map((m) => ({
      id: m.id,
      label: m.label,
      prereqs: m.prereqs,
      status: statusOf(m.id, set),
      bestScore: this.state.completed[m.id]?.bestScore ?? null,
    }));
  }

  completedModuleIds() {
    return Object.keys(this.state.completed);
  }

  // Module ids whose templates are eligible for the Revision pool (completed),
  // plus 'synthesis' once any synthesis dimension is unlocked.
  revisionModuleIds() {
    const ids = this.completedModuleIds();
    if (synthDimensions(this._completedSet()).length > 0) ids.push('synthesis');
    return ids;
  }

  // Ordered synthesis dropdown specs currently unlocked.
  synthDimensions() {
    return synthDimensions(this._completedSet());
  }

  reset() {
    this.state = { completed: {} };
    safeSave(this.state);
  }

  // DEMO ONLY — mark every module completed so all features are reachable
  // without passing each Test. Remove before real use.
  completeAll() {
    const now = Date.now();
    for (const m of MODULES) {
      this.state.completed[m.id] = {
        bestScore: 1,
        completedAt: this.state.completed[m.id]?.completedAt ?? now,
      };
    }
    safeSave(this.state);
  }
}
