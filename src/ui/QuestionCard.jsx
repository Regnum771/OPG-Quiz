import React, { useState, useEffect } from 'react';
import { gradeSynthDimension, correctLabel } from '../engine/synthGrade.js';
import { tr, tierName } from './i18n.js';

const ICONS = { ok: '✓', bad: '✕' };

// Renders a single question, handles answer + grading UI, returns score via onGraded.
// For synthesis_diagnosis, `dimensions` is the ordered list of unlocked dropdown specs.
export default function QuestionCard({ q, lang, onClickModeChange, clickResult, registerClickHandler, onGraded, onNext, examMode = false, dimensions = [] }) {
  const [selected, setSelected] = useState(null);       // single_select
  const [multiSel, setMultiSel] = useState([]);          // multi_select
  const [matches, setMatches] = useState({});            // matching
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(null);
  const [partIdx, setPartIdx] = useState(0);             // multi_part
  const [partScores, setPartScores] = useState([]);
  const [freeText, setFreeText] = useState('');
  const [synthSel, setSynthSel] = useState({});          // synthesis_diagnosis

  // reset when question changes
  useEffect(() => {
    setSelected(null); setMultiSel([]); setMatches({}); setRevealed(false);
    setScore(null); setPartIdx(0); setPartScores([]); setFreeText('');
    setSynthSel({});
  }, [q.qid]);

  const t = (o) => (lang === 'vi' ? o.vi : o.en);
  const stem = lang === 'vi' ? q.stem_vi : q.stem_en;

  // ---- CLICK_ROI ----
  useEffect(() => {
    if (q.type === 'click_roi') {
      onClickModeChange(true, q.answerRoi);
      registerClickHandler((hit) => {
        if (revealed) return;
        commit(hit ? 1 : 0);
      });
    } else {
      onClickModeChange(false, null);
      registerClickHandler(null);
    }
    return () => onClickModeChange(false, null);
    // eslint-disable-next-line
  }, [q.qid, revealed]);

  function gradeSingle(opts, sel) {
    const correct = opts.find((o) => o.correct)?.value;
    return sel === correct ? 1 : 0;
  }
  function gradeMulti(opts, sel) {
    const correct = new Set(opts.filter((o) => o.correct).map((o) => o.value));
    const chosen = new Set(sel);
    let hit = 0, wrong = 0;
    for (const c of correct) if (chosen.has(c)) hit++;
    for (const c of chosen) if (!correct.has(c)) wrong++;
    const raw = (hit - wrong) / Math.max(correct.size, 1);
    return Math.max(0, Math.min(1, raw));
  }
  function gradeMatch() {
    const keys = Object.keys(q.answer);
    let hit = 0;
    for (const k of keys) if (matches[k] === q.answer[k]) hit++;
    return hit / keys.length;
  }

  // Commit a score. In exam mode: record and advance, no feedback reveal.
  function commit(s) {
    if (examMode) { onGraded(s); onNext(); return; }
    setRevealed(true); setScore(s); onGraded(s);
  }

  function submitSingle() { commit(gradeSingle(q.options, selected)); }
  function submitMulti() { commit(gradeMulti(q.options, multiSel)); }
  function submitMatch() { commit(gradeMatch()); }

  function submitSynthesis(dims) {
    const results = dims.map((spec) => ({
      moduleId: spec.moduleId,
      field: spec.field,
      score: gradeSynthDimension(spec, synthSel[spec.field], q.tooth),
      difficulty: q.difficulty ?? 1.6,
    }));
    const avg = results.length ? results.reduce((a, b) => a + b.score, 0) / results.length : 0;
    setRevealed(true); setScore(avg); onGraded(avg, results); // 2nd arg => per-dimension θ
  }

  // ---- MULTI_PART ----
  function submitPart(part) {
    let s;
    if (part.type === 'single_select') s = gradeSingle(part.options, selected);
    else if (part.type === 'multi_select') s = gradeMulti(part.options, multiSel);
    else s = null; // free_text self-assess handled separately
    if (s != null) {
      const ns = [...partScores, s];
      setPartScores(ns);
      advancePart(ns);
    }
  }
  function submitFreeSelfAssess(val) {
    const ns = [...partScores, val];
    setPartScores(ns);
    advancePart(ns);
  }
  function advancePart(ns) {
    setSelected(null); setMultiSel([]);
    if (partIdx + 1 < q.parts.length) {
      setPartIdx(partIdx + 1);
    } else {
      const gradable = ns.filter((x) => x != null);
      const avg = gradable.length ? gradable.reduce((a, b) => a + b, 0) / gradable.length : 0;
      commit(avg);
    }
  }

  // ===== SYNTHESIS DIAGNOSIS (growing dropdown form) =====
  if (q.type === 'synthesis_diagnosis') {
    // only dimensions the tooth actually carries a value for are gradeable
    const dims = dimensions.filter((d) => {
      const v = q.tooth?.[d.field];
      return v != null && !(Array.isArray(v) && v.length === 0);
    });
    const allChosen = dims.length > 0 && dims.every((d) => synthSel[d.field]);
    if (dims.length === 0) {
      return (
        <div className="qcard">
          <div className="empty">{tr(lang, 'synth_no_data')}</div>
          <div className="actions"><button className="btn primary" onClick={onNext}>{tr(lang, 'next_question')}</button></div>
        </div>
      );
    }
    return (
      <div className="qcard">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <span className="tier-badge"><span className="dot" />{tr(lang, 'synth_title')}</span>
          <span className="outcome-tag">{tr(lang, 'dimensions', dims.length)}</span>
        </div>
        {(q.vignette_en || q.vignette_vi) && (
          <div className="vignette">{lang === 'vi' ? (q.vignette_vi || q.vignette_en) : q.vignette_en}</div>
        )}
        <div className="stem">{stem}</div>

        <div className="synth-form">
          {dims.map((d) => {
            const val = synthSel[d.field] || '';
            let cls = '';
            if (revealed) {
              const sc = gradeSynthDimension(d, val, q.tooth);
              cls = sc >= 1 ? 'correct' : sc > 0 ? 'partial' : 'incorrect';
            }
            return (
              <div key={d.field} className={`synth-row ${cls}`}>
                <label className="synth-label">{t(d.label)}</label>
                <select className="synth-select" value={val} disabled={revealed}
                  onChange={(e) => setSynthSel({ ...synthSel, [d.field]: e.target.value })}>
                  <option value="" disabled>{tr(lang, 'choose')}</option>
                  {d.enum.map((o) => <option key={o.value} value={o.value}>{t(o)}</option>)}
                </select>
                {revealed && cls !== 'correct' && (
                  <span className="synth-truth">→ {correctLabel(d, q.tooth, lang)}</span>
                )}
              </div>
            );
          })}
        </div>

        {!revealed && (
          <div className="actions">
            <button className="btn primary" disabled={!allChosen} onClick={() => submitSynthesis(dims)}>{tr(lang, 'submit_diagnosis')}</button>
          </div>
        )}
        {revealed && (
          <>
            <div className={`feedback ${score >= 0.6 ? 'ok' : 'bad'}`}>
              <div className={`verdict ${score >= 0.6 ? 'ok' : 'bad'}`}>
                {ICONS[score >= 0.6 ? 'ok' : 'bad']} {score >= 0.99 ? tr(lang, 'verdict_full') : score >= 0.6 ? tr(lang, 'verdict_mostly') : tr(lang, 'verdict_review')}
                <span style={{ fontFamily: 'var(--mono)', fontSize: 11, opacity: 0.8 }}>({Math.round(score * 100)}%)</span>
              </div>
              <div className="rationale">{q.rationale}</div>
            </div>
            <div className="actions"><button className="btn primary" onClick={onNext}>{tr(lang, 'next_question')}</button></div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="qcard">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span className="tier-badge"><span className="dot" />{tierName(lang, q.tier)}</span>
      </div>

      {/* ===== MULTI-PART ===== */}
      {q.type === 'multi_part' ? (
        <>
          {(q.vignette_en || q.vignette_vi) && (
            <div className="vignette">{lang === 'vi' ? (q.vignette_vi || q.vignette_en) : q.vignette_en}</div>
          )}
          <div className="part-prog">
            {q.parts.map((_, i) => (
              <div key={i} className={`seg ${i < partIdx ? 'done' : i === partIdx ? 'active' : ''}`} />
            ))}
          </div>
          {!revealed && (() => {
            const part = q.parts[partIdx];
            const pstem = lang === 'vi' ? part.stem_vi : part.stem_en;
            return (
              <>
                <div className="stem">{pstem}</div>
                {part.type === 'single_select' && (
                  <>
                    <div className="options">
                      {part.options.map((o, i) => (
                        <button key={i} className={`opt ${selected === o.value ? 'selected' : ''}`}
                          onClick={() => setSelected(o.value)}>
                          <span className="marker">{String.fromCharCode(65 + i)}</span>
                          <span>{t(o)}</span>
                        </button>
                      ))}
                    </div>
                    <div className="actions">
                      <button className="btn primary" disabled={selected == null} onClick={() => submitPart(part)}>{tr(lang, 'next_short')}</button>
                    </div>
                  </>
                )}
                {part.type === 'multi_select' && (
                  <>
                    <div className="options">
                      {part.options.map((o, i) => {
                        const on = multiSel.includes(o.value);
                        return (
                          <button key={i} className={`opt ${on ? 'selected' : ''}`}
                            onClick={() => setMultiSel(on ? multiSel.filter((v) => v !== o.value) : [...multiSel, o.value])}>
                            <span className="marker">{on ? '✓' : ''}</span><span>{t(o)}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="actions">
                      <button className="btn primary" onClick={() => submitPart(part)}>{tr(lang, 'next_short')}</button>
                    </div>
                  </>
                )}
                {part.type === 'free_text' && (
                  <>
                    <textarea className="free-text" value={freeText} placeholder={tr(lang, 'reasoning_ph')}
                      onChange={(e) => setFreeText(e.target.value)} />
                    {part.model_answer && freeText.length > 0 && (
                      <div className="model-answer"><b>{tr(lang, 'ref_rationale')}</b> {part.model_answer}</div>
                    )}
                    <div className="self-assess">
                      <span style={{ alignSelf: 'center', fontSize: 12, color: 'var(--ink-faint)' }}>{tr(lang, 'self_assess')}</span>
                      <button className="btn" onClick={() => submitFreeSelfAssess(0)}>{tr(lang, 'sa_missed')}</button>
                      <button className="btn" onClick={() => submitFreeSelfAssess(0.6)}>{tr(lang, 'sa_partly')}</button>
                      <button className="btn primary" onClick={() => submitFreeSelfAssess(1)}>{tr(lang, 'sa_gotit')}</button>
                    </div>
                  </>
                )}
              </>
            );
          })()}
        </>
      ) : (
        /* ===== SINGLE-PART TYPES ===== */
        <>
          <div className="stem">{stem}</div>
          {lang === 'en' && q.stem_vi && <div className="stem-vi">{q.stem_vi}</div>}

          {q.type === 'click_roi' && !revealed && (
            <div style={{ color: 'var(--ink-dim)', fontSize: 13, marginTop: 8 }}>
              {tr(lang, 'click_hint')}
            </div>
          )}

          {q.type === 'single_select' && (
            <div className="options">
              {q.options.map((o, i) => {
                let cls = '';
                if (revealed) cls = o.correct ? 'correct' : selected === o.value ? 'incorrect' : '';
                else if (selected === o.value) cls = 'selected';
                return (
                  <button key={i} className={`opt ${cls}`} disabled={revealed}
                    onClick={() => setSelected(o.value)}>
                    <span className="marker">{revealed && o.correct ? '✓' : revealed && selected === o.value ? '✕' : String.fromCharCode(65 + i)}</span>
                    <span>{t(o)}</span>
                    {lang === 'en' && o.vi && <span className="vi">{o.vi}</span>}
                  </button>
                );
              })}
            </div>
          )}

          {q.type === 'multi_select' && (
            <div className="options">
              {q.options.map((o, i) => {
                const on = multiSel.includes(o.value);
                let cls = '';
                if (revealed) cls = o.correct ? 'correct' : on ? 'incorrect' : '';
                else if (on) cls = 'selected';
                return (
                  <button key={i} className={`opt ${cls}`} disabled={revealed}
                    onClick={() => setMultiSel(on ? multiSel.filter((v) => v !== o.value) : [...multiSel, o.value])}>
                    <span className="marker">{(revealed ? o.correct : on) ? '✓' : ''}</span>
                    <span>{t(o)}</span>
                  </button>
                );
              })}
            </div>
          )}

          {q.type === 'matching' && (
            <div style={{ marginTop: 6 }}>
              {q.left.map((l) => {
                let cls = '';
                if (revealed) cls = matches[l.id] === q.answer[l.id] ? 'correct' : 'incorrect';
                return (
                  <div key={l.id} className={`match-row ${cls}`}>
                    <div className="lab">{t(l.label)}</div>
                    <select value={matches[l.id] || ''} disabled={revealed}
                      onChange={(e) => setMatches({ ...matches, [l.id]: e.target.value })}>
                      <option value="" disabled>{tr(lang, 'choose')}</option>
                      {q.right.map((r) => <option key={r.value} value={r.value}>{t(r)}</option>)}
                    </select>
                  </div>
                );
              })}
            </div>
          )}

          {/* submit buttons for single-part */}
          {!revealed && q.type === 'single_select' && (
            <div className="actions"><button className="btn primary" disabled={selected == null} onClick={submitSingle}>{examMode ? tr(lang, 'next_short') : tr(lang, 'check_answer')}</button></div>
          )}
          {!revealed && q.type === 'multi_select' && (
            <div className="actions"><button className="btn primary" disabled={multiSel.length === 0} onClick={submitMulti}>{examMode ? tr(lang, 'next_short') : tr(lang, 'check_answer')}</button></div>
          )}
          {!revealed && q.type === 'matching' && (
            <div className="actions"><button className="btn primary" disabled={Object.keys(matches).length < q.left.length} onClick={submitMatch}>{examMode ? tr(lang, 'next_short') : tr(lang, 'check_answer')}</button></div>
          )}
        </>
      )}

      {/* ===== FEEDBACK ===== */}
      {revealed && (
        <>
          <div className={`feedback ${score >= 0.6 ? 'ok' : 'bad'}`}>
            <div className={`verdict ${score >= 0.6 ? 'ok' : 'bad'}`}>
              {ICONS[score >= 0.6 ? 'ok' : 'bad']} {score >= 0.99 ? tr(lang, 'verdict_correct') : score >= 0.6 ? tr(lang, 'verdict_mostly') : tr(lang, 'verdict_review')}
              {score > 0 && score < 1 && <span style={{ fontFamily: 'var(--mono)', fontSize: 11, opacity: 0.8 }}>({Math.round(score * 100)}%)</span>}
            </div>
            <div className="rationale">{q.rationale}</div>
          </div>
          <div className="actions">
            <button className="btn primary" onClick={onNext}>{tr(lang, 'next_question')}</button>
          </div>
        </>
      )}
    </div>
  );
}
