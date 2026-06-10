import React from 'react';
import { moduleById } from '../curriculum/modules.js';
import { tr } from './i18n.js';

// Curriculum home: module cards (status / best score / item count) + entry to
// Revision once anything is completed.
export default function CurriculumMap({ modules, itemCountByModule, mastery = {}, synthCount, lang, onStartTest, onStartRevision }) {
  const completedCount = modules.filter((m) => m.status === 'completed').length;
  const revisionReady = completedCount > 0;

  return (
    <div className="curriculum">
      <div className="panel">
        <div className="panel-head">
          <span>{tr(lang, 'curriculum_title', completedCount, modules.length)}</span>
          <button className="btn primary" disabled={!revisionReady} onClick={onStartRevision}>
            {revisionReady ? tr(lang, 'start_revision') : tr(lang, 'revision_locked')}
          </button>
        </div>

        <div className="synth-meter">{tr(lang, 'synth_meter', synthCount)}</div>

        <div className="module-grid">
          {modules.map((m) => {
            const count = itemCountByModule[m.id] || 0;
            const label = m.label[lang] || m.label.en;
            return (
              <div key={m.id} className={`module-card ${m.status}`}>
                <div className="mc-head">
                  <span className="mc-name">{label}</span>
                  <span className={`mc-status ${m.status}`}>{tr(lang, `status_${m.status}`)}</span>
                </div>

                {m.status === 'locked' && (
                  <div className="mc-req">
                    {tr(lang, 'requires')} {m.prereqs.map((p) => moduleById[p].label[lang] || moduleById[p].label.en).join(', ')}
                  </div>
                )}

                {mastery[m.id] != null && (
                  <div className="mc-mastery" title={tr(lang, 'mastery_title')}>
                    <div className="mc-mastery-bar"><div className="mc-mastery-fill" style={{ width: `${Math.round(mastery[m.id] * 100)}%` }} /></div>
                    <span className="mc-mastery-pct">{Math.round(mastery[m.id] * 100)}%</span>
                  </div>
                )}

                <div className="mc-meta">
                  <span>{tr(lang, 'items', count)}</span>
                  {m.bestScore != null && <span className="mc-best">{tr(lang, 'best', Math.round(m.bestScore * 100))}</span>}
                </div>

                {m.status !== 'locked' && (
                  <button
                    className={`btn ${m.status === 'completed' ? '' : 'primary'} mc-btn`}
                    disabled={count === 0}
                    onClick={() => onStartTest(m.id)}
                  >
                    {count === 0 ? tr(lang, 'no_items') : m.status === 'completed' ? tr(lang, 'retake_test') : tr(lang, 'take_test')}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
