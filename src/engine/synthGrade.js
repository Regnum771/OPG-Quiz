// Grading for the synthesis diagnosis: score one dropdown (a synth-dimension
// spec from curriculum/modules.js) against the tooth's annotated truth.
//
// spec.match:
//   'array_member' — truth is an array (e.g. associated_pathology); correct if chosen ∈ truth
//   'bool_remove'  — truth is boolean removal_recommended; chosen 'remove'/'monitor'
//   (default)      — exact match on the field value
// spec.adjacent — ordinal partial credit (exact = 1, neighbour = 0.5, else 0)

export function gradeSynthDimension(spec, value, tooth) {
  const truth = tooth[spec.field];

  if (spec.match === 'array_member') {
    const arr = Array.isArray(truth) ? truth : [truth];
    return arr.includes(value) ? 1 : 0;
  }
  if (spec.match === 'bool_remove') {
    return (value === 'remove') === !!truth ? 1 : 0;
  }
  if (spec.adjacent) {
    const order = spec.enum.map((e) => e.value);
    const gi = order.indexOf(truth);
    const si = order.indexOf(value);
    if (gi < 0 || si < 0) return value === truth ? 1 : 0;
    const d = Math.abs(gi - si);
    return d === 0 ? 1 : d === 1 ? 0.5 : 0;
  }
  return value === truth ? 1 : 0;
}

// Human-readable correct answer for a dimension (bilingual lookup within enum).
export function correctLabel(spec, tooth, lang) {
  const truth = tooth[spec.field];
  const render = (v) => {
    const e = spec.enum.find((x) => x.value === v);
    return e ? (lang === 'vi' ? e.vi : e.en) : String(v);
  };
  if (spec.match === 'bool_remove') return render(truth ? 'remove' : 'monitor');
  if (spec.match === 'array_member') {
    const arr = Array.isArray(truth) ? truth : [truth];
    return arr.map(render).join(', ');
  }
  return render(truth);
}
