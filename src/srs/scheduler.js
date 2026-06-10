// Spaced-repetition scheduler (SM-2 inspired), persisted to localStorage.
// State is keyed on each generated question's stable qid.
//
// NOTE: localStorage works when you run this in your own environment
// (Vite/CodeSandbox/local). It does NOT work inside the Claude artifact
// sandbox — there it silently falls back to in-memory (resets on refresh).

const STORAGE_KEY = 'opg_trainer_srs_v1';
const ABILITY_KEY = STORAGE_KEY + '_ability';

const DAY = 24 * 60 * 60 * 1000;

// ---- IRT-lite (Rasch) ability model -------------------------------------
// One ability θ per module, updated online from each graded response against
// the item's difficulty b. Mastery for display = σ(θ) ∈ (0,1).
const sigmoid = (x) => 1 / (1 + Math.exp(-x));

// learning-rate that decays as a module accrues responses (fast early, stable later)
const learnRate = (n) => Math.max(0.12, 0.5 / (1 + n / 15));

// adaptive selection weights
const W_DUE = 1.2;    // retention: overdue review pressure
const W_MATCH = 1.0;  // desirable difficulty: p(correct) near target
const W_WEAK = 0.6;   // push weaker modules
const W_NEW = 0.35;   // mild novelty bonus for unseen items
const TARGET_P = 0.75; // challenging but winnable
const MATCH_SIGMA = 0.18;
const CANDIDATE_CAP = 80; // sample cap so selection stays O(cap), not O(pool)

// Read the persisted per-module ability map without constructing a Scheduler
// (used by the curriculum screen to show mastery). Returns { [moduleId]: {theta,n} }.
export function loadAbilityMap() {
  try {
    const raw = localStorage.getItem(ABILITY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
export const masteryOf = (ability, moduleId) =>
  ability[moduleId] && ability[moduleId].n > 0 ? sigmoid(ability[moduleId].theta) : null;

function safeLoad() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {}; // sandbox / disabled storage
  }
}

function safeSave(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* in-memory only */
  }
}

export class Scheduler {
  constructor(questions) {
    this.questions = questions;
    this.byId = Object.fromEntries(questions.map((q) => [q.qid, q]));
    this.state = safeLoad(); // { qid: {interval, ease, dueAt, reps, lapses, lastGrade} }
    this.accuracy = this._loadAccuracy();
    this.ability = this._loadAbility(); // { moduleId: {theta, n} }
    // seed any new questions as due now
    const now = Date.now();
    for (const q of questions) {
      if (!this.state[q.qid]) {
        this.state[q.qid] = { interval: 0, ease: 2.5, dueAt: now, reps: 0, lapses: 0 };
      }
    }
    this._persist();
  }

  _accKey() { return STORAGE_KEY + '_acc'; }
  _loadAccuracy() {
    try {
      const raw = localStorage.getItem(this._accKey());
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  }
  _loadAbility() { return loadAbilityMap(); }
  _persist() {
    safeSave(this.state);
    try { localStorage.setItem(this._accKey(), JSON.stringify(this.accuracy)); } catch { /* noop */ }
    try { localStorage.setItem(ABILITY_KEY, JSON.stringify(this.ability)); } catch { /* noop */ }
  }

  _theta(moduleId) { return this.ability[moduleId]?.theta ?? 0; }

  // probability this student answers item q correctly, per the Rasch model
  _pCorrect(q) { return sigmoid(this._theta(q.moduleId) - (q.difficulty ?? 0)); }

  // Adaptive selection. Retention first: if anything is due, choose among due
  // items; otherwise choose a learning item from the whole pool. Within the
  // chosen set, rank by a blend of overdue pressure, desirable difficulty
  // (p≈TARGET_P), module weakness and novelty — over a sampled candidate set
  // so cost stays bounded as the pool grows.
  next() {
    const now = Date.now();
    if (!this.questions.length) return null;
    const due = this.questions.filter((q) => this.state[q.qid].dueAt <= now);
    const candidates = due.length ? due : this.questions;
    const sampled = this._sampleCandidates(candidates, CANDIDATE_CAP);

    let best = null, bestScore = -Infinity;
    for (const q of sampled) {
      const s = this._score(q, now);
      if (s > bestScore) { bestScore = s; best = q; }
    }
    return best || candidates[0];
  }

  _sampleCandidates(arr, cap) {
    if (arr.length <= cap) return arr;
    const out = [];
    const seen = new Set();
    while (out.length < cap) {
      const i = Math.floor(Math.random() * arr.length);
      if (!seen.has(i)) { seen.add(i); out.push(arr[i]); }
    }
    return out;
  }

  _score(q, now) {
    const s = this.state[q.qid];
    const p = this._pCorrect(q);
    // desirable difficulty: gaussian peak at TARGET_P
    const match = Math.exp(-((p - TARGET_P) ** 2) / (2 * MATCH_SIGMA * MATCH_SIGMA));
    // weakness: low θ (weak module) => high weight
    const weakness = sigmoid(-this._theta(q.moduleId));
    // retention pressure: only positive once overdue
    const overdue = s.dueAt <= now ? Math.min(3, (now - s.dueAt) / DAY) : -1;
    const dueBonus = overdue >= 0 ? 1 + overdue : 0;
    const novelty = (s.reps === 0 && s.lapses === 0) ? 1 : 0;
    const noise = Math.random() * 0.15; // exploration / tie-break
    return W_DUE * dueBonus + W_MATCH * match + W_WEAK * weakness + W_NEW * novelty + noise;
  }

  // SM-2 scheduling + accuracy bucket for one item (no θ, no persist).
  _applySm2(qid, score) {
    const s = this.state[qid];
    const q = this.byId[qid];
    const correct = score >= 0.6; // partial-credit threshold for "pass"
    const smq = Math.round(score * 5);

    if (correct) {
      s.reps += 1;
      if (s.reps === 1) s.interval = 1;
      else if (s.reps === 2) s.interval = 3;
      else s.interval = Math.round(s.interval * s.ease);
      s.ease = Math.max(1.3, s.ease + (0.1 - (5 - smq) * (0.08 + (5 - smq) * 0.02)));
    } else {
      s.reps = 0;
      s.lapses += 1;
      s.interval = 0; // due again very soon
      s.ease = Math.max(1.3, s.ease - 0.2);
    }
    s.lastGrade = score;
    s.dueAt = Date.now() + Math.max(s.interval, 0) * DAY + (s.interval === 0 ? 30 * 1000 : 0);

    const k = `${q.tier}|${q.outcome}`;
    if (!this.accuracy[k]) this.accuracy[k] = { n: 0, correct: 0 };
    this.accuracy[k].n += 1;
    if (correct) this.accuracy[k].correct += 1;
  }

  // online Rasch update of a module's ability θ from one response.
  _updateTheta(moduleId, score, difficulty) {
    const mod = moduleId || 'unknown';
    if (!this.ability[mod]) this.ability[mod] = { theta: 0, n: 0 };
    const a = this.ability[mod];
    const p = sigmoid(a.theta - (difficulty ?? 0));
    a.theta += learnRate(a.n) * (score - p);
    a.n += 1;
  }

  // grade in [0..1]; quality maps to SM-2 q (0..5)
  grade(qid, score) {
    const q = this.byId[qid];
    this._applySm2(qid, score);
    this._updateTheta(q.moduleId, score, q.difficulty);
    this._persist();
  }

  // Grade a synthesis diagnosis: SM-2 on the overall score, but θ updated per
  // dimension so each underlying module's ability advances independently.
  // dimResults: [{ moduleId, score, difficulty }]
  gradeSynthesis(qid, dimResults) {
    const overall = dimResults.length
      ? dimResults.reduce((a, d) => a + d.score, 0) / dimResults.length
      : 0;
    this._applySm2(qid, overall);
    for (const d of dimResults) this._updateTheta(d.moduleId, d.score, d.difficulty);
    this._updateTheta('synthesis', overall, this.byId[qid]?.difficulty); // composite ability
    this._persist();
  }

  stats() {
    const now = Date.now();
    const total = this.questions.length;
    const seen = this.questions.filter((q) => this.state[q.qid].reps > 0 || this.state[q.qid].lapses > 0).length;
    const dueNow = this.questions.filter((q) => this.state[q.qid].dueAt <= now).length;
    const mastered = this.questions.filter((q) => this.state[q.qid].interval >= 7).length;
    return { total, seen, dueNow, mastered, accuracy: this.accuracy, ability: this.ability };
  }

  // mastery (σθ ∈ 0..1) per module, only where the student has answered. For UI.
  mastery() {
    const out = {};
    for (const [mod, a] of Object.entries(this.ability)) {
      if (a.n > 0) out[mod] = sigmoid(a.theta);
    }
    return out;
  }

  reset() {
    this.state = {};
    this.accuracy = {};
    this.ability = {};
    const now = Date.now();
    for (const q of this.questions) this.state[q.qid] = { interval: 0, ease: 2.5, dueAt: now, reps: 0, lapses: 0 };
    this._persist();
  }
}
