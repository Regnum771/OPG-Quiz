import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import ImageCanvas, { roiPolygon, pointInPolygon } from './ImageCanvas.jsx';
import QuestionCard from './QuestionCard.jsx';
import { tr } from './i18n.js';

// Shared two-panel stage (radiograph + question) with all the click-to-identify
// plumbing. Used by both Revision and Test. In examMode it suppresses the
// click feedback overlay so a graded test never reveals correctness.
export default function QuestionStage({ q, img, lang, showAll, examMode = false, onGraded, onNext, synthDimensions = [] }) {
  const allRois = useMemo(
    () => [
      ...img.structures.map((s) => ({ roi: s.roi })),
      ...(img.wisdom_teeth || []).map((t) => ({ roi: t.roi })),
    ],
    [img]
  );
  const anyPlaceholder = allRois.some((r) => r.roi.roi_placeholder);

  const [clickMode, setClickMode] = useState(false);
  const answerRoiRef = useRef(null);
  const clickHandlerRef = useRef(null);
  const [clickResult, setClickResult] = useState(null);

  const onClickModeChange = useCallback((on, answerRoi) => {
    setClickMode(on);
    answerRoiRef.current = answerRoi;
    if (!on) setClickResult(null);
  }, []);
  const registerClickHandler = useCallback((fn) => { clickHandlerRef.current = fn; }, []);

  // reset the click overlay whenever the question changes
  useEffect(() => { setClickResult(null); }, [q.qid]);

  function handleClickPoint(point) {
    if (!clickMode || clickResult) return;
    const poly = roiPolygon(answerRoiRef.current);
    const hit = pointInPolygon(point, poly);
    setClickResult({ point, correct: hit, answerRoi: answerRoiRef.current });
    clickHandlerRef.current && clickHandlerRef.current(hit);
  }

  return (
    <div className="workspace">
      <div className="panel">
        <div className="panel-head">
          <span>{tr(lang, 'radiograph')}</span>
        </div>
        <ImageCanvas
          src={img.image_src}
          highlight={current(q)}
          lang={lang}
          showAll={showAll}
          allRois={allRois}
          anyPlaceholder={anyPlaceholder}
          clickMode={clickMode}
          onClickPoint={handleClickPoint}
          clickResult={examMode ? null : clickResult}
        />
      </div>

      <div className="panel">
        <div className="panel-head">
          <span>{tr(lang, 'question')}</span>
        </div>
        <QuestionCard
          key={q.qid}
          q={q}
          lang={lang}
          examMode={examMode}
          dimensions={synthDimensions}
          onClickModeChange={onClickModeChange}
          registerClickHandler={registerClickHandler}
          clickResult={examMode ? null : clickResult}
          onGraded={onGraded}
          onNext={onNext}
        />
      </div>
    </div>
  );
}

const current = (q) => q.highlight || q.roi;
