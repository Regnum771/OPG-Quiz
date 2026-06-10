import React, { useMemo, useState, useRef } from 'react';
import QuestionStage from './QuestionStage.jsx';
import { PASS_THRESHOLD } from '../srs/progression.js';
import { tr } from './i18n.js';

export const TEST_SIZE = 8;

// Fisher–Yates sample of up to n items.
function sampleN(arr, n) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

// Runs a fixed exam for one module: no feedback until the end, then a summary.
// `onFinish(score)` is called once and should return { passed, bestScore, unlocked }.
export default function TestRunner({ module, moduleQuestions, imageById, lang, showAll, onFinish, onExit }) {
  const testQs = useMemo(() => sampleN(moduleQuestions, TEST_SIZE), [module.id]);
  const [idx, setIdx] = useState(0);
  const scoresRef = useRef([]);
  const [result, setResult] = useState(null);

  const modLabel = module.label[lang] || module.label.en;

  if (testQs.length === 0) {
    return (
      <div className="panel"><div className="empty">
        {tr(lang, 'test_none', modLabel)}
        <div className="actions" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button className="btn primary" onClick={onExit}>{tr(lang, 'back_curriculum')}</button>
        </div>
      </div></div>
    );
  }

  // ---- summary screen ----
  if (result) {
    const pct = Math.round(result.score * 100);
    return (
      <div className="panel">
        <div className={`test-summary ${result.passed ? 'pass' : 'fail'}`}>
          <div className="ts-score">{pct}%</div>
          <div className="ts-verdict">
            {result.passed
              ? tr(lang, 'test_passed', modLabel)
              : tr(lang, 'test_failed', Math.round(PASS_THRESHOLD * 100))}
          </div>
          <div className="ts-sub">{tr(lang, 'correct_count', result.correct, testQs.length)}</div>
          {result.unlocked.length > 0 && (
            <div className="ts-unlocked">
              {tr(lang, 'unlocked_list', result.unlocked.map((m) => m.label[lang] || m.label.en).join(', '))}
            </div>
          )}
          <div className="actions" style={{ justifyContent: 'center', marginTop: 18 }}>
            <button className="btn primary" onClick={onExit}>{tr(lang, 'back_curriculum')}</button>
          </div>
        </div>
      </div>
    );
  }

  const q = testQs[idx];
  const img = imageById[q.imageId];

  function onGraded(s) { scoresRef.current.push(s); }
  function onNext() {
    const next = idx + 1;
    if (next < testQs.length) {
      setIdx(next);
    } else {
      // exam complete — average and report up
      const all = scoresRef.current;
      const avg = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0;
      const correct = all.filter((x) => x >= 0.6).length;
      const res = onFinish(avg);
      setResult({ score: avg, correct, ...res });
    }
  }

  return (
    <>
      <div className="test-progress">
        <span className="mono-tag">{tr(lang, 'test_label', modLabel)}</span>
        <span className="tp-count">{idx + 1} / {testQs.length}</span>
        <div className="tp-bar"><div className="tp-fill" style={{ width: `${(idx / testQs.length) * 100}%` }} /></div>
      </div>
      <QuestionStage
        q={q}
        img={img}
        lang={lang}
        showAll={showAll}
        examMode
        onGraded={onGraded}
        onNext={onNext}
      />
    </>
  );
}
