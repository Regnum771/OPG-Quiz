// Auto-discovers images and their sidecar label files from /src/films/.
// Drop files like:  films/case01.jpg  +  films/case01.json  (label, optional)
// Images with no .json load unlabeled (image-only templates still fire).
//
// Vite's import.meta.glob scans at build time — no manual list to maintain.
// Add a 51st image by dropping two files in the folder; nothing else changes.

const imageModules = import.meta.glob('../films/*.{jpg,jpeg,png,webp}', {
  eager: true, query: '?url', import: 'default',
});
const labelModules = import.meta.glob('../films/*.json', {
  eager: true, import: 'default',
});

// Normalised working canvas — every image is rendered into this box.
// ROIs are stored 0..1 so they are dimension-independent; we scale to this.
export const CANVAS_W = 2444;
export const CANVAS_H = 1292;

function baseName(path) {
  return path.split('/').pop().replace(/\.[^.]+$/, '');
}

// Convert a sidecar label (normalised 0..1 ROIs) into the engine's shape.
function hydrate(id, src, label) {
  if (!label) {
    // unlabeled image — minimal shell so image-only templates can run
    return {
      image_id: id,
      image_src: src,
      native: { w: CANVAS_W, h: CANVAS_H },
      image_meta: { patient_age: null, view: 'panoramic', quality_flags: ['adequate'] },
      structures: [],
      wisdom_teeth: [],
      _unlabeled: true,
    };
  }
  const native = label.native || { w: CANVAS_W, h: CANVAS_H };
  const denorm = (roi) => {
    // accept either {type, norm:[...]} normalised, or raw pixel coords as fallback
    if (roi.norm) {
      if (roi.type === 'bbox') {
        const [x, y, w, h] = roi.norm;
        return { type: 'bbox', coords: [x * CANVAS_W, y * CANVAS_H, w * CANVAS_W, h * CANVAS_H], roi_placeholder: roi.roi_placeholder };
      }
      return { type: 'polygon', points: roi.norm.map(([x, y]) => [x * CANVAS_W, y * CANVAS_H]), roi_placeholder: roi.roi_placeholder };
    }
    return roi; // already pixel coords
  };

  return {
    image_id: label.image_id || id,
    image_src: src,
    native,
    image_meta: label.image_meta || { patient_age: null, view: 'panoramic', quality_flags: ['adequate'] },
    structures: (label.structures || []).map((s) => ({
      ...s,
      label: s.label_override || s.label,
      roi: denorm(s.roi),
    })),
    wisdom_teeth: (label.wisdom_teeth || []).map((t) => ({ ...t, roi: denorm(t.roi) })),
  };
}

const labelsByName = {};
for (const [path, mod] of Object.entries(labelModules)) {
  labelsByName[baseName(path)] = mod;
}

const labeledImages = Object.entries(imageModules)
  .map(([path, url]) => {
    const name = baseName(path);
    return hydrate(name, url, labelsByName[name]);
  })
  .sort((a, b) => a.image_id.localeCompare(b.image_id));

export const IMAGE_WIDTH = CANVAS_W;
export const IMAGE_HEIGHT = CANVAS_H;
export default labeledImages;
