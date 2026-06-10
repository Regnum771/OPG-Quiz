import React, { useRef, useState } from 'react';
import { IMAGE_WIDTH, IMAGE_HEIGHT } from '../data/loadImages.js';
import { tr } from './i18n.js';

// point-in-polygon (ray casting)
function pointInPolygon(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > pt[1] !== yj > pt[1] &&
      pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function bboxToPolygon([x, y, w, h]) {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}

export function roiPolygon(roi) {
  return roi.type === 'bbox' ? bboxToPolygon(roi.coords) : roi.points;
}

function Shape({ roi, className }) {
  if (roi.type === 'bbox') {
    const [x, y, w, h] = roi.coords;
    return <rect x={x} y={y} width={w} height={h} rx={8} className={className} />;
  }
  return <polygon points={roi.points.map((p) => p.join(',')).join(' ')} className={className} />;
}

/**
 * Props:
 *  src, highlight (single roi to emphasise), showAll (bool), allRois ([{roi}]),
 *  clickMode (bool), onRoiClick(point, hit), clickResult ({point, correct})
 *  anyPlaceholder (bool)
 */
export default function ImageCanvas({
  src, highlight, showAll, allRois = [], clickMode, onClickPoint, clickResult, anyPlaceholder, lang = 'en',
}) {
  const ref = useRef(null);
  const [imgOk, setImgOk] = useState(true);

  function handleClick(e) {
    if (!clickMode) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * IMAGE_WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * IMAGE_HEIGHT;
    onClickPoint([x, y]);
  }

  return (
    <div className="canvas-wrap" ref={ref} onClick={handleClick}
         style={{ cursor: clickMode ? 'crosshair' : 'default' }}>
      {imgOk ? (
        <img src={src} alt="Panoramic radiograph" onError={() => setImgOk(false)} />
      ) : (
        // graceful fallback if the file isn't placed yet — keeps coords visible
        <div style={{
          width: '100%', aspectRatio: `${IMAGE_WIDTH}/${IMAGE_HEIGHT}`,
          background: 'repeating-linear-gradient(135deg,#0a1220,#0a1220 22px,#0c1626 22px,#0c1626 44px)',
          display: 'grid', placeItems: 'center', color: '#5d7196',
          fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, textAlign: 'center', padding: 20,
        }}>
          {tr(lang, 'img_missing_1')} <code style={{ color: '#ff9447', margin: '0 5px' }}>src/films/</code><br/>
          {tr(lang, 'img_missing_2')}
        </div>
      )}

      <svg className="roi-svg" viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`} preserveAspectRatio="none">
        {showAll && allRois.map((r, i) => (
          <Shape key={i} roi={r.roi} className="roi-shape ghost" />
        ))}
        {highlight && !clickResult && (
          <Shape roi={highlight} className="roi-shape roi-pulse" />
        )}
        {clickResult && (
          <>
            <Shape roi={clickResult.answerRoi} className={`roi-shape ${clickResult.correct ? 'ok' : 'bad'}`} />
            <circle cx={clickResult.point[0]} cy={clickResult.point[1]} r={11} className="click-marker" />
          </>
        )}
      </svg>

      {clickMode && <div className="canvas-hint">{tr(lang, 'canvas_hint')}</div>}
      {showAll && anyPlaceholder && (
        <div className="placeholder-warn">{tr(lang, 'roi_placeholder_warn')}</div>
      )}
    </div>
  );
}

export { pointInPolygon };
