import React, { useMemo, useState, useCallback } from 'react';
import './ui/styles.css';
import labeledImages from './data/loadImages.js';
import { generateQuestions } from './engine/generate.js';
import { validateDataset } from './schema/validate.js';
import { Scheduler, loadAbilityMap, masteryOf } from './srs/scheduler.js';
import { Progression } from './srs/progression.js';
import { statusOf } from './curriculum/modules.js';
import { tr } from './ui/i18n.js';
import QuestionStage from './ui/QuestionStage.jsx';
import CurriculumMap from './ui/CurriculumMap.jsx';
import TestRunner from './ui/TestRunner.jsx';

export default function App() {
  const [lang, setLang] = useState('en');
  const [showAll, setShowAll] = useState(false);
  const [, force] = useState(0);
  const rerender = () => force((n) => n + 1);

  // mode: 'home' | 'revision' | { test: moduleId }
  const [mode, setMode] = useState('home');
  // bumped whenever progression changes, to recompute eligibility + scheduler
  const [progVersion, setProgVersion] = useState(0);

  const { questions, issues, itemCountByModule } = useMemo(() => {
    const qs = generateQuestions(labeledImages);
    const counts = {};
    for (const q of qs) counts[q.moduleId] = (counts[q.moduleId] || 0) + 1;
    return { questions: qs, issues: validateDataset(labeledImages), itemCountByModule: counts };
  }, []);

  const progression = useMemo(() => new Progression(), []);
  const imageById = useMemo(
    () => Object.fromEntries(labeledImages.map((i) => [i.image_id, i])), []
  );

  // Revision pool + scheduler — rebuilt whenever module completion changes.
  const revisionScheduler = useMemo(() => {
    const eligible = new Set(progression.revisionModuleIds());
    const pool = questions.filter((q) => eligible.has(q.moduleId));
    return pool.length ? new Scheduler(pool) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progVersion]);

  const [current, setCurrent] = useState(null);

  // ---- test lifecycle ----
  const finishTest = useCallback((moduleId, score) => {
    const before = new Set(progression.completedModuleIds());
    progression.recordTest(moduleId, score);
    const after = new Set(progression.completedModuleIds());
    // modules that flipped locked -> available because of this completion
    const newlyAvailable = progression.modules().filter(
      (m) => statusOf(m.id, after) === 'available' && statusOf(m.id, before) === 'locked'
    );
    setProgVersion((v) => v + 1);
    return {
      passed: score >= 0.8,
      bestScore: score,
      unlocked: newlyAvailable,
    };
  }, [progression]);

  const masthead = (
    <header className="masthead">
      <div className="brand">
        <span className="mono-tag">{tr(lang, 'brand_tag')}</span>
        <h1>OPG <span className="accent">Reader</span></h1>
        <p>{tr(lang, 'brand_sub')}</p>
      </div>
      <div className="top-controls">
        {mode !== 'home' && (
          <button className="lang-toggle" onClick={() => { setMode('home'); setCurrent(null); }}>{tr(lang, 'nav_curriculum')}</button>
        )}
        {/* DEMO ONLY — unlock every module / reset. Remove before real use. */}
        <button className="lang-toggle demo" onClick={() => { progression.completeAll(); setCurrent(null); setProgVersion((v) => v + 1); }}>{tr(lang, 'demo_unlock_all')}</button>
        <button className="lang-toggle demo" onClick={() => { progression.reset(); setCurrent(null); setMode('home'); setProgVersion((v) => v + 1); }}>{tr(lang, 'demo_reset')}</button>
        <button className="lang-toggle" onClick={() => setShowAll((v) => !v)}>
          {showAll ? tr(lang, 'roi_on') : tr(lang, 'roi_off')}
        </button>
        <button className="lang-toggle" onClick={() => setLang((l) => (l === 'en' ? 'vi' : 'en'))}>
          {lang === 'en' ? 'EN' : 'VI'}
        </button>
      </div>
    </header>
  );

  const errCount = issues.filter((i) => i.level === 'error').length;

  // ---------- TEST MODE ----------
  if (mode && mode.test) {
    const mod = progression.modules().find((m) => m.id === mode.test);
    const moduleQuestions = questions.filter((q) => q.moduleId === mode.test);
    return (
      <div className="app">
        {masthead}
        <TestRunner
          module={mod}
          moduleQuestions={moduleQuestions}
          imageById={imageById}
          lang={lang}
          showAll={showAll}
          onFinish={(score) => finishTest(mode.test, score)}
          onExit={() => { setMode('home'); setCurrent(null); }}
        />
      </div>
    );
  }

  // ---------- REVISION MODE ----------
  if (mode === 'revision') {
    if (!revisionScheduler || !current) {
      return (
        <div className="app">
          {masthead}
          <div className="panel"><div className="empty">
            {tr(lang, 'revision_empty')}
          </div></div>
        </div>
      );
    }
    const q = current;
    const img = imageById[q.imageId];
    const stats = revisionScheduler.stats();
    return (
      <div className="app">
        {masthead}
        <div className="revision-bar">
          <div className="stat"><div className="v due">{stats.dueNow}</div><div className="k">{tr(lang, 'stat_due')}</div></div>
          <div className="stat"><div className="v">{stats.seen}</div><div className="k">{tr(lang, 'stat_seen')}</div></div>
          <div className="stat"><div className="v">{stats.mastered}</div><div className="k">{tr(lang, 'stat_mastered')}</div></div>
          <div className="stat"><div className="v">{stats.total}</div><div className="k">{tr(lang, 'stat_pool')}</div></div>
        </div>
        <QuestionStage
          q={q}
          img={img}
          lang={lang}
          showAll={showAll}
          synthDimensions={progression.synthDimensions()}
          onGraded={(s, dimResults) => {
            if (dimResults) revisionScheduler.gradeSynthesis(q.qid, dimResults);
            else revisionScheduler.grade(q.qid, s);
            rerender();
          }}
          onNext={() => setCurrent(revisionScheduler.next())}
        />
        <div className="footer-note">
          {errCount > 0 && (
            <div style={{ color: 'var(--bad)', marginBottom: 8 }}>{tr(lang, 'validation_err', errCount)}</div>
          )}
          {tr(lang, 'footer_revision', stats.total)}
        </div>
      </div>
    );
  }

  // ---------- HOME / CURRICULUM ----------
  const ability = loadAbilityMap();
  const mastery = Object.fromEntries(
    progression.modules().map((m) => [m.id, masteryOf(ability, m.id)])
  );
  return (
    <div className="app">
      {masthead}
      <CurriculumMap
        modules={progression.modules()}
        itemCountByModule={itemCountByModule}
        mastery={mastery}
        synthCount={progression.synthDimensions().length}
        lang={lang}
        onStartTest={(moduleId) => setMode({ test: moduleId })}
        onStartRevision={() => { setCurrent(revisionScheduler ? revisionScheduler.next() : null); setMode('revision'); }}
      />
      <div className="footer-note">
        {errCount > 0 && (
          <div style={{ color: 'var(--bad)', marginBottom: 8 }}>{tr(lang, 'validation_err', errCount)}</div>
        )}
        {tr(lang, 'footer_home', questions.length, labeledImages.filter((i) => !i._unlabeled).length, labeledImages.length)}
      </div>
    </div>
  );
}
