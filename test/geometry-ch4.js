/* Geometry Chapter 4 teaching data. Keep beside geometry-ch4.html.
   No network or API keys are needed to read lessons or to use "Test yourself": the page makes each
   new question, draws its picture and computes its answer.
   "key" holds grading notes for the online checker. "model" is the short answer shown to the student. */
'use strict';
const GEO_DATA = {
  title: 'Geometry Chapter 4', subtitle: 'Congruent Triangles',
  storeKey: 'geo_ch4_progress_v1', legacyStoreKey: 'geo_ch4_progress_v0', version: 2,
  days: [
    {label: 'Triangles and their angles', topics: ['4-1', '4-2']},
    {label: 'Proving triangles congruent', topics: ['4-3', '4-4', '4-5']},
    {label: 'Isosceles and equilateral triangles', topics: ['4-6']},
    {label: 'Transformations and coordinates', topics: ['4-7', '4-8']}
  ],
  topics: [], workshop: [], reasons: {}, reasonMixups: {}, reasonFinder: [], reasonBank: [],
  quiz: {skills: [], blueprint: []}
};

/* ===== Drawing helper =====
   Every picture in this file is built from points, so a picture always matches its numbers.
   Screen coordinates: x to the right, y down. Angle keys name three points; the middle letter is the corner. */
GEO_DATA._G = (() => {
  const esc = v => String(v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const f = n => Math.round(n * 10) / 10;
  const INK = '#334155', TXT = '#172638', RED = '#b91c1c';
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]], mul = (p, k) => [p[0] * k, p[1] * k];
  const len = p => Math.hypot(p[0], p[1]), unit = p => { const l = len(p) || 1; return [p[0] / l, p[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const text = (p, t, o = {}) => `<text x="${f(p[0])}" y="${f(p[1])}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central" font-size="${o.size || 18}" font-weight="${o.weight || 700}" fill="${o.fill || TXT}">${esc(t)}</text>`;
  const line = (p, q, o = {}) => `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${o.stroke || INK}" stroke-width="${o.w || 3}" stroke-linecap="round"${o.dash ? ' stroke-dasharray="7 6"' : ''}/>`;
  const dot = (p, o = {}) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${o.r || 4.5}" fill="${o.fill || TXT}"/>`;
  const poly = (pts, o = {}) => `<polygon points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${o.fill || 'none'}"${o.opacity ? ` fill-opacity="${o.opacity}"` : ''} stroke="${o.stroke || INK}" stroke-width="${o.w || 3}" stroke-linejoin="round"/>`;
  // direction of the ray v -> p in degrees, counterclockwise from the right (the way the page's highlighter measures)
  const dirDeg = (v, p) => Math.atan2(-(p[1] - v[1]), p[0] - v[0]) * 180 / Math.PI;
  // [corner x, corner y, start degree, end degree, radius] for the angle at v between the rays to p and q
  function wedge(v, p, q, r = 36) { let a = (dirDeg(v, p) + 360) % 360; const b = (dirDeg(v, q) + 360) % 360; let d = (b - a + 360) % 360; if (d > 180) { a = b; d = 360 - d; } return [f(v[0]), f(v[1]), f(a), f(a + d), r]; }
  const angle = (v, p, q) => { const a = unit(sub(p, v)), b = unit(sub(q, v)); return Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) * 180 / Math.PI; };
  const inward = (v, p, q) => unit(add(unit(sub(p, v)), unit(sub(q, v))));
  const onArc = (cx, cy, r, d) => [cx + r * Math.cos(d * Math.PI / 180), cy - r * Math.sin(d * Math.PI / 180)];
  function arcs(v, p, q, n = 1, o = {}) {
    const [cx, cy, d1, d2] = wedge(v, p, q); let s = '';
    for (let i = 0; i < n; i++) { const r = (o.r || 22) + i * 6, a = onArc(cx, cy, r, d1), b = onArc(cx, cy, r, d2); s += `<path d="M${f(a[0])} ${f(a[1])}A${r} ${r} 0 0 0 ${f(b[0])} ${f(b[1])}" fill="none" stroke="${o.stroke || RED}" stroke-width="2.5"/>`; }
    return s;
  }
  function fill(v, p, q, color, r = 34) { const [cx, cy, d1, d2] = wedge(v, p, q), a = onArc(cx, cy, r, d1), b = onArc(cx, cy, r, d2); return `<path d="M${f(cx)} ${f(cy)}L${f(a[0])} ${f(a[1])}A${r} ${r} 0 0 0 ${f(b[0])} ${f(b[1])}Z" fill="${color}"/>`; }
  function ticks(p, q, n = 1, o = {}) {
    const m = mid(p, q), u = unit(sub(q, p)), w = [-u[1], u[0]]; let s = '';
    for (let i = 0; i < n; i++) { const c = add(m, mul(u, (i - (n - 1) / 2) * 7)); s += line(add(c, mul(w, 8)), add(c, mul(w, -8)), {stroke: o.stroke || RED, w: 2.5}); }
    return s;
  }
  function box(v, p, q, s = 15) { const a = add(v, mul(unit(sub(p, v)), s)), b = add(v, mul(unit(sub(q, v)), s)), c = add(a, sub(b, v)); return `<path d="M${f(a[0])} ${f(a[1])}L${f(c[0])} ${f(c[1])}L${f(b[0])} ${f(b[1])}" fill="none" stroke="${RED}" stroke-width="2.5"/>`; }
  function arrow(p, q, o = {}) { const u = unit(sub(q, p)), w = [-u[1], u[0]], h = add(q, mul(u, -11)), a = add(h, mul(w, 6)), b = add(h, mul(w, -6)), c = o.stroke || INK; return line(p, h, {stroke: c, w: o.w || 3}) + `<path d="M${f(q[0])} ${f(q[1])}L${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}Z" fill="${c}"/>`; }

  /* draw(spec) -> svg markup (no <svg> wrapper).
     pts {A:[x,y]}, segs ['AB', ['CD',{dash:true}]], names {A:'A'} ('' hides; default prints the key), nameAt {A:[dx,dy]},
     ticks {AB:1}, arcs {ABC:2}, right ['ACB'], angs {ABC:'35°'} or {ABC:['35°', radius]}, sides {AB:'2x + 7'} or {AB:['22', -1]},
     dots ['M'], under: markup drawn first, extra: markup drawn last. */
  function draw(S) {
    const P = S.pts, keys = Object.keys(P), pt = k => P[k];
    const cen = mul(keys.reduce((a, k) => add(a, P[k]), [0, 0]), 1 / keys.length);
    const nb = {}; for (const k of keys) nb[k] = [];
    const segs = (S.segs || []).map(s => Array.isArray(s) ? s : [s, {}]);
    for (const [s] of segs) { nb[s[0]].push(s[1]); nb[s[1]].push(s[0]); }
    let out = S.under || '';
    for (const [s, o] of segs) out += line(pt(s[0]), pt(s[1]), o);
    for (const [k, n] of Object.entries(S.ticks || {})) out += ticks(pt(k[0]), pt(k[1]), n);
    for (const [k, n] of Object.entries(S.arcs || {})) out += arcs(pt(k[1]), pt(k[0]), pt(k[2]), n);
    for (const k of S.right || []) out += box(pt(k[1]), pt(k[0]), pt(k[2]));
    for (const [k, v] of Object.entries(S.angs || {})) {
      const [t, r0] = Array.isArray(v) ? v : [v], V = pt(k[1]), a = pt(k[0]), b = pt(k[2]), th = angle(V, a, b);
      const r = r0 || Math.max(30, Math.min(84, 15 / Math.sin(th * Math.PI / 360) + 10));   // a narrow angle gets its label farther from the corner, where there is room
      out += text(add(V, mul(inward(V, a, b), r)), t, {size: S.angSize || 17});
    }
    for (const [k, v] of Object.entries(S.sides || {})) {
      const [t, sg] = Array.isArray(v) ? v : [v, 1], a = pt(k[0]), b = pt(k[1]), m = mid(a, b), u = unit(sub(b, a));
      let w = [-u[1], u[0]]; const away = sub(m, cen); if (w[0] * away[0] + w[1] * away[1] < 0) w = mul(w, -1); w = mul(w, sg || 1);
      const off = 13 + String(t).length * 3.4 * Math.abs(w[0]) + 5 * Math.abs(w[1]);
      out += text(add(m, mul(w, off)), t, {size: S.sideSize || 17});
    }
    for (const k of keys) {
      const nm = S.names && k in S.names ? S.names[k] : (S.names === false ? '' : k); if (!nm) continue;
      let d;
      if (S.nameAt && S.nameAt[k]) d = S.nameAt[k];
      else { let v = nb[k].length ? nb[k].map(pt).reduce((a, q) => add(a, unit(sub(q, P[k]))), [0, 0]) : [0, 0]; if (len(v) < .35) v = sub(cen, P[k]); d = mul(unit(v), -18); }
      out += text(add(P[k], d), nm, {size: S.nameSize || 18, fill: (S.nameFill && S.nameFill[k]) || '#0f172a'});
    }
    for (const k of S.dots || []) out += dot(pt(k));
    return out + (S.extra || '');
  }
  const svg = (W, H, desc, body) => `<svg xmlns="http://www.w3.org/2000/svg" class="fit" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(desc)}"><title>${esc(desc)}</title>${body}</svg>`;
  const fig = S => svg(S.W || 360, S.H || 260, S.desc || '', draw(S) + (S.note ? text([(S.W || 360) / 2, (S.H || 260) - 12], S.note, {size: 13, weight: 400, fill: '#475569'}) : ''));

  // Fit points given in math coordinates (y up) into a screen box {x, y, w, h}, keeping the shape.
  function fit(Pm, bx) {
    const xs = Pm.map(p => p[0]), ys = Pm.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min(bx.w / ((x1 - x0) || 1), bx.h / ((y1 - y0) || 1)), ox = bx.x + (bx.w - (x1 - x0) * s) / 2, oy = bx.y + (bx.h - (y1 - y0) * s) / 2;
    return Pm.map(p => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s]);
  }
  // Triangle drawn to scale from its two base angles (degrees). Returns math points [A (left), B (right), C (top)].
  function triAngles(a, b) { const ar = a * Math.PI / 180, br = b * Math.PI / 180, AC = Math.sin(br) / Math.sin(Math.PI - ar - br); return [[0, 0], [1, 0], [AC * Math.cos(ar), AC * Math.sin(ar)]]; }
  // Triangle drawn to scale from its side lengths: a = BC, b = CA, c = AB.
  function triSides(a, b, c) { const A = Math.acos((b * b + c * c - a * a) / (2 * b * c)); return [[0, 0], [c, 0], [b * Math.cos(A), b * Math.sin(A)]]; }
  const flipX = Pm => Pm.map(p => [-p[0], p[1]]);
  const turn = Pm => Pm.map(p => [-p[0], -p[1]]);
  // Highlight helpers for the proof workshop
  const w = (P, k, r) => wedge(P[k[1]], P[k[0]], P[k[2]], r || 36);
  const s = (P, k) => ({seg: [f(P[k[0]][0]), f(P[k[0]][1]), f(P[k[1]][0]), f(P[k[1]][1])]});
  return {esc, f, sub, add, mul, len, unit, mid, text, line, dot, poly, wedge, angle, inward, arcs, fill, ticks, box, arrow, draw, svg, fig, fit, triAngles, triSides, flipX, turn, w, s, INK, TXT, RED};
})();

/* ===== Lessons 4-1 to 4-8: picture, rule, worked example, do one together, say-it questions ===== */
(() => {
  const D = GEO_DATA, G = D._G, {fig, svg, draw, fit, text, line, dot, poly, arrow, fill, triAngles, triSides, flipX} = G;
  const PURPLE = '#6d28d9', BLUE = '#1d4ed8', AMBER = '#b45309', MUTED = '#475569';
  const q = (id, prompt, hint, key, model, extra = {}) => ({id, prompt, hint, key, model: model || key, expectedTerms: [], visual: '', visualText: '', ...extra});
  const tri = (Pm, bx, o = {}) => { const P = fit(Pm, bx); return draw({pts: {A: P[0], B: P[1], C: P[2]}, segs: ['AB', 'BC', 'CA'], names: false, ...o}); };
  const cap = (x, y, name, desc) => text([x, y], name, {size: 15}) + text([x, y + 18], desc, {size: 13, weight: 400, fill: MUTED});

  // ---------- 4-1 ----------
  const v41 = svg(360, 452, 'Triangles sorted by their angles: acute, right, obtuse and equiangular. Then sorted by their sides: scalene, isosceles and equilateral.',
    text([180, 16], 'By angles', {size: 17, fill: PURPLE}) +
    tri(triAngles(65, 60), {x: 35, y: 34, w: 110, h: 70}) + cap(90, 122, 'acute', 'all less than 90°') +
    tri(triAngles(90, 35), {x: 215, y: 34, w: 110, h: 70}, {right: ['BAC']}) + cap(270, 122, 'right', 'one is 90°') +
    tri(triAngles(25, 40), {x: 25, y: 172, w: 130, h: 60}, {angs: {ACB: ['115°', 24]}, angSize: 14}) + cap(90, 252, 'obtuse', 'one is more than 90°') +
    tri(triAngles(60, 60), {x: 215, y: 160, w: 110, h: 76}, {arcs: {BAC: 1, ABC: 1, ACB: 1}}) + cap(270, 252, 'equiangular', 'all three equal') +
    line([20, 290], [340, 290], {stroke: '#cbd5e1', w: 2}) +
    text([180, 310], 'By sides', {size: 17, fill: PURPLE}) +
    tri(triSides(5, 6, 8), {x: 18, y: 334, w: 84, h: 62}) + cap(60, 414, 'scalene', 'no equal sides') +
    tri(triSides(7, 7, 5), {x: 144, y: 328, w: 72, h: 70}, {ticks: {BC: 1, CA: 1}}) + cap(180, 414, 'isosceles', '2 equal sides') +
    tri(triSides(6, 6, 6), {x: 258, y: 330, w: 84, h: 68}, {ticks: {AB: 1, BC: 1, CA: 1}}) + cap(300, 414, 'equilateral', '3 equal sides'));
  const P14 = {R: [95, 50], T: [250, 50], S: [50, 205]};
  const v41d = fig({W: 360, H: 240, pts: P14, segs: ['RT', 'RS', 'ST'], ticks: {RT: 1, RS: 1}, sides: {RT: '2x + 7', RS: '3x − 5', ST: '22'},
    desc: 'Triangle RST. Side RT is 2x plus 7 and side RS is 3x minus 5; both have one tick mark. Side ST is 22.'});
  const P15 = {J: [90, 205], K: [180, 50], L: [270, 205]};
  const v41e = fig({W: 360, H: 250, pts: P15, segs: ['JK', 'KL', 'JL'], ticks: {JK: 1, KL: 1, JL: 1}, sides: {JK: '3x + 6', KL: '4x', JL: '5x − 6'},
    desc: 'Triangle JKL. All three sides have one tick mark. KJ is 3x plus 6, KL is 4x and JL is 5x minus 6.'});
  D.topics.push({
    id: '4-1', title: 'Classifying Triangles',
    rule: [
      'By <b>angles</b>: <b>acute</b> = all three angles are less than 90°. <b>Right</b> = one angle is exactly 90°. <b>Obtuse</b> = one angle is more than 90°. <b>Equiangular</b> = all three angles are equal.',
      'By <b>sides</b>: <b>scalene</b> = no congruent sides. <b>Isosceles</b> = at least two congruent sides. <b>Equilateral</b> = all three sides congruent.',
      '<b>Tick marks</b> show congruent sides. Sides with the same tick mark have equal lengths.',
      'Congruent sides give you an equation: set the two expressions equal. Then solve for x.'
    ],
    visual: v41,
    bridge: 'First name the triangle. Next you will use the fact that its three angles add to 180°.',
    watch: [
      ['Read the marks', 'Triangle RST has a tick mark on RT and a tick mark on RS. So RT and RS are congruent. RT = 2x + 7 and RS = 3x − 5. The third side, ST, is 22.'],
      ['Write the equation', 'Congruent sides have equal lengths: 2x + 7 = 3x − 5.'],
      ['Solve', 'Subtract 2x from both sides: 7 = x − 5. Add 5 to both sides: 12 = x.'],
      ['Find the sides', 'RT = 2(12) + 7 = 31. RS = 3(12) − 5 = 31. They match. ST = 22.'],
      ['Classify', 'Two sides are congruent, so triangle RST is isosceles.']
    ],
    guided: [
      {prompt: 'A triangle has angles of 30°, 110° and 40°. Classify it by its angles.', options: ['acute', 'right', 'obtuse'], correct: 2, why: '110° is more than 90°. One obtuse angle makes an obtuse triangle.'},
      {prompt: 'A triangle has sides of 7, 7 and 10. Classify it by its sides.', options: ['scalene', 'isosceles', 'equilateral'], correct: 1, why: 'Two sides are equal. At least two congruent sides makes it isosceles.'},
      {prompt: 'Two sides have the same tick mark. They measure 2x + 7 and 3x − 5. Which equation is right?', options: ['2x + 7 = 3x − 5', '2x + 7 + 3x − 5 = 180', '2x + 7 = 90'], correct: 0, why: 'Sides with the same tick mark have equal lengths.'}
    ],
    questions: [
      q('4-1-a', 'How do you classify a triangle by its angles? Name the four types.', 'Look at the biggest angle. Is it less than 90°, exactly 90°, or more than 90°?',
        'Acute: all three angles are less than 90°. Right: one angle is exactly 90°. Obtuse: one angle is greater than 90°. Equiangular: all three angles are congruent (each 60°). Accept the four names with a correct description of each.',
        'Acute: all three angles are less than 90°. Right: one angle is 90°. Obtuse: one angle is more than 90°. Equiangular: all three angles are equal.'),
      q('4-1-b', 'How do you classify a triangle by its sides? Name the three types.', 'Count how many sides are congruent.',
        'Scalene: no congruent sides. Isosceles: at least two congruent sides. Equilateral: all three sides congruent.'),
      q('4-1-c', 'A triangle has angles of 30°, 110° and 40°. Classify it by its angles and say why.', 'Find the biggest angle.',
        'Obtuse, because one angle (110°) is greater than 90°.', 'Obtuse. One angle is 110°, and that is more than 90°.'),
      q('4-1-d', 'In triangle RST, the tick marks show that RT and RS are congruent. RT = 2x + 7, RS = 3x − 5 and ST = 22. Find x and the length of each side.', 'Congruent sides have equal lengths. Set the two expressions equal.',
        '2x + 7 = 3x − 5, so x = 12. RT = 2(12) + 7 = 31 and RS = 3(12) − 5 = 31. ST = 22.',
        'RT = RS, so 2x + 7 = 3x − 5. Subtract 2x: 7 = x − 5. Add 5: x = 12. RT = 31, RS = 31 and ST = 22.',
        {visual: v41d, visualText: 'RT and RS each have one tick mark. ST has no tick mark.',
         setup: {prompt: 'What do the tick marks tell you?', options: ['RT = RS', 'RT + RS = 180', 'RT = ST'], correct: 0, explain: 'Sides with the same tick mark have equal lengths.', equation: '2x + 7 = 3x − 5'}}),
      q('4-1-e', 'All three sides of triangle JKL have a tick mark. KJ = 3x + 6, KL = 4x and JL = 5x − 6. Find x and the length of each side.', 'All three sides are equal. Set two of them equal.',
        '3x + 6 = 4x, so x = 6. Each side is 24: 3(6) + 6 = 24, 4(6) = 24 and 5(6) − 6 = 24. The triangle is equilateral.',
        '3x + 6 = 4x, so x = 6. Each side is 24. The triangle is equilateral.',
        {visual: v41e, visualText: 'All three sides have one tick mark.',
         setup: {prompt: 'All three sides are congruent. Which equation can you use?', options: ['3x + 6 = 4x', '3x + 6 + 4x = 180', '3x + 6 = 90'], correct: 0, explain: 'Congruent sides have equal lengths, so set two of them equal.', equation: '3x + 6 = 4x'}})
    ]
  });

  // ---------- 4-2 ----------
  const P42 = {A: [40, 190], B: [225, 190], C: [150, 50], D: [335, 190]};
  const v42 = svg(360, 290, 'Triangle with angles 1, 2 and 3 inside. One side is extended to make exterior angle 4. Angle 4 equals angle 1 plus angle 2.',
    fill(P42.A, P42.B, P42.C, '#ddd6fe', 40) + fill(P42.C, P42.A, P42.B, '#ddd6fe', 40) + fill(P42.B, P42.C, P42.D, '#fde68a', 40) +
    draw({pts: P42, segs: ['AB', 'BC', 'CA', 'BD'], names: false, angs: {BAC: ['1', 26], ACB: ['2', 26], ABC: ['3', 24], CBD: ['4', 24]}}) +
    text([180, 228], 'm∠1 + m∠2 + m∠3 = 180', {size: 17}) +
    text([180, 256], 'm∠4 = m∠1 + m∠2', {size: 17, fill: AMBER}) +
    text([180, 278], '∠1 and ∠2 are the remote interior angles for ∠4.', {size: 12.5, weight: 400, fill: MUTED}));
  // Review-style picture: two lines cross and make two triangles.
  const bow = (() => {
    const X = [0, 0], dl = 195, d1 = 70, r = (d, k) => [k * Math.cos(d * Math.PI / 180), k * Math.sin(d * Math.PI / 180)];
    const XL = 1, XT = XL * Math.sin(35 * Math.PI / 180) / Math.sin(75 * Math.PI / 180), XR = 1.15, XB = XR * Math.sin(28 * Math.PI / 180) / Math.sin(82 * Math.PI / 180);
    const Pm = [r(dl, XL), r(dl - d1, XT), X, r(dl - 180, XR), r(dl - d1 - 180, XB)], P = fit(Pm, {x: 26, y: 26, w: 308, h: 180});
    return {L: P[0], T: P[1], X: P[2], R: P[3], B: P[4]};
  })();
  const v42bow = fig({W: 360, H: 240, pts: bow, segs: ['LT', 'LR', 'TB', 'RB'], names: false,
    angs: {TLX: '35°', LTX: '75°', LXT: ['1', 26], TXR: ['2', 24], XRB: '28°', XBR: '3'},
    desc: 'Two lines cross. The left triangle has angles 35 degrees, 75 degrees and angle 1 at the crossing. Angle 2 is next to angle 1 on a straight line. The right triangle has a 28 degree angle and angle 3.'});
  D.topics.push({
    id: '4-2', title: 'Angles of Triangles',
    rule: [
      '<b>Triangle Angle-Sum Theorem:</b> the three angles of a triangle add to 180°.',
      '<b>Exterior Angle Theorem:</b> an exterior angle equals the sum of the two <b>remote interior angles</b>. Those are the two inside angles that do not touch it.',
      'An exterior angle and the inside angle next to it are on a straight line. They add to 180°.',
      'In a right triangle, the two acute angles add to 90°.',
      'A triangle can have at most one right angle or one obtuse angle.'
    ],
    visual: v42,
    bridge: 'Angle sums find missing measures. Next you will match the parts of two congruent triangles.',
    watch: [
      ['Angle 1', 'The left triangle has angles of 35° and 75°. The three angles add to 180: 35 + 75 + m∠1 = 180. So 110 + m∠1 = 180, and m∠1 = 70.'],
      ['Angle 2', '∠1 and ∠2 sit side by side on a straight line. They add to 180: 70 + m∠2 = 180. So m∠2 = 110.'],
      ['The angle across from ∠1', 'The right triangle has an angle across from ∠1 in the X. Vertical angles are congruent, so that angle is 70° too.'],
      ['Angle 3', 'The right triangle has 70° and 28°: 70 + 28 + m∠3 = 180. So 98 + m∠3 = 180, and m∠3 = 82.'],
      ['Check', 'Left triangle: 35 + 75 + 70 = 180. Right triangle: 70 + 28 + 82 = 180.']
    ],
    guided: [
      {prompt: 'Two angles of a triangle are 50° and 60°. What is the third angle?', options: ['60°', '70°', '110°'], correct: 1, why: '50 + 60 = 110, and 180 − 110 = 70.'},
      {prompt: 'The two remote interior angles are 40° and 75°. What is the exterior angle?', options: ['65°', '115°', '140°'], correct: 1, why: 'An exterior angle equals the sum of its two remote interior angles: 40 + 75 = 115.'},
      {prompt: 'In a right triangle, one acute angle is 38°. What is the other acute angle?', options: ['52°', '62°', '142°'], correct: 0, why: 'The two acute angles of a right triangle add to 90: 90 − 38 = 52.'}
    ],
    questions: [
      q('4-2-a', 'What does the Triangle Angle-Sum Theorem say?', 'What do the three angles add to?',
        'The sum of the measures of the three angles of a triangle is 180°.', 'The three angles of a triangle add to 180°.'),
      q('4-2-b', 'What does the Exterior Angle Theorem say? Which angles are the remote interior angles?', 'Remote means far away. Which two inside angles do not touch the exterior angle?',
        'The measure of an exterior angle of a triangle equals the sum of the measures of its two remote interior angles. The remote interior angles are the two interior angles that are not adjacent to (do not touch) the exterior angle.',
        'An exterior angle equals the sum of the two remote interior angles. The remote interior angles are the two inside angles that do not touch the exterior angle.'),
      q('4-2-c', 'Two angles of a triangle measure 75° and 35°. Find the third angle. Name the theorem.', 'The three angles add to 180°.',
        '70°. 75 + 35 + x = 180, so 110 + x = 180 and x = 70. Triangle Angle-Sum Theorem (also accept Triangle Sum Theorem).',
        '70°. 75 + 35 = 110, and 180 − 110 = 70. This is the Triangle Angle-Sum Theorem.',
        {expectedTerms: ['Triangle Angle-Sum Theorem'], setup: {prompt: 'Which relationship do you use?', options: ['The three angles add to 180', 'The three angles add to 90', 'The three angles are equal'], correct: 0, explain: 'The three angles of a triangle add to 180°.', equation: '75 + 35 + x = 180'}}),
      q('4-2-d', 'A roof support has the shape of an isosceles triangle. Each base angle is 38°. Find x, the angle at the top.', 'Add the two base angles first.',
        '104°. 38 + 38 + x = 180, so 76 + x = 180 and x = 104.', '104°. 38 + 38 = 76, and 180 − 76 = 104.',
        {setup: {prompt: 'Which equation is right?', options: ['38 + 38 + x = 180', '38 + x = 90', '38 + 38 = x'], correct: 0, explain: 'The three angles of a triangle add to 180°.', equation: '38 + 38 + x = 180'}}),
      q('4-2-e', 'An exterior angle of a triangle measures 125°. One remote interior angle is 55°. Find the other remote interior angle.', 'The exterior angle equals the sum of the two remote interior angles.',
        '70°. 125 = 55 + x, so x = 70. Exterior Angle Theorem.', '70°. The exterior angle is the sum: 125 = 55 + x, so x = 70.',
        {setup: {prompt: 'Which equation is right?', options: ['125 = 55 + x', '125 + 55 + x = 180', '125 + x = 90'], correct: 0, explain: 'An exterior angle equals the sum of its two remote interior angles.', equation: '125 = 55 + x'}}),
      q('4-2-f', 'Find m∠1, m∠2 and m∠3 in the picture. Say how you found each one.', 'Start with the left triangle. Its three angles add to 180°.',
        'm∠1 = 70 (35 + 75 + m∠1 = 180, Triangle Angle-Sum Theorem). m∠2 = 110 (∠1 and ∠2 form a linear pair, 180 − 70). m∠3 = 82 (the angle across from ∠1 is 70° by vertical angles, and 70 + 28 + m∠3 = 180).',
        'm∠1 = 70, because 35 + 75 + 70 = 180. m∠2 = 110, because ∠1 and ∠2 are on a straight line. m∠3 = 82, because the angle across from ∠1 is 70°, and 70 + 28 + 82 = 180.',
        {visual: v42bow, visualText: 'Two lines cross. Left triangle: 35°, 75° and ∠1. ∠2 is next to ∠1 on a straight line. Right triangle: the angle across from ∠1, 28° and ∠3.'}),
      q('4-2-g', 'Why can a triangle not have two right angles?', 'What would two right angles add to?',
        'Two right angles add to 180°. The three angles must add to exactly 180°, so the third angle would be 0°, which is impossible.',
        'Two right angles already add to 180°. That leaves 0° for the third angle, so there would be no triangle.')
    ]
  });

  // ---------- 4-3 ----------
  const T1 = fit(triAngles(52, 68), {x: 30, y: 28, w: 116, h: 110}), T2 = fit(flipX(triAngles(52, 68)), {x: 214, y: 28, w: 116, h: 110});
  const colors = {A: PURPLE, B: BLUE, C: AMBER, D: PURPLE, E: BLUE, F: AMBER};
  const v43 = svg(360, 252, 'Triangle ABC and triangle DEF are congruent. A matches D, B matches E and C matches F.',
    draw({pts: {A: T1[0], B: T1[1], C: T1[2]}, segs: ['AB', 'BC', 'CA'], nameFill: colors, ticks: {AB: 1, BC: 2, CA: 3}}) +
    draw({pts: {D: T2[0], E: T2[1], F: T2[2]}, segs: ['DE', 'EF', 'FD'], nameFill: colors, ticks: {DE: 1, EF: 2, FD: 3}}) +
    `<text x="180" y="192" text-anchor="middle" dominant-baseline="central" font-size="20" font-weight="700" fill="#172638">△<tspan fill="${PURPLE}">A</tspan><tspan fill="${BLUE}">B</tspan><tspan fill="${AMBER}">C</tspan> ≅ △<tspan fill="${PURPLE}">D</tspan><tspan fill="${BLUE}">E</tspan><tspan fill="${AMBER}">F</tspan></text>` +
    text([180, 218], 'The letters match in order:', {size: 13.5, weight: 400, fill: MUTED}) + text([180, 238], '1st with 1st, 2nd with 2nd, 3rd with 3rd.', {size: 13.5, weight: 400, fill: MUTED}));
  D.topics.push({
    id: '4-3', title: 'Congruent Triangles',
    rule: [
      'Congruent triangles have the same size and the same shape. All 3 pairs of sides match and all 3 pairs of angles match.',
      'The <b>order of the letters</b> tells you what matches. In △ABC ≅ △DEF: A matches D, B matches E and C matches F.',
      '<b>CPCTC:</b> Corresponding Parts of Congruent Triangles are Congruent. Use it only <b>after</b> you know the triangles are congruent.',
      '<b>Third Angles Theorem:</b> if two angles of one triangle are congruent to two angles of another triangle, then the third angles are congruent too.',
      'Matching parts are equal, so they give you an equation.'
    ],
    visual: v43,
    bridge: 'You can now match parts. Next: shortcuts that prove triangles congruent with only three pairs.',
    watch: [
      ['Read the statement', '△RST ≅ △XYZ. Match the letters in order: R with X, S with Y, T with Z.'],
      ['Match the sides', 'Side RT uses the 1st and 3rd letters. So it matches XZ. RT = x + 21 and XZ = 2x − 14.'],
      ['Solve for x', 'x + 21 = 2x − 14. Subtract x from both sides: 21 = x − 14. Add 14 to both sides: 35 = x.'],
      ['Match the angles', '∠R matches ∠X. m∠R = 4y − 10 and m∠X = 3y + 5, so 4y − 10 = 3y + 5.'],
      ['Solve for y', 'Subtract 3y from both sides: y − 10 = 5. Add 10 to both sides: y = 15.'],
      ['Check', 'RT = 35 + 21 = 56 and XZ = 2(35) − 14 = 56. m∠R = 4(15) − 10 = 50 and m∠X = 3(15) + 5 = 50.']
    ],
    guided: [
      {prompt: '△ABC ≅ △DEF. Which side matches BC?', options: ['DE', 'EF', 'DF'], correct: 1, why: 'B and C are the 2nd and 3rd letters. The 2nd and 3rd letters of DEF are E and F.'},
      {prompt: '△ABC ≅ △DEF. Which angle matches ∠A?', options: ['∠D', '∠E', '∠F'], correct: 0, why: 'A is the 1st letter, so it matches the 1st letter of DEF.'},
      {prompt: 'You already proved △ABC ≅ △DEF. Which reason lets you say AC ≅ DF?', options: ['CPCTC', 'SSS', 'Reflexive Property'], correct: 0, why: 'Matching parts of congruent triangles are congruent. That is CPCTC.'}
    ],
    questions: [
      q('4-3-a', 'What does it mean when two triangles are congruent?', 'Think about their sides and their angles.',
        'They have the same size and shape. All three pairs of corresponding sides are congruent and all three pairs of corresponding angles are congruent.',
        'They are the same size and shape. All three pairs of matching sides and all three pairs of matching angles are congruent.'),
      q('4-3-b', '△ABC ≅ △DEF. Name the side that matches BC and the angle that matches ∠A. How do you know?', 'Use the order of the letters.',
        'EF matches BC, and ∠D matches ∠A. The order of the letters in the congruence statement shows the corresponding parts: A with D, B with E, C with F.',
        'EF matches BC and ∠D matches ∠A. The letters match in order: A with D, B with E, C with F.'),
      q('4-3-c', 'What does CPCTC stand for? When can you use it?', 'You need congruent triangles first.',
        'Corresponding Parts of Congruent Triangles are Congruent. Use it only after the triangles have been proven congruent, to say that a pair of matching sides or angles is congruent.',
        'Corresponding Parts of Congruent Triangles are Congruent. Use it after you prove the triangles congruent.', {expectedTerms: ['CPCTC']}),
      q('4-3-d', '△RST ≅ △XYZ. RT = x + 21 and XZ = 2x − 14. Find x.', 'RT and XZ are matching sides, so they are equal.',
        '35. RT and XZ are corresponding sides, so x + 21 = 2x − 14. Then 21 = x − 14 and x = 35. Both sides are 56.',
        'RT matches XZ, so x + 21 = 2x − 14. Subtract x: 21 = x − 14. Add 14: x = 35.',
        {setup: {prompt: 'Which side matches RT?', options: ['XZ', 'XY', 'YZ'], correct: 0, explain: 'R matches X and T matches Z, so RT matches XZ.', equation: 'x + 21 = 2x − 14'}}),
      q('4-3-e', '△RST ≅ △XYZ. m∠R = 4y − 10 and m∠X = 3y + 5. Find y.', '∠R and ∠X are matching angles, so they are equal.',
        '15. ∠R and ∠X are corresponding angles, so 4y − 10 = 3y + 5. Then y − 10 = 5 and y = 15. Both angles are 50°.',
        '∠R matches ∠X, so 4y − 10 = 3y + 5. Subtract 3y: y − 10 = 5. Add 10: y = 15.',
        {setup: {prompt: 'Which angle matches ∠R?', options: ['∠X', '∠Y', '∠Z'], correct: 0, explain: 'R is the 1st letter of RST and X is the 1st letter of XYZ.', equation: '4y − 10 = 3y + 5'}}),
      q('4-3-f', 'What does the Third Angles Theorem say?', 'Two pairs of angles already match. What about the last pair?',
        'If two angles of one triangle are congruent to two angles of a second triangle, then the third angles of the triangles are congruent.',
        'If two angles of one triangle are congruent to two angles of another triangle, then the third angles are congruent too.')
    ]
  });

  // ---------- 4-4 ----------
  const pair = (y, marks1, marks2, o1 = {}, o2 = {}) => {
    const A = fit(triAngles(50, 72), {x: 26, y, w: 132, h: 92}), B = fit(flipX(triAngles(50, 72)), {x: 202, y, w: 132, h: 92});
    return draw({pts: {A: A[0], B: A[1], C: A[2]}, segs: ['AB', 'BC', 'CA'], names: false, ...marks1, ...o1}) + draw({pts: {A: B[0], B: B[1], C: B[2]}, segs: ['AB', 'BC', 'CA'], names: false, ...marks2, ...o2});
  };
  const v44 = svg(360, 330, 'SSS: three pairs of sides are marked congruent. SAS: two pairs of sides and the angle between them are marked congruent.',
    pair(14, {ticks: {AB: 1, BC: 2, CA: 3}}, {ticks: {AB: 1, BC: 2, CA: 3}}) + text([180, 128], 'SSS: three pairs of sides', {size: 16, fill: PURPLE}) +
    line([20, 152], [340, 152], {stroke: '#cbd5e1', w: 2}) +
    pair(170, {ticks: {AB: 1, CA: 2}, arcs: {BAC: 1}}, {ticks: {AB: 1, CA: 2}, arcs: {BAC: 1}}) + text([180, 284], 'SAS: two sides and the angle between them', {size: 16, fill: PURPLE}) +
    text([180, 308], 'The angle between two sides is the included angle.', {size: 12.5, weight: 400, fill: MUTED}));
  D.topics.push({
    id: '4-4', title: 'Proving Triangles Congruent: SSS, SAS',
    rule: [
      'You do not need all six pairs of parts. Three pairs in the right pattern are enough.',
      '<b>SSS (Side-Side-Side):</b> three pairs of sides are congruent.',
      '<b>SAS (Side-Angle-Side):</b> two pairs of sides and the <b>included angle</b> are congruent. The included angle is the angle <b>between</b> the two sides.',
      'A side that both triangles share is congruent to itself. The reason is the <b>Reflexive Property of Congruence</b>. It gives you one free S.',
      'On a coordinate grid, find the side lengths with the distance formula. If all three pairs are equal, use SSS.'
    ],
    visual: v44,
    bridge: 'SSS and SAS use sides. Next: two shortcuts that use two angles.',
    watch: [
      ['Given', '△KPL is equilateral. JP ≅ MP. ∠JPK ≅ ∠MPL. Prove △JPK ≅ △MPL.'],
      ['First pair of sides', '△KPL is equilateral, so all its sides are congruent. That gives PK ≅ PL. Reason: definition of an equilateral triangle. This is one S.'],
      ['Second pair of sides', 'JP ≅ MP. Reason: Given. This is another S.'],
      ['The angles', '∠JPK ≅ ∠MPL. Reason: Given. This is an A. ∠JPK is between sides JP and PK, so it is the included angle.'],
      ['Name the shortcut', 'Side, Angle, Side, with the angle between the sides. So △JPK ≅ △MPL by SAS.']
    ],
    guided: [
      {prompt: 'In triangle ABC, which angle is between sides AB and BC?', options: ['∠A', '∠B', '∠C'], correct: 1, why: 'AB and BC meet at B. The shared letter is the corner.'},
      {prompt: 'Two triangles share side BD. Which reason says BD ≅ BD?', options: ['Reflexive Property of Congruence', 'Symmetric Property of Congruence', 'CPCTC'], correct: 0, why: 'Anything is congruent to itself. That is the Reflexive Property.'},
      {prompt: 'Marked: two pairs of sides and the angle between them. Which shortcut?', options: ['SSS', 'SAS', 'ASA'], correct: 1, why: 'Side, Angle, Side with the angle between the sides is SAS.'}
    ],
    questions: [
      q('4-4-a', 'What do SSS and SAS stand for? What do you need for each one?', 'S is for side. A is for angle.',
        'SSS is Side-Side-Side: three pairs of congruent sides. SAS is Side-Angle-Side: two pairs of congruent sides and the pair of included angles (the angles between those sides) congruent.',
        'SSS is Side-Side-Side: three pairs of sides are congruent. SAS is Side-Angle-Side: two pairs of sides and the angle between them are congruent.'),
      q('4-4-b', 'What is an included angle? In triangle JPK, which angle is included between sides JP and PK?', 'Find the letter that both sides share.',
        'The included angle is the angle formed by two sides; it is between them. ∠P (∠JPK) is included between JP and PK, because P is the shared endpoint.',
        'The included angle is the angle between two sides. ∠JPK is between JP and PK, because both sides meet at P.'),
      q('4-4-c', 'Two triangles share a side. Which reason lets you say that side is congruent to itself?', 'A thing is congruent to itself.',
        'Reflexive Property of Congruence (accept Reflexive Property).', 'Reflexive Property of Congruence.', {expectedTerms: ['Reflexive Property']}),
      q('4-4-d', 'Two triangles have two pairs of congruent sides. They also have one pair of congruent angles, but the angles are NOT between those sides. Can you use SAS? Why or why not?', 'Where must the angle be for SAS?',
        'No. SAS needs the included angle, the angle between the two sides. Side-Side-Angle (SSA) is not a valid way to prove triangles congruent.',
        'No. For SAS the angle must be between the two sides. If it is not, that is SSA, and SSA does not prove triangles congruent.'),
      q('4-4-e', 'A park is a pentagon. Five sidewalks of equal length go from the corners to a center point X. All the angles at X are equal. How could you prove △ABX ≅ △DCX?', 'Which sides are sidewalks? Which angles are at X?',
        'AX ≅ DX and BX ≅ CX because the sidewalks have equal length. ∠AXB ≅ ∠DXC because all the angles at X are equal. The angle is between the two sides, so the triangles are congruent by SAS.',
        'The sidewalks are equal, so AX ≅ DX and BX ≅ CX. The angles at X are equal, so ∠AXB ≅ ∠DXC. That is Side, Angle, Side with the angle between the sides: SAS.', {expectedTerms: ['SAS']})
    ]
  });

  // ---------- 4-5 ----------
  const v45 = svg(360, 352, 'ASA: two pairs of angles and the side between them are marked. AAS: two pairs of angles and a side that is not between them are marked.',
    pair(14, {arcs: {BAC: 1, ABC: 2}, ticks: {AB: 1}}, {arcs: {BAC: 1, ABC: 2}, ticks: {AB: 1}}) + text([180, 128], 'ASA: two angles and the side between them', {size: 16, fill: PURPLE}) +
    line([20, 152], [340, 152], {stroke: '#cbd5e1', w: 2}) +
    pair(170, {arcs: {BAC: 1, ABC: 2}, ticks: {BC: 1}}, {arcs: {BAC: 1, ABC: 2}, ticks: {BC: 1}}) + text([180, 284], 'AAS: two angles and a side not between them', {size: 16, fill: PURPLE}) +
    text([180, 310], 'Not valid: AAA and SSA.', {size: 15, fill: '#b91c1c'}) +
    text([180, 332], 'AAA gives the same shape, but maybe a different size.', {size: 12.5, weight: 400, fill: MUTED}));
  const P55 = {P: [180, 34], R: [62, 214], S: [298, 214], Q: [180, 214]};
  const v45e = fig({W: 360, H: 250, pts: P55, segs: ['PR', 'PS', 'RS', 'PQ'], desc: 'Triangle RPS with segment PQ from the top vertex P down to Q on side RS.'});
  D.topics.push({
    id: '4-5', title: 'Proving Triangles Congruent: ASA, AAS',
    rule: [
      '<b>ASA (Angle-Side-Angle):</b> two pairs of angles and the <b>included side</b> are congruent. The included side is the side <b>between</b> the two angles.',
      '<b>AAS (Angle-Angle-Side):</b> two pairs of angles and a side that is <b>not between</b> them are congruent.',
      'Free parts to look for in a picture: a <b>shared side</b> (Reflexive Property), <b>vertical angles</b> in an X (Vertical Angles Theorem), and <b>alternate interior angles</b> when lines are parallel.',
      '<b>These do not work:</b> AAA and SSA. For SSA, the angle is not between the two sides.',
      'A <b>flow proof</b> shows the same steps in boxes joined by arrows. Each box has a statement, with its reason under it. In “Practice a proof,” open “I need help” to see any proof as a flow proof.'
    ],
    visual: v45,
    bridge: 'You now have four shortcuts: SSS, SAS, ASA and AAS. Next: triangles with two equal sides.',
    watch: [
      ['Given', 'Segment PQ bisects ∠RPS. ∠R ≅ ∠S. Prove △RPQ ≅ △SPQ.'],
      ['Use the bisector', 'A bisector cuts an angle into two congruent angles. So ∠RPQ ≅ ∠SPQ. Reason: Definition of an Angle Bisector. This is one A.'],
      ['Second pair of angles', '∠R ≅ ∠S. Reason: Given. This is another A.'],
      ['Find a side', 'Both triangles share side PQ. So PQ ≅ PQ. Reason: Reflexive Property of Congruence. This is an S.'],
      ['Name the shortcut', 'Side PQ is not between the two marked angles in each triangle. Angle, Angle, Side. So △RPQ ≅ △SPQ by AAS.']
    ],
    guided: [
      {prompt: 'In triangle ABC, which side is between ∠A and ∠B?', options: ['AB', 'BC', 'AC'], correct: 0, why: 'The side between two angles joins their two corners: A and B.'},
      {prompt: 'Two pairs of angles and the side between them are congruent. Which shortcut?', options: ['ASA', 'AAS', 'SAS'], correct: 0, why: 'Angle, Side, Angle with the side between the angles is ASA.'},
      {prompt: 'Which one is NOT a valid shortcut?', options: ['AAS', 'SSS', 'SSA'], correct: 2, why: 'In SSA the angle is not between the two sides. It does not prove triangles congruent.'},
      {prompt: 'Two lines cross and make an X. What is true about the angles across from each other?', options: ['They are congruent', 'They add to 180°', 'They add to 90°'], correct: 0, why: 'Vertical angles are congruent. That is the Vertical Angles Theorem.'}
    ],
    questions: [
      q('4-5-a', 'What is the difference between ASA and AAS?', 'Both use two angles and one side. Where is the side?',
        'Both use two pairs of congruent angles and one pair of congruent sides. In ASA the side is the included side, between the two angles. In AAS the side is not between the two angles.',
        'Both use two angles and one side. In ASA the side is between the two angles. In AAS the side is not between them.'),
      q('4-5-b', 'What is an included side? In triangle ABC, which side is included between ∠A and ∠B?', 'It joins the two corners.',
        'The included side is the side between two angles; it joins their vertices. Side AB is included between ∠A and ∠B.',
        'The included side is the side between two angles. Side AB is between ∠A and ∠B.'),
      q('4-5-c', 'Why does AAA (three pairs of congruent angles) not prove triangles congruent?', 'Think of a small triangle and a big triangle with the same shape.',
        'Triangles with the same three angles have the same shape but can have different sizes. Example: a small and a large equilateral triangle both have three 60° angles.',
        'Same angles means the same shape, but the size can be different. A small and a big equilateral triangle both have three 60° angles.'),
      q('4-5-d', 'Name three things to look for in a picture that give you a congruent pair that is not in the Given.', 'A side both triangles use. Angles in an X. Parallel lines.',
        'A shared side (Reflexive Property of Congruence), vertical angles (Vertical Angles Theorem), and alternate interior angles when lines are parallel (Alternate Interior Angles Theorem). Also accept: all right angles are congruent; a midpoint or bisector gives congruent parts.',
        'A shared side (Reflexive Property). Vertical angles in an X (Vertical Angles Theorem). Alternate interior angles when lines are parallel.'),
      q('4-5-e', 'Segment PQ bisects ∠RPS, and ∠R ≅ ∠S. Explain why △RPQ ≅ △SPQ.', 'Find two pairs of angles and one pair of sides.',
        '∠RPQ ≅ ∠SPQ by the Definition of an Angle Bisector. ∠R ≅ ∠S is given. PQ ≅ PQ by the Reflexive Property of Congruence. Two pairs of angles and a non-included side: AAS.',
        'PQ bisects ∠RPS, so ∠RPQ ≅ ∠SPQ. ∠R ≅ ∠S is given. PQ ≅ PQ by the Reflexive Property. That is Angle, Angle, Side: AAS.',
        {expectedTerms: ['AAS'], visual: v45e, visualText: 'PQ goes from the top corner P to point Q on side RS. Both small triangles share PQ.'})
    ]
  });

  // ---------- 4-6 ----------
  const P46 = {A: [70, 206], B: [290, 206], C: [180, 46]};
  const v46 = svg(360, 268, 'An isosceles triangle. The two congruent sides are the legs. The angle between the legs is the vertex angle. The two angles on the base are the base angles, and they are congruent.',
    fill(P46.A, P46.B, P46.C, '#ddd6fe', 38) + fill(P46.B, P46.A, P46.C, '#ddd6fe', 38) + fill(P46.C, P46.A, P46.B, '#fde68a', 34) +
    draw({pts: P46, segs: ['AB', 'BC', 'CA'], names: false, ticks: {CA: 1, BC: 1}}) +
    text([180, 22], 'vertex angle', {size: 15, fill: AMBER}) + text([86, 118], 'leg', {size: 15}) + text([274, 118], 'leg', {size: 15}) +
    text([180, 226], 'base', {size: 15}) + text([62, 234], 'base angle', {size: 14, fill: PURPLE}) + text([298, 234], 'base angle', {size: 14, fill: PURPLE}) +
    text([180, 256], 'The two base angles are congruent.', {size: 13, weight: 400, fill: MUTED}));
  const P66 = {A: [58, 196], C: [302, 196], B: [180, 78]};
  const v46c = fig({W: 360, H: 236, pts: P66, segs: ['AB', 'BC', 'AC'], ticks: {AB: 1, BC: 1}, angs: {BAC: '44°'}, sides: {BC: '12'},
    desc: 'Triangle ABC. Sides AB and BC each have one tick mark. Angle A is 44 degrees. Side BC is 12.'});
  D.topics.push({
    id: '4-6', title: 'Isosceles and Equilateral Triangles',
    rule: [
      'In an isosceles triangle the two congruent sides are the <b>legs</b>. The angle between the legs is the <b>vertex angle</b>. The other two angles are the <b>base angles</b>.',
      '<b>Isosceles Triangle Theorem:</b> if two sides of a triangle are congruent, then the angles across from those sides are congruent. So the base angles are congruent.',
      '<b>Converse:</b> if two angles of a triangle are congruent, then the sides across from those angles are congruent.',
      'A triangle is <b>equilateral</b> exactly when it is <b>equiangular</b>. Each angle of an equilateral triangle is 60°.',
      'Useful equation: vertex angle + base angle + base angle = 180.'
    ],
    visual: v46,
    bridge: 'Equal sides give equal angles. Next: moving a triangle without changing it.',
    watch: [
      ['Read the marks', 'Triangle ABC has tick marks on AB and BC, so AB ≅ BC. m∠A = 44 and BC = 12.'],
      ['Base angles', '∠C is across from side AB. ∠A is across from side BC. Those sides are congruent, so ∠A ≅ ∠C. Reason: Isosceles Triangle Theorem. So m∠C = 44.'],
      ['Write the equation', 'The three angles add to 180: 44 + m∠B + 44 = 180.'],
      ['Solve', '88 + m∠B = 180. Subtract 88 from both sides: m∠B = 92.'],
      ['Find AB', 'AB ≅ BC and BC = 12, so AB = 12.']
    ],
    guided: [
      {prompt: 'An isosceles triangle has a vertex angle of 40°. What is each base angle?', options: ['40°', '70°', '140°'], correct: 1, why: '180 − 40 = 140 for both base angles together. 140 ÷ 2 = 70.'},
      {prompt: 'One base angle of an isosceles triangle is 52°. What is the other base angle?', options: ['52°', '76°', '128°'], correct: 0, why: 'Base angles of an isosceles triangle are congruent.'},
      {prompt: 'What is each angle of an equilateral triangle?', options: ['45°', '60°', '90°'], correct: 1, why: 'The three angles are equal, and 180 ÷ 3 = 60.'}
    ],
    questions: [
      q('4-6-a', 'What does the Isosceles Triangle Theorem say?', 'Two sides are congruent. What does that tell you about angles?',
        'If two sides of a triangle are congruent, then the angles opposite those sides are congruent. (The base angles of an isosceles triangle are congruent.) Also accept the name Base Angles Theorem.',
        'If two sides of a triangle are congruent, then the angles across from those sides are congruent.'),
      q('4-6-b', 'In an isosceles triangle, what are the legs, the vertex angle and the base angles?', 'The legs are the two equal sides.',
        'The legs are the two congruent sides. The vertex angle is the angle formed by the legs. The base angles are the two angles on the base; they are opposite the legs and are congruent.',
        'The legs are the two congruent sides. The vertex angle is between the legs. The base angles are the other two angles, and they are congruent.'),
      q('4-6-c', 'Triangle ABC has AB ≅ BC. m∠A = 44. Find m∠C and m∠B.', 'The congruent angles are across from the congruent sides.',
        'm∠C = 44, because base angles are congruent (Isosceles Triangle Theorem). m∠B = 92, because 44 + 44 + m∠B = 180.',
        'm∠C = 44, because the base angles are congruent. Then 44 + 44 + m∠B = 180, so m∠B = 92.',
        {visual: v46c, visualText: 'AB and BC have tick marks. ∠A is 44°. BC is 12.',
         setup: {prompt: 'AB ≅ BC. Which angles are congruent?', options: ['∠A and ∠C', '∠A and ∠B', '∠B and ∠C'], correct: 0, explain: 'The congruent angles are across from the congruent sides. ∠C is across from AB, and ∠A is across from BC.', equation: '44 + m∠B + 44 = 180'}}),
      q('4-6-d', 'An isosceles triangle has two sides of length 12. One base angle is 52°. Find the vertex angle.', 'The other base angle is the same.',
        '76°. The other base angle is also 52°. 52 + 52 + v = 180, so 104 + v = 180 and v = 76.', '76°. Both base angles are 52°. 52 + 52 = 104, and 180 − 104 = 76.',
        {setup: {prompt: 'Which equation is right?', options: ['52 + 52 + v = 180', '52 + v = 180', '52 + v = 90'], correct: 0, explain: 'Both base angles are 52°, and the three angles add to 180°.', equation: '52 + 52 + v = 180'}}),
      q('4-6-e', 'What is the measure of each angle of an equilateral triangle? Why?', 'The three angles are equal.',
        '60°. An equilateral triangle is also equiangular, so the three angles are equal, and 180 ÷ 3 = 60.', '60°. The three angles are equal, and 180 ÷ 3 = 60.'),
      q('4-6-f', 'The support bar on an easel forms an isosceles triangle with the two front legs. The vertex angle is 25°. Find each base angle.', 'Subtract the vertex angle from 180. Then split the rest in two.',
        '77.5°. 180 − 25 = 155, and 155 ÷ 2 = 77.5.', '77.5°. 180 − 25 = 155 for both base angles together, and 155 ÷ 2 = 77.5.')
    ]
  });

  // ---------- 4-7 ----------
  const small = (pts, o = {}) => poly(pts, {stroke: o.stroke || '#15803d', fill: o.fill || '#bbf7d0', opacity: .7, w: 2.5});
  const v47 = svg(360, 196, 'Three ways to move a triangle. Reflection is a flip over a line. Translation is a slide. Rotation is a turn around a point.',
    // reflection
    small([[20, 110], [50, 110], [20, 50]]) + line([60, 30], [60, 130], {dash: true, stroke: '#64748b', w: 2}) + small([[100, 110], [70, 110], [100, 50]], {stroke: BLUE, fill: '#bfdbfe'}) +
    text([60, 152], 'reflection', {size: 15}) + text([60, 172], 'flip', {size: 14, weight: 400, fill: MUTED}) +
    // translation
    small([[135, 120], [165, 120], [135, 70]]) + small([[185, 90], [215, 90], [185, 40]], {stroke: BLUE, fill: '#bfdbfe'}) + arrow([152, 100], [196, 73], {stroke: '#64748b', w: 2}) +
    text([180, 152], 'translation', {size: 15}) + text([180, 172], 'slide', {size: 14, weight: 400, fill: MUTED}) +
    // rotation
    small([[312, 96], [344, 96], [312, 46]]) + small([[296, 96], [296, 64], [246, 96]], {stroke: BLUE, fill: '#bfdbfe'}) + dot([304, 104], {r: 4.5}) +
    `<path d="M338 70A48 48 0 0 0 270 70" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="5 4"/><path d="M270 70l1 -9M270 70l9 0" fill="none" stroke="#64748b" stroke-width="2"/>` +
    text([300, 152], 'rotation', {size: 15}) + text([300, 172], 'turn', {size: 14, weight: 400, fill: MUTED}));
  D.topics.push({
    id: '4-7', title: 'Congruence Transformations',
    rule: [
      'A <b>congruence transformation</b> moves a figure but keeps its size and shape. The starting figure is the <b>preimage</b>. The moved figure is the <b>image</b>.',
      '<b>Reflection = flip</b> over a line. The image is a mirror image.',
      '<b>Translation = slide.</b> Every point moves the same distance in the same direction.',
      '<b>Rotation = turn</b> around a fixed point.',
      'To <b>verify</b> on a coordinate grid: find all the side lengths with the distance formula. If the three pairs match, the triangles are congruent by SSS.'
    ],
    visual: v47,
    bridge: 'Slides, flips and turns keep triangles congruent. Last: proofs that use coordinates.',
    watch: [
      ['Given', 'Triangle CDF has C(1, −3), D(−1, 1) and F(−4, −4). Triangle RST has R(4, 1), S(2, 5) and T(−1, 0).'],
      ['Compare one pair of points', 'C(1, −3) moves to R(4, 1). The x-value goes up by 3. The y-value goes up by 4.'],
      ['Check the other points', 'D(−1, 1) moves to S(2, 5): right 3, up 4. F(−4, −4) moves to T(−1, 0): right 3, up 4.'],
      ['Name it', 'Every point moves the same distance in the same direction. That is a slide, so it is a translation.'],
      ['Verify with lengths', 'RS = √20 and CD = √20. TS = √34 and DF = √34. RT = √26 and CF = √26. All three pairs match, so △RST ≅ △CDF by SSS.']
    ],
    guided: [
      {prompt: 'The image is a mirror image of the preimage. Which transformation?', options: ['reflection', 'translation', 'rotation'], correct: 0, why: 'A mirror image comes from a flip. A flip is a reflection.'},
      {prompt: 'Every point moves 3 units right and 4 units up. Which transformation?', options: ['reflection', 'translation', 'rotation'], correct: 1, why: 'Same distance and same direction for every point is a slide. A slide is a translation.'},
      {prompt: 'Both triangles have sides √20, √34 and √26. Which shortcut proves them congruent?', options: ['SSS', 'SAS', 'ASA'], correct: 0, why: 'Three pairs of equal sides is SSS.'}
    ],
    questions: [
      q('4-7-a', 'Name the three kinds of congruence transformations. Describe each one in a few words.', 'Flip, slide, turn.',
        'Reflection: a flip over a line. Translation: a slide; every point moves the same distance in the same direction. Rotation: a turn around a fixed point.',
        'Reflection is a flip over a line. Translation is a slide. Rotation is a turn around a point.'),
      q('4-7-b', 'Triangle CDF has C(1, −3), D(−1, 1) and F(−4, −4). Triangle RST has R(4, 1), S(2, 5) and T(−1, 0). What kind of transformation moves △CDF to △RST? How do you know?', 'Compare C with R. How far does it move right? How far up?',
        'A translation. Every vertex moves 3 units right and 4 units up: C to R, D to S, F to T.', 'A translation. Each point moves 3 right and 4 up.'),
      q('4-7-c', 'Triangle MNO has M(−1, 1), N(−2, 3) and O(−3, −1). Triangle ABC has A(1, 1), B(2, 3) and C(3, −1). What kind of transformation is it?', 'Look at the x-values. What changed?',
        'A reflection in the y-axis. Each x-coordinate changes sign and each y-coordinate stays the same.', 'A reflection in the y-axis. Each x-value changes sign, and each y-value stays the same.'),
      q('4-7-d', 'How can you verify that a transformation on the coordinate plane is a congruence transformation?', 'Which formula finds side lengths? Which shortcut uses three sides?',
        'Find the lengths of all the sides of both triangles with the distance formula. If the three pairs of corresponding sides have equal lengths, the triangles are congruent by SSS.',
        'Use the distance formula to find all the side lengths. If the three pairs of sides are equal, the triangles are congruent by SSS.'),
      q('4-7-e', 'Triangle ABC has A(0, 0), B(0, 5) and C(3, 5). Triangle EDC has E(6, 0), D(6, 5) and C(3, 5). Name the transformation from △ABC to △EDC.', 'Point C does not move. A and B jump to the other side of C.',
        'A reflection. The line of reflection is the vertical line x = 3, which passes through C. A maps to E, B maps to D, and C stays.',
        'A reflection. The triangle flips over the vertical line through C.')
    ]
  });

  // ---------- 4-8 ----------
  const O = [64, 236], ax = (x, y) => [O[0] + x * 100, O[1] - y * 100];
  const v48 = svg(360, 290, 'A right isosceles triangle on the coordinate plane with C at the origin, A at zero comma 2a on the y-axis and B at 2a comma zero on the x-axis. M at a comma a is the midpoint of AB.',
    arrow([O[0] - 24, O[1]], [338, O[1]], {stroke: '#64748b', w: 2}) + arrow([O[0], O[1] + 24], [O[0], 16], {stroke: '#64748b', w: 2}) +
    text([346, O[1] + 14], 'x', {size: 14, weight: 400}) + text([O[0] - 14, 14], 'y', {size: 14, weight: 400}) +
    poly([ax(0, 0), ax(2, 0), ax(0, 2)], {fill: '#ede9fe', opacity: .8}) + line(ax(0, 0), ax(1, 1), {dash: true, stroke: AMBER}) +
    dot(ax(0, 0)) + dot(ax(2, 0)) + dot(ax(0, 2)) + dot(ax(1, 1), {fill: AMBER}) +
    text([O[0] + 26, O[1] + 20], 'C(0, 0)', {size: 15}) + text(add(ax(2, 0), [0, 20]), 'B(2a, 0)', {size: 15}) + text(add(ax(0, 2), [52, -2]), 'A(0, 2a)', {size: 15}) + text(add(ax(1, 1), [46, -8]), 'M(a, a)', {size: 15, fill: AMBER}));
  function add(p, q) { return [p[0] + q[0], p[1] + q[1]]; }
  D.topics.push({
    id: '4-8', title: 'Triangles and Coordinate Proof',
    rule: [
      'A <b>coordinate proof</b> uses a figure on the coordinate plane and algebra to prove a geometry fact.',
      'Place the figure to make the work easy: put one corner at the <b>origin (0, 0)</b> and put at least one side on an <b>axis</b>.',
      'Keep the figure in the first quadrant if you can. Use letters like a and b for lengths you do not know. Using 2a makes midpoints simple.',
      '<b>Distance formula</b> finds a length. <b>Midpoint formula</b> finds the middle of a segment. <b>Slope formula</b> finds steepness.',
      'Parallel lines have equal slopes. Perpendicular lines have slopes that multiply to −1.'
    ],
    visual: v48,
    bridge: 'Coordinates turn a geometry fact into algebra you can check.',
    watch: [
      ['Given', '△ABC is a right isosceles triangle with hypotenuse AB. M is the midpoint of AB. Prove that CM is perpendicular to AB.'],
      ['Place the triangle', 'Put the right angle C at the origin (0, 0). Put the legs on the axes. The legs are equal, so use A(0, 2a) and B(2a, 0).'],
      ['Find the midpoint', 'M is the midpoint of AB. Average the x-values: (0 + 2a) ÷ 2 = a. Average the y-values: (2a + 0) ÷ 2 = a. So M is (a, a).'],
      ['Slope of CM', 'From C(0, 0) to M(a, a): rise a, run a. Slope = a ÷ a = 1.'],
      ['Slope of AB', 'From A(0, 2a) to B(2a, 0): rise −2a, run 2a. Slope = −2a ÷ 2a = −1.'],
      ['Conclude', '1 × (−1) = −1. Slopes that multiply to −1 belong to perpendicular lines. So CM is perpendicular to AB.']
    ],
    guided: [
      {prompt: 'Where is a good place to put one corner of the figure?', options: ['At the origin (0, 0)', 'At (5, 7)', 'Anywhere in the third quadrant'], correct: 0, why: 'Zeros make the algebra simple.'},
      {prompt: 'A right triangle has legs a and 2a, with the right angle at the origin and the legs on the axes. Which could be the other two corners?', options: ['(a, 0) and (0, 2a)', '(a, 2a) and (2a, a)', '(a, a) and (2a, 2a)'], correct: 0, why: 'One leg goes along the x-axis to (a, 0). The other goes up the y-axis to (0, 2a).'},
      {prompt: 'A is (0, 2a) and B is (2a, 0). What is the midpoint of AB?', options: ['(a, a)', '(2a, 2a)', '(0, 0)'], correct: 0, why: 'Average the x-values: (0 + 2a) ÷ 2 = a. Average the y-values: (2a + 0) ÷ 2 = a.'}
    ],
    questions: [
      q('4-8-a', 'What is a coordinate proof?', 'It uses a grid and algebra.',
        'A proof that uses figures in the coordinate plane and algebra to prove geometric concepts.', 'A proof that uses a figure on the coordinate plane and algebra to prove a geometry fact.'),
      q('4-8-b', 'Give two good rules for placing a triangle on the coordinate plane.', 'Where do you put one corner? Where do you put one side?',
        'Use the origin as a vertex. Place at least one side on an axis. Keep the figure in the first quadrant if possible. Use coordinates that make the computations simple. Any two of these are correct.',
        'Put one corner at the origin. Put at least one side on an axis.'),
      q('4-8-c', 'Position a right triangle with legs of length a and 2a so that the right angle is at the origin. Give the three corners.', 'Put one leg on the x-axis and one leg on the y-axis.',
        '(0, 0), (a, 0) and (0, 2a). Also correct: (0, 0), (2a, 0) and (0, a).', '(0, 0), (a, 0) and (0, 2a).'),
      q('4-8-d', 'Isosceles triangle WXY has base WY of length 2a and height h. Give coordinates for W, Y and X.', 'Put W at the origin and WY on the x-axis. X is above the middle of the base.',
        'W(0, 0), Y(2a, 0) and X(a, h). X is above the midpoint of the base.', 'W(0, 0), Y(2a, 0) and X(a, h).'),
      q('4-8-e', 'How do slopes show that two segments are perpendicular?', 'Multiply the two slopes.',
        'The slopes multiply to −1 (they are opposite reciprocals). A vertical segment and a horizontal segment are also perpendicular.', 'Their slopes multiply to −1.')
    ]
  });
  // Move the correct choice around so it is not always first.
  let turnBy = 0;
  const rotate = (o, key) => { const k = turnBy++ % o.options.length, right = o.options[o[key]]; o.options = [...o.options.slice(k), ...o.options.slice(0, k)]; o[key] = o.options.indexOf(right); };
  for (const t of D.topics) { for (const qq of t.questions) if (qq.setup) rotate(qq.setup, 'correct'); if (t.guided.every(g => g.correct === 0)) t.guided.forEach(g => rotate(g, 'correct')); }
  if (typeof window !== 'undefined') window.GEO_DATA = GEO_DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = GEO_DATA;
})();

/* ===== Test yourself: question makers =====
   Each skill has make(), which returns one new question: new numbers or letters, a picture drawn from those
   numbers, the answer computed here, and the worked steps. Nothing in a question comes from the AI.
   kind 'mc': options + answer (index). kind 'blanks': lines of text with {a: number} blanks.
   Blanks that share g: may be typed in either order. setup: an optional multiple-choice first step.
   facts: the raw numbers, used only by the answer checker script. */
(() => {
  const D = GEO_DATA, G = D._G, {fig, svg, draw, fit, text, line, poly, arrow, triAngles, triSides, flipX, turn, esc} = G;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[ri(0, a.length - 1)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nice = (lo, hi) => Math.random() < .7 ? 5 * ri(Math.ceil(lo / 5), Math.floor(hi / 5)) : ri(lo, hi);
  const TRIPLES = [['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'J'], ['J', 'K', 'L'], ['M', 'N', 'P'], ['P', 'Q', 'R'], ['R', 'S', 'T'], ['T', 'U', 'V'], ['X', 'Y', 'Z']];
  function twoTriples() { for (;;) { const a = pick(TRIPLES), b = pick(TRIPLES); if (a !== b && !a.some(c => b.includes(c))) return [a, b]; } }
  const ex = (a, b, v = 'x') => (a === 1 ? '' : a) + v + (b > 0 ? ' + ' + b : b < 0 ? ' − ' + (-b) : '');
  const val = (p, q, x) => (p === 1 ? String(x) : p + '(' + x + ')') + (q > 0 ? ' + ' + q : q < 0 ? ' − ' + (-q) : '');
  const neg = n => n < 0 ? '−' + (-n) : String(n);
  const par = n => n < 0 ? '(−' + (-n) + ')' : String(n);
  const skills = D.quiz.skills;
  const skill = (id, lesson, title, make) => skills.push({id, lesson, title, make});
  const fixed = (options, correct) => ({options, answer: options.indexOf(correct)});
  const mixed = (options, correct) => { const o = shuffle(options); return {options: o, answer: o.indexOf(correct)}; };
  const BOX = {x: 44, y: 30, w: 272, h: 140};
  const mirror = (pts, W = 360) => { const o = {}; for (const k in pts) o[k] = [W - pts[k][0], pts[k][1]]; return o; };
  const maybeMirror = pts => ri(0, 1) ? mirror(pts) : pts;
  // p1·x + q1 = p2·x + q2 with a whole-number answer; L is the value of each side of the equation
  function linear(Lmin, Lmax) {
    for (let t = 0; t < 400; t++) {
      const x = ri(3, 12), p1 = ri(1, 4), p2 = p1 + ri(1, 2), q1 = ri(1, 12), L = p1 * x + q1, q2 = L - p2 * x;
      if (L < Lmin || L > Lmax || q2 === 0 || Math.abs(q2) > 40) continue;
      return {x, p1, q1, p2, q2, L};
    }
    return {x: 12, p1: 2, q1: 7, p2: 3, q2: -5, L: 31};
  }
  function solveSteps(p1, q1, p2, q2, v = 'x') {
    const d = p2 - p1, x = (q1 - q2) / d, dv = d === 1 ? v : d + v, out = [`Subtract ${p1 === 1 ? v : p1 + v} from both sides: ${q1} = ${ex(d, q2, v)}.`];
    if (q2 < 0) out.push(`Add ${-q2} to both sides: ${q1 - q2} = ${dv}.`); else if (q2 > 0) out.push(`Subtract ${q2} from both sides: ${q1 - q2} = ${dv}.`);
    out.push(d > 1 ? `Divide both sides by ${d}: ${v} = ${x}.` : `So ${v} = ${x}.`);
    return out;
  }

  // ---------- 4-1 ----------
  skill('cls-angles', '4-1', 'Classify a triangle by its angles', () => {
    const type = pick(['acute', 'right', 'obtuse', 'equiangular']); let t;
    if (type === 'equiangular') t = [60, 60, 60];
    else if (type === 'right') { const a = pick([25, 30, 35, 40, 50, 55, 60, 65]); t = [90, a, 90 - a]; }
    else if (type === 'obtuse') { const c = pick([100, 105, 110, 115, 120, 125]), a = pick([25, 30]); t = [c, a, 180 - c - a]; }
    else t = pick([[50, 60, 70], [55, 60, 65], [40, 65, 75], [45, 60, 75], [50, 55, 75], [45, 65, 70], [45, 55, 80], [40, 70, 70], [50, 50, 80]]);
    // An obtuse triangle rests on its longest side, so the three labels have room.
    const [a, b, c] = type === 'obtuse' ? [...shuffle(t.slice(1)), t[0]] : shuffle(t), P = fit(triAngles(a, b), BOX), pts = maybeMirror({A: P[0], B: P[1], C: P[2]}), angs = {}, right = [];
    for (const [k, v] of [['BAC', a], ['ABC', b], ['ACB', c]]) { if (v === 90) right.push(k); else angs[k] = v + '°'; }
    const big = Math.max(a, b, c);
    const steps = type === 'obtuse' ? ['Look for an angle that is more than 90°.', `${big}° is more than 90°.`, 'One obtuse angle makes it an obtuse triangle.']
      : type === 'right' ? ['The box marks a right angle. A right angle is exactly 90°.', 'One right angle makes it a right triangle.']
      : type === 'equiangular' ? ['All three angles are 60°.', 'All three angles are equal, so it is equiangular.', 'It is also acute, but equiangular is the best description.']
      : [`Check each angle: ${a}°, ${b}° and ${c}°.`, 'Each one is less than 90°, and they are not all equal.', 'Three acute angles make it an acute triangle.'];
    return {kind: 'mc', prompt: 'Classify this triangle by its angles. Choose the best description.', facts: {a, b, c},
      fig: fig({W: 360, H: 204, pts, segs: ['AB', 'BC', 'CA'], names: false, angs, right, desc: `A triangle with angles of ${a}, ${b} and ${c} degrees.`}),
      figText: `The triangle has angles of ${a}°, ${b}° and ${c}°.`, ...fixed(['acute', 'equiangular', 'obtuse', 'right'], type), steps};
  });
  skill('cls-sides', '4-1', 'Classify a triangle by its sides', () => {
    const type = pick(['scalene', 'isosceles', 'equilateral']); let s;
    if (type === 'equilateral') { const n = ri(5, 12); s = [n, n, n]; }
    else if (type === 'isosceles') { const n = ri(6, 12), m = pick([n - 3, n - 2, n + 2, n + 3, n + 4].filter(v => v >= 4 && v < 2 * n - 1)); s = [n, n, m]; }
    else s = pick([[5, 6, 7], [6, 8, 10], [7, 9, 12], [5, 7, 9], [8, 10, 13], [6, 7, 11], [9, 10, 12], [4, 6, 7]]);
    const [a, b, c] = shuffle(s), P = fit(triSides(a, b, c), BOX), pts = maybeMirror({A: P[0], B: P[1], C: P[2]});
    const steps = type === 'equilateral' ? [`Compare the sides: ${a}, ${b} and ${c}.`, 'All three sides are equal.', 'Three congruent sides make it equilateral.']
      : type === 'isosceles' ? [`Compare the sides: ${a}, ${b} and ${c}.`, 'Two sides are equal. The third is different.', 'At least two congruent sides make it isosceles.']
      : [`Compare the sides: ${a}, ${b} and ${c}.`, 'No two sides are equal.', 'No congruent sides make it scalene.'];
    return {kind: 'mc', prompt: 'Classify this triangle by its sides. Choose the best description.', facts: {a, b, c},
      fig: fig({W: 360, H: 204, pts, segs: ['AB', 'BC', 'CA'], names: false, sides: {BC: String(a), CA: String(b), AB: String(c)}, desc: `A triangle with sides of ${a}, ${b} and ${c}.`}),
      figText: `The triangle has sides of ${a}, ${b} and ${c}.`, ...fixed(['equilateral', 'isosceles', 'scalene'], type), steps};
  });
  skill('iso-sides-x', '4-1', 'Tick marks give an equation: find x', () => {
    const {x, p1, q1, p2, q2, L} = linear(10, 60), e1 = ex(p1, q1), e2 = ex(p2, q2);
    const T = pick([.6, .8, 1.3, 1.5].map(k => Math.round(L * k)).filter(v => v !== L && v >= 4));
    const P = fit(triSides(L, L, T), {x: 70, y: 30, w: 220, h: 138}), pts = {A: P[0], B: P[1], C: P[2]}, sw = ri(0, 1);
    return {kind: 'blanks', prompt: 'The tick marks show two congruent sides. Find x. Then find the length of each marked side.', facts: {x, p1, q1, p2, q2, L, T},
      fig: fig({W: 360, H: 214, pts, segs: ['AB', 'BC', 'CA'], names: false, ticks: {CA: 1, BC: 1}, sides: {CA: sw ? e2 : e1, BC: sw ? e1 : e2, AB: String(T)},
        desc: `A triangle. Two sides have one tick mark each. They are labeled ${e1} and ${e2}. The third side is ${T}.`}),
      figText: `The two marked sides are ${e1} and ${e2}. The side with no mark is ${T}.`,
      setup: {prompt: 'Which equation matches the tick marks?', ...mixed([`${e1} = ${e2}`, `${e1} + ${e2} = 180`, `${e1} = ${T}`], `${e1} = ${e2}`)},
      lines: [['x = ', {a: x}], ['Each marked side = ', {a: L}]],
      steps: [`Sides with the same tick mark are equal: ${e1} = ${e2}.`, ...solveSteps(p1, q1, p2, q2), `Marked side: ${val(p1, q1, x)} = ${L}.`, `Check with the other one: ${val(p2, q2, x)} = ${L}.`]};
  });

  // ---------- 4-2 ----------
  skill('ang-sum', '4-2', 'Triangle Angle-Sum: find the missing angle', () => {
    let a, b, c; do { a = nice(25, 100); b = nice(25, 100); c = 180 - a - b; } while (c < 25 || c > 110 || a === 90 || b === 90 || c === 90);
    const all = [[a, a + '°'], [b, b + '°'], [c, '1']].sort((x, y) => x[0] - y[0]), arr = [...shuffle(all.slice(0, 2)), all[2]], P = fit(triAngles(arr[0][0], arr[1][0]), BOX), pts = maybeMirror({A: P[0], B: P[1], C: P[2]});
    return {kind: 'blanks', prompt: 'Find m∠1. Fill in each blank.', facts: {a, b, c},
      fig: fig({W: 360, H: 204, pts, segs: ['AB', 'BC', 'CA'], names: false, angs: {BAC: arr[0][1], ABC: arr[1][1], ACB: arr[2][1]}, desc: `A triangle with angles of ${a} degrees, ${b} degrees and angle 1.`}),
      figText: `The triangle has angles of ${a}°, ${b}° and ∠1.`,
      lines: [[`${a} + ${b} + m∠1 = `, {a: 180}], ['m∠1 = ', {a: c}]],
      steps: ['The three angles of a triangle add to 180° (Triangle Angle-Sum Theorem).', `Add the two you know: ${a} + ${b} = ${a + b}.`, `Subtract from 180: 180 − ${a + b} = ${c}. So m∠1 = ${c}.`]};
  });
  skill('ext-angle', '4-2', 'Exterior Angle Theorem', () => {
    let a, c, b; do { a = nice(30, 85); c = nice(30, 85); b = 180 - a - c; } while (b < 35 || b > 95);
    const find = pick(['ext', 'remote']), e = a + c, P = fit(triAngles(a, b), {x: 26, y: 30, w: 226, h: 140});
    const pts = maybeMirror({A: P[0], B: P[1], C: P[2], D: [P[1][0] + 78, P[1][1]]});
    const angs = find === 'ext' ? {BAC: a + '°', ACB: c + '°', CBD: ['1', 30]} : {BAC: a + '°', ACB: '1', CBD: [e + '°', 34]};
    const base = {kind: 'blanks', facts: {a, c, e, find},
      fig: fig({W: 360, H: 204, pts, segs: ['AB', 'BC', 'CA', 'BD'], names: false, angs, desc: find === 'ext'
        ? `A triangle with one side extended. Two inside angles are ${a} and ${c} degrees. Angle 1 is the outside angle at the third corner.`
        : `A triangle with one side extended. The outside angle is ${e} degrees. One far inside angle is ${a} degrees and the other is angle 1.`})};
    if (find === 'ext') return {...base, prompt: '∠1 is an exterior angle. Find m∠1. Fill in each blank.', figText: `The two remote interior angles are ${a}° and ${c}°. ∠1 is the exterior angle.`,
      lines: [['m∠1 = ', {a, g: 'r'}, ' + ', {a: c, g: 'r'}], ['m∠1 = ', {a: e}]],
      steps: ['An exterior angle equals the sum of the two remote interior angles (Exterior Angle Theorem).', `The remote interior angles are ${a}° and ${c}°. They do not touch ∠1.`, `${a} + ${c} = ${e}. So m∠1 = ${e}.`]};
    return {...base, prompt: `The exterior angle is ${e}°. Find m∠1. Fill in each blank.`, figText: `The exterior angle is ${e}°. Its remote interior angles are ${a}° and ∠1.`,
      lines: [[`${a} + m∠1 = `, {a: e}], ['m∠1 = ', {a: c}]],
      steps: ['An exterior angle equals the sum of the two remote interior angles (Exterior Angle Theorem).', `So ${a} + m∠1 = ${e}.`, `Subtract ${a} from both sides: m∠1 = ${e} − ${a} = ${c}.`]};
  });
  skill('right-acute', '4-2', 'Acute angles of a right triangle', () => {
    const a = nice(25, 65), b = 90 - a, P = fit(triAngles(90, a), {x: 70, y: 30, w: 220, h: 140}), pts = maybeMirror({A: P[0], B: P[1], C: P[2]});
    return {kind: 'blanks', prompt: 'The box marks a right angle. Find m∠1. Fill in each blank.', facts: {a, b},
      fig: fig({W: 360, H: 204, pts, segs: ['AB', 'BC', 'CA'], names: false, right: ['BAC'], angs: {ABC: a + '°', ACB: '1'}, desc: `A right triangle. One acute angle is ${a} degrees. The other acute angle is angle 1.`}),
      figText: `A right triangle with one acute angle of ${a}° and the other acute angle ∠1.`,
      lines: [[`${a} + m∠1 = `, {a: 90}], ['m∠1 = ', {a: b}]],
      steps: ['The box is a right angle: 90°.', 'The other two angles of a right triangle add to 90°.', `90 − ${a} = ${b}. So m∠1 = ${b}.`]};
  });
  skill('bowtie-angles', '4-2', 'Two triangles made by crossing lines', () => {
    const rad = d => d * Math.PI / 180, at = (d, k) => [k * Math.cos(rad(d)), k * Math.sin(rad(d))];
    let A1, p, q, r, A3, pts;
    for (let t = 0; ; t++) {
      if (t > 60) { A1 = 70; p = 35; q = 75; r = 28; A3 = 82; } // the numbers from the book's review, which are known to draw well
      else { A1 = pick([60, 65, 70, 75, 80, 85, 90]); p = nice(30, 75); q = 180 - A1 - p; r = nice(25, 70); A3 = 180 - A1 - r; if (q < 30 || q > 85 || A3 < 30 || A3 > 95) continue; }
      // The two lines make an X. Angle 1 opens to the left, angle 2 is on top.
      const dl = 180 + A1 / 2, XT = Math.sin(rad(p)) / Math.sin(rad(q)), XB = Math.sin(rad(r)) / Math.sin(rad(A3));
      const P = fit([at(dl, 1), at(dl - A1, XT), [0, 0], at(dl - 180, 1), at(dl - A1 - 180, XB)], {x: 30, y: 24, w: 300, h: 176});
      pts = {L: P[0], T: P[1], X: P[2], R: P[3], B: P[4]};
      const d = (a, b) => Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]);
      const spot = (k, r0) => { const V = pts[k[1]], th = G.angle(V, pts[k[0]], pts[k[2]]), r = r0 || Math.max(30, Math.min(84, 15 / Math.sin(th * Math.PI / 360) + 10)); return G.add(V, G.mul(G.inward(V, pts[k[0]], pts[k[2]]), r)); };
      const spots = [spot('TLX'), spot('LTX'), spot('LXT', 27), spot('TXR', 24), spot('XRB'), spot('XBR')];
      const wide = [p + '°', q + '°', '1', '2', r + '°', '3'].map(x => x.length * 10.6 + 8); let clear = true;
      for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (Math.abs(spots[i][0] - spots[j][0]) < (wide[i] + wide[j]) / 2 && Math.abs(spots[i][1] - spots[j][1]) < 21) clear = false;
      if (t > 60 || (clear && Math.min(d('L', 'T'), d('L', 'X'), d('T', 'X'), d('R', 'B'), d('R', 'X'), d('B', 'X')) >= 84)) break;
    }
    return {kind: 'blanks', prompt: 'Two lines cross and make two triangles. Find each numbered angle.', facts: {p, q, r, A1, A3},
      fig: fig({W: 360, H: 224, pts, segs: ['LT', 'LR', 'TB', 'RB'], names: false, angs: {TLX: p + '°', LTX: q + '°', LXT: ['1', 27], TXR: ['2', 24], XRB: r + '°', XBR: '3'},
        desc: `Two lines cross. The left triangle has angles of ${p} degrees, ${q} degrees and angle 1 at the crossing. Angle 2 is next to angle 1 on a straight line. The right triangle has an angle of ${r} degrees and angle 3.`}),
      figText: `Left triangle: ${p}°, ${q}° and ∠1 at the crossing. ∠2 is next to ∠1 on a straight line. Right triangle: the angle across from ∠1, ${r}° and ∠3.`,
      lines: [['m∠1 = ', {a: A1}], ['m∠2 = ', {a: 180 - A1}], ['m∠3 = ', {a: A3}]],
      steps: [`Left triangle: ${p} + ${q} + m∠1 = 180. ${p} + ${q} = ${p + q}, and 180 − ${p + q} = ${A1}. So m∠1 = ${A1}.`,
        `∠1 and ∠2 are side by side on a straight line. They add to 180: 180 − ${A1} = ${180 - A1}. So m∠2 = ${180 - A1}.`,
        `The angle across from ∠1 is also ${A1}° (vertical angles).`,
        `Right triangle: ${A1} + ${r} + m∠3 = 180. ${A1} + ${r} = ${A1 + r}, and 180 − ${A1 + r} = ${A3}. So m∠3 = ${A3}.`]};
  });

  // ---------- 4-3 ----------
  const ORD = ['1st', '2nd', '3rd'];
  skill('corr-parts', '4-3', 'Match the parts of congruent triangles', () => {
    const [t1, t2] = twoTriples(), n1 = ri(0, 2) ? shuffle(t1) : t1, n2 = ri(0, 2) ? shuffle(t2) : t2;
    const st = `△${n1.join('')} ≅ △${n2.join('')}`, match = `Match the letters in order: ${n1[0]} with ${n2[0]}, ${n1[1]} with ${n2[1]}, ${n1[2]} with ${n2[2]}.`;
    if (ri(0, 1)) {
      const [i, j] = pick([[0, 1], [1, 2], [0, 2]]), s1 = n1[i] + n1[j], ans = n2[i] + n2[j];
      return {kind: 'mc', prompt: `${st}\nWhich side matches side ${s1}?`, facts: {n1, n2, i, j}, ...fixed([n2[0] + n2[1], n2[1] + n2[2], n2[0] + n2[2]], ans),
        steps: [match, `${s1} uses the ${ORD[i]} and ${ORD[j]} letters.`, `The ${ORD[i]} and ${ORD[j]} letters of the other triangle are ${n2[i]} and ${n2[j]}. So ${s1} matches ${ans}.`]};
    }
    const i = ri(0, 2);
    return {kind: 'mc', prompt: `${st}\nWhich angle matches ∠${n1[i]}?`, facts: {n1, n2, i}, ...fixed(n2.map(c => '∠' + c), '∠' + n2[i]),
      steps: [match, `${n1[i]} is the ${ORD[i]} letter.`, `The ${ORD[i]} letter of the other triangle is ${n2[i]}. So ∠${n1[i]} matches ∠${n2[i]}.`]};
  });
  skill('corr-algebra', '4-3', 'Congruent triangles: find x', () => {
    const [t1, t2] = twoTriples(), st = `△${t1.join('')} ≅ △${t2.join('')}`, side = ri(0, 1), {x, p1, q1, p2, q2, L} = side ? linear(10, 70) : linear(30, 120);
    const e1 = ex(p1, q1), e2 = ex(p2, q2), other = ex(ri(2, 5), ri(1, 9));
    const match = `Match the letters in order: ${t1[0]} with ${t2[0]}, ${t1[1]} with ${t2[1]}, ${t1[2]} with ${t2[2]}.`;
    let part1, part2, wrong, setup, why;
    if (side) {
      const idx = [[0, 1], [1, 2], [0, 2]], k = ri(0, 2), [i, j] = idx[k], [wi, wj] = idx[(k + 1) % 3];
      part1 = t1[i] + t1[j]; part2 = t2[i] + t2[j]; wrong = t2[wi] + t2[wj];
      setup = {prompt: `Which side of △${t2.join('')} matches side ${part1}?`, ...fixed(idx.map(([u, v]) => t2[u] + t2[v]), part2)};
      why = `${part1} uses the ${ORD[i]} and ${ORD[j]} letters, so it matches ${part2}.`;
    } else {
      const i = ri(0, 2), w = (i + 1) % 3;
      part1 = 'm∠' + t1[i]; part2 = 'm∠' + t2[i]; wrong = 'm∠' + t2[w];
      setup = {prompt: `Which angle of △${t2.join('')} matches ∠${t1[i]}?`, ...fixed(t2.map(c => '∠' + c), '∠' + t2[i])};
      why = `${t1[i]} is the ${ORD[i]} letter, so ∠${t1[i]} matches ∠${t2[i]}.`;
    }
    const given = shuffle([`${part2} = ${e2}`, `${wrong} = ${other}`]);
    return {kind: 'blanks', prompt: `${st}\n${part1} = ${e1}\n${given[0]}\n${given[1]}\nFind x. Then find ${part1}.`, facts: {x, p1, q1, p2, q2, L, side}, setup,
      lines: [['x = ', {a: x}], [`${part1} = `, {a: L}]],
      steps: [match, why, `Matching parts are equal: ${e1} = ${e2}.`, ...solveSteps(p1, q1, p2, q2), `${part1} = ${val(p1, q1, x)} = ${L}.`]};
  });
  skill('cong-angle', '4-3', 'Congruent triangles: find an angle', () => {
    const [t1, t2] = twoTriples(); let u, v, w; do { u = 5 * ri(6, 16); v = 5 * ri(6, 16); w = 180 - u - v; } while (w < 25 || w > 100);
    const [i, j, k] = shuffle([0, 1, 2]), n2 = t2.join('');
    return {kind: 'blanks', prompt: `△${t1.join('')} ≅ △${n2}\nm∠${t1[i]} = ${u} and m∠${t2[j]} = ${v}.\nFind m∠${t2[k]}.`, facts: {u, v, w},
      lines: [[`m∠${t2[i]} = m∠${t1[i]} = `, {a: u}], [`m∠${t2[k]} = `, {a: w}]],
      steps: [`∠${t2[i]} matches ∠${t1[i]} (same place in the names), so m∠${t2[i]} = ${u}.`, `The angles of △${n2} add to 180: ${u} + ${v} + m∠${t2[k]} = 180.`, `${u} + ${v} = ${u + v}, and 180 − ${u + v} = ${w}. So m∠${t2[k]} = ${w}.`]};
  });

  // ---------- 4-4 and 4-5: which shortcut ----------
  const SHORT = ['SSS', 'SAS', 'ASA', 'AAS', 'Not possible'];
  const PAIR = [
    {id: 'p-sss', ans: 'SSS', sides: [[0, 1], [1, 2], [0, 2]], angs: [], steps: ['Count the marks: three pairs of sides.', 'Side, Side, Side is SSS.']},
    {id: 'p-sas', ans: 'SAS', sides: [[0, 1], [1, 2]], angs: [1], steps: ['Marked: two pairs of sides and one pair of angles.', 'The marked angle is between the two marked sides. It is the included angle.', 'Side, Angle, Side is SAS.']},
    {id: 'p-asa', ans: 'ASA', sides: [[0, 1]], angs: [0, 1], steps: ['Marked: two pairs of angles and one pair of sides.', 'The marked side is between the two marked angles. It is the included side.', 'Angle, Side, Angle is ASA.']},
    {id: 'p-aas', ans: 'AAS', sides: [[1, 2]], angs: [0, 1], steps: ['Marked: two pairs of angles and one pair of sides.', 'The marked side is NOT between the two marked angles.', 'Angle, Angle, Side is AAS.']},
    {id: 'p-ssa', ans: 'Not possible', sides: [[0, 1], [1, 2]], angs: [0], steps: ['Marked: two pairs of sides and one pair of angles.', 'The marked angle is NOT between the two marked sides.', 'That is SSA. SSA is not a valid shortcut, so the answer is Not possible.']},
    {id: 'p-aaa', ans: 'Not possible', sides: [], angs: [0, 1, 2], steps: ['Marked: three pairs of angles and no sides.', 'Equal angles give the same shape, but the sizes can be different.', 'AAA is not a valid shortcut, so the answer is Not possible.']}
  ];
  const angKey = (n, i) => n[(i + 1) % 3] + n[i] + n[(i + 2) % 3];
  // Two triangles side by side with matching marks. n1 and n2 are the corner names in matching order.
  function pairFig(n1, n2, sides, angs, desc) {
    const Pm = triAngles(48, 72), A = fit(Pm, {x: 30, y: 34, w: 116, h: 112}), B = fit(pick([flipX, turn])(Pm), {x: 214, y: 34, w: 116, h: 112});
    const one = (n, P) => { const pts = {}, tk = {}, ar = {}; n.forEach((c, i) => { pts[c] = P[i]; }); sides.forEach(([i, j], k) => { tk[n[i] + n[j]] = k + 1; }); angs.forEach((i, k) => { ar[angKey(n, i)] = k + 1; });
      return draw({pts, segs: [n[0] + n[1], n[1] + n[2], n[2] + n[0]], ticks: tk, arcs: ar}); };
    return svg(360, 190, desc, one(n1, A) + one(n2, B));
  }
  const say = (n1, n2, sides, angs) => [...sides.map(([i, j]) => `side ${n1[i]}${n1[j]} ≅ side ${n2[i]}${n2[j]}`), ...angs.map(i => `∠${n1[i]} ≅ ∠${n2[i]}`)].join('; ');
  const KITE = {L: [78, 100], T: [180, 32], R: [282, 100], B: [180, 200]};
  const KITES = [
    {id: 'k-sss', ans: 'SSS', ticks: {LT: 1, RT: 1, LB: 2, RB: 2}, arcs: {}, steps: m => ['Marked: two pairs of sides.', `The triangles share side ${m.T}${m.B}. A shared side is congruent to itself (Reflexive Property). That is a third pair of sides.`, 'Side, Side, Side is SSS.']},
    {id: 'k-sas', ans: 'SAS', ticks: {LT: 1, RT: 1}, arcs: {LTB: 1, RTB: 1}, steps: m => ['Marked: one pair of sides and one pair of angles.', `The triangles share side ${m.T}${m.B} (Reflexive Property). That is a second pair of sides.`, `The marked angle at ${m.T} is between the two sides. Side, Angle, Side is SAS.`]},
    {id: 'k-asa', ans: 'ASA', ticks: {}, arcs: {LTB: 1, RTB: 1, LBT: 2, RBT: 2}, steps: m => ['Marked: two pairs of angles.', `The triangles share side ${m.T}${m.B} (Reflexive Property).`, `Side ${m.T}${m.B} is between the two marked angles. Angle, Side, Angle is ASA.`]},
    {id: 'k-aas', ans: 'AAS', ticks: {}, arcs: {TLB: 1, TRB: 1, LTB: 2, RTB: 2}, steps: m => ['Marked: two pairs of angles.', `The triangles share side ${m.T}${m.B} (Reflexive Property).`, `Side ${m.T}${m.B} is NOT between the two marked angles. Angle, Angle, Side is AAS.`]},
    {id: 'k-ssa', ans: 'Not possible', ticks: {LT: 1, RT: 1}, arcs: {LBT: 1, RBT: 1}, steps: m => ['Marked: one pair of sides and one pair of angles.', `The triangles share side ${m.T}${m.B}. That is a second pair of sides.`, `The marked angle at ${m.B} is NOT between the two sides. That is SSA, so the answer is Not possible.`]}
  ];
  const BOW = {A: [62, 34], B: [62, 178], C: [298, 178], D: [298, 34], E: [180, 106]};
  const BOWS = [
    {id: 'b-sas', ans: 'SAS', ticks: {AE: 1, CE: 1, BE: 2, DE: 2}, arcs: {}, steps: m => ['Marked: two pairs of sides.', `The two angles at ${m.E} are across from each other in the X. Vertical angles are congruent. That is a pair of angles.`, `The angle at ${m.E} is between the two marked sides. Side, Angle, Side is SAS.`]},
    {id: 'b-asa', ans: 'ASA', ticks: {AE: 1, CE: 1}, arcs: {BAE: 1, DCE: 1}, steps: m => ['Marked: one pair of sides and one pair of angles.', `The two angles at ${m.E} are vertical angles, so they are congruent. That is a second pair of angles.`, 'The marked side is between the two angles. Angle, Side, Angle is ASA.']},
    {id: 'b-aas', ans: 'AAS', ticks: {BE: 1, DE: 1}, arcs: {BAE: 1, DCE: 1}, steps: m => ['Marked: one pair of sides and one pair of angles.', `The two angles at ${m.E} are vertical angles, so they are congruent. That is a second pair of angles.`, 'The marked side is NOT between the two angles. Angle, Angle, Side is AAS.']},
    {id: 'b-none', ans: 'Not possible', ticks: {AB: 1, CD: 1}, arcs: {}, steps: m => ['Marked: one pair of sides.', `The two angles at ${m.E} are vertical angles. That is one pair of angles.`, 'That is only two pairs. You need three pairs, so the answer is Not possible.']}
  ];
  const rename = (o, m) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.split('').map(c => m[c]).join(''), v]));
  const SHORT_PROMPT = 'The marks show congruent parts. Which shortcut proves the two triangles congruent? If none works, choose Not possible.';
  skill('which-shortcut', '4-5', 'Choose SSS, SAS, ASA, AAS or Not possible', used => {
    const all = [...PAIR.map(c => ['pair', c]), ...KITES.map(c => ['kite', c]), ...BOWS.map(c => ['bow', c])];
    const fresh = all.filter(([, c]) => !used || !used.has(c.id)), [kind, c] = pick(fresh.length ? fresh : all); if (used) used.add(c.id);
    const lesson = /sss|sas/.test(c.id) || c.id === 'p-ssa' || c.id === 'k-ssa' ? '4-4' : '4-5';
    if (kind === 'pair') {
      const [n1, n2] = twoTriples(), rot = ri(0, 2), rr = i => (i + rot) % 3, sides = c.sides.map(([i, j]) => [rr(i), rr(j)].sort()), angs = c.angs.map(rr), marks = say(n1, n2, sides, angs);
      return {kind: 'mc', lesson, prompt: SHORT_PROMPT, facts: {case: c.id, config: 'pair', sides, angs}, fig: pairFig(n1, n2, sides, angs, 'Two triangles. Marked congruent: ' + marks + '.'), figText: 'Marked congruent: ' + marks + '.', ...fixed(SHORT, c.ans), steps: c.steps};
    }
    if (kind === 'kite') {
      const n = pick([['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['W', 'X', 'Y', 'Z'], ['J', 'K', 'L', 'M']]), m = {L: n[0], T: n[1], R: n[2], B: n[3]}, up = ri(0, 1);
      const pts = {}; for (const k in KITE) pts[m[k]] = up ? [KITE[k][0], 232 - KITE[k][1]] : KITE[k];
      const desc = `Triangles ${m.L}${m.T}${m.B} and ${m.R}${m.T}${m.B} share side ${m.T}${m.B}.`;
      return {kind: 'mc', lesson, prompt: SHORT_PROMPT, facts: {case: c.id, config: 'kite', ticks: c.ticks, arcs: c.arcs}, fig: fig({W: 360, H: 232, pts, segs: ['LT', 'RT', 'LB', 'RB', 'TB'].map(s => m[s[0]] + m[s[1]]), ticks: rename(c.ticks, m), arcs: rename(c.arcs, m), desc}),
        figText: desc + ' Look at the tick marks and arcs.', ...fixed(SHORT, c.ans), steps: c.steps(m)};
    }
    const n = pick([['A', 'B', 'C', 'D', 'E'], ['P', 'Q', 'R', 'S', 'T'], ['J', 'K', 'L', 'M', 'N']]), m = {A: n[0], B: n[1], C: n[2], D: n[3], E: n[4]};
    const pts = {}; for (const k in BOW) pts[m[k]] = BOW[k];
    const desc = `Segments ${m.A}${m.C} and ${m.B}${m.D} cross at ${m.E}. They make triangles ${m.A}${m.B}${m.E} and ${m.C}${m.D}${m.E}.`;
    return {kind: 'mc', lesson, prompt: SHORT_PROMPT, facts: {case: c.id, config: 'bow', ticks: c.ticks, arcs: c.arcs}, fig: fig({W: 360, H: 212, pts, segs: ['AC', 'BD', 'AB', 'CD'].map(s => m[s[0]] + m[s[1]]), ticks: rename(c.ticks, m), arcs: rename(c.arcs, m), nameAt: {[m.E]: [0, -22]}, desc}),
      figText: desc + ' Look at the tick marks and arcs.', ...fixed(SHORT, c.ans), steps: c.steps(m)};
  });
  skill('need-what', '4-4', 'What else do you need for the shortcut?', () => {
    const [n1, n2] = twoTriples(), rot = ri(0, 2), [i0, i1, i2] = [rot, (rot + 1) % 3, (rot + 2) % 3], how = pick(['SAS', 'ASA', 'AAS']);
    const sd = (n, i, j) => n[Math.min(i, j)] + n[Math.max(i, j)], pairS = (i, j) => `${sd(n1, i, j)} ≅ ${sd(n2, i, j)}`, pairA = i => `∠${n1[i]} ≅ ∠${n2[i]}`;
    const opts = [pairS(i1, i2), pairS(i0, i2), pairA(i0), pairA(i2)], ans = how === 'SAS' ? pairS(i1, i2) : how === 'ASA' ? pairA(i0) : pairA(i2);
    const S = sd(n1, i0, i1), steps = how === 'SAS' ? ['SAS needs two sides with the angle between them.', `∠${n1[i1]} is between ${S} and ${sd(n1, i1, i2)}.`, `So you need ${ans}.`]
      : how === 'ASA' ? ['ASA needs two angles with the side between them.', `Side ${S} is between ∠${n1[i0]} and ∠${n1[i1]}.`, `So you need ${ans}.`]
      : ['AAS needs two angles and a side that is not between them.', `Side ${S} is not between ∠${n1[i1]} and ∠${n1[i2]}.`, `So you need ${ans}.`];
    return {kind: 'mc', prompt: `${pairS(i0, i1)} and ${pairA(i1)} are marked.\nWhich extra fact lets you use ${how}?`, facts: {how, i0, i1, i2, n1, n2},
      fig: pairFig(n1, n2, [[i0, i1].sort()], [i1], `Two triangles. Marked congruent: ${pairS(i0, i1)} and ${pairA(i1)}.`), figText: `Marked congruent: ${pairS(i0, i1)} and ${pairA(i1)}.`, ...fixed(opts, ans), steps};
  });
  skill('proof-reason', '4-5', 'Fill in the missing reason in a proof', used => {
    const R = id => D.reasons[id].name, all = [];
    for (const w of D.workshop) if (w.group !== 'find') for (const st of w.steps) if (st.r !== 'given') all.push([w, st]);
    const fresh = all.filter(([w, st]) => !used || !used.has(w.id + st.id)), [w, st] = pick(fresh.length ? fresh : all); if (used) used.add(w.id + st.id);
    const ok = st.acceptedReasons || [st.r], ids = shuffle((st.opts || [st.r, ...(D.reasonMixups[st.r] || [])]).filter(id => id === st.r || !ok.includes(id)));
    const n = w.steps.indexOf(st) + 1, rows = w.steps.map((s, i) => `<tr${s === st ? ' class="current"' : ''}><td>${i + 1}. ${esc(s.s)}</td><td>${s === st ? '<b>?</b>' : esc(R(s.r))}</td></tr>`).join('');
    return {kind: 'mc', lesson: w.lesson, prompt: `${w.prompt}\nWhich reason is missing in step ${n}?`, facts: {w: w.id, st: st.id}, fig: w.visual, figText: w.visualText,
      table: `<table class="proof-table"><thead><tr><th scope="col">Statements</th><th scope="col">Reasons</th></tr></thead><tbody>${rows}</tbody></table>`,
      options: ids.map(R), answer: ids.indexOf(st.r), steps: [`Step ${n} says: ${st.s}.`, st.did, `The reason is ${R(st.r)}.`]};
  });

  // ---------- 4-6 ----------
  skill('iso-base', '4-6', 'Isosceles triangle: base angles and vertex angle', () => {
    const findBase = ri(0, 1), b = findBase ? pick([35, 40, 45, 50, 55, 65, 70, 75, 32, 48, 56, 64, 72]) : nice(30, 75), v = 180 - 2 * b;
    const P = fit(triAngles(b, b), {x: 60, y: 28, w: 240, h: 146}), pts = {A: P[0], B: P[1], C: P[2]};
    const base = {kind: 'blanks', facts: {b, v, findBase}, figText: findBase ? `An isosceles triangle. The angle between the two marked sides is ${v}°. ∠1 is a base angle.` : `An isosceles triangle. One base angle is ${b}°. ∠1 is the other base angle and ∠2 is between the two marked sides.`};
    const F = angs => fig({W: 360, H: 208, pts, segs: ['AB', 'BC', 'CA'], names: false, ticks: {CA: 1, BC: 1}, angs, desc: base.figText});
    if (findBase) return {...base, prompt: 'The tick marks show two congruent sides. Find m∠1. Fill in each blank.', fig: F({ACB: v + '°', BAC: '1'}),
      lines: [[`180 − ${v} = `, {a: 180 - v}], ['m∠1 = ', {a: b}]],
      steps: ['Two sides are congruent, so the two base angles are congruent (Isosceles Triangle Theorem).', `Both base angles together: 180 − ${v} = ${180 - v}.`, `Split it in two: ${180 - v} ÷ 2 = ${b}. So m∠1 = ${b}.`]};
    return {...base, prompt: 'The tick marks show two congruent sides. Find m∠1 and m∠2.', fig: F({BAC: b + '°', ABC: '1', ACB: '2'}),
      lines: [['m∠1 = ', {a: b}], ['m∠2 = ', {a: v}]],
      steps: ['Two sides are congruent, so the two base angles are congruent (Isosceles Triangle Theorem).', `So m∠1 = ${b}.`, `The three angles add to 180: ${b} + ${b} = ${2 * b}, and 180 − ${2 * b} = ${v}. So m∠2 = ${v}.`]};
  });
  skill('equi-x', '4-6', 'Equilateral triangle: find x', () => {
    const P = fit(triAngles(60, 60), {x: 80, y: 26, w: 200, h: 150}), pts = {A: P[0], B: P[1], C: P[2]};
    if (ri(0, 1)) {
      let p, x, q; do { p = ri(2, 6); x = ri(2, 14); q = 60 - p * x; } while (q < 1 || q > 30);
      const e = ex(p, q);
      return {kind: 'blanks', prompt: `All three sides are congruent. One angle measures (${e})°. Find x.`, facts: {p, q, x, mode: 'angle'},
        fig: fig({W: 360, H: 206, pts, segs: ['AB', 'BC', 'CA'], names: false, ticks: {AB: 1, BC: 1, CA: 1}, arcs: {ACB: 1}, angs: {ACB: [`(${e})°`, 94]}, angSize: 15, desc: `A triangle with a tick mark on all three sides. One angle is labeled ${e} degrees.`}),
        figText: `All three sides have a tick mark. One angle is (${e})°.`,
        lines: [[`${e} = `, {a: 60}], ['x = ', {a: x}]],
        steps: ['All three sides are congruent, so the triangle is equilateral.', 'Each angle of an equilateral triangle is 60°.', `So ${e} = 60.`, `Subtract ${q} from both sides: ${p}x = ${60 - q}.`, `Divide both sides by ${p}: x = ${x}.`]};
    }
    const {x, p1, q1, p2, q2, L} = linear(10, 60), e1 = ex(p1, q1), e2 = ex(p2, q2);
    return {kind: 'blanks', prompt: 'All three angles are congruent. Find x. Then find the length of each side.', facts: {x, p1, q1, p2, q2, L, mode: 'sides'},
      fig: fig({W: 360, H: 206, pts, segs: ['AB', 'BC', 'CA'], names: false, arcs: {BAC: 1, ABC: 1, ACB: 1}, sides: {CA: e1, BC: e2}, desc: `A triangle with all three angles marked congruent. Two sides are labeled ${e1} and ${e2}.`}),
      figText: `All three angles are marked congruent. Two sides are ${e1} and ${e2}.`,
      setup: {prompt: 'All three angles are congruent. What does that tell you about the sides?', ...fixed(['All three sides are congruent', 'The sides add to 180', 'No sides are congruent'], 'All three sides are congruent')},
      lines: [['x = ', {a: x}], ['Each side = ', {a: L}]],
      steps: ['Three congruent angles make the triangle equiangular. An equiangular triangle is equilateral.', `So the sides are equal: ${e1} = ${e2}.`, ...solveSteps(p1, q1, p2, q2), `Each side: ${val(p1, q1, x)} = ${L}.`]};
  });

  // ---------- 4-7 ----------
  function gridFig(pre, img, desc) {
    const W = 320, H = 344, c = 22, S = (x, y) => [160 + x * c, 160 - y * c]; let s = '';
    for (let i = -6; i <= 6; i++) s += line(S(i, -6), S(i, 6), {stroke: '#e2e8f0', w: 1}) + line(S(-6, i), S(6, i), {stroke: '#e2e8f0', w: 1});
    s += arrow(S(-6.6, 0), S(6.9, 0), {stroke: '#475569', w: 2}) + arrow(S(0, -6.6), S(0, 6.9), {stroke: '#475569', w: 2}) + text(S(6.7, -.7), 'x', {size: 14, weight: 400}) + text(S(-.7, 6.6), 'y', {size: 14, weight: 400}) + text(S(-.55, -.6), 'O', {size: 13, weight: 400});
    s += poly(pre.map(p => S(p[0], p[1])), {stroke: '#15803d', fill: '#bbf7d0', opacity: .75}) + poly(img.map(p => S(p[0], p[1])), {stroke: '#1d4ed8', fill: '#bfdbfe', opacity: .75});
    s += `<rect x="52" y="318" width="16" height="16" fill="#bbf7d0" stroke="#15803d" stroke-width="2.5"/>` + text([76, 327], 'start', {size: 14, anchor: 'start'}) + `<rect x="182" y="318" width="16" height="16" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2.5"/>` + text([206, 327], 'image', {size: 14, anchor: 'start'});
    return svg(W, H, desc, s);
  }
  const SHAPES = [[[1, 1], [4, 1], [1, 3]], [[1, 1], [5, 1], [2, 4]], [[2, 1], [5, 1], [3, 4]]];
  const MOVES = [
    {type: 'reflection', f: ([x, y]) => [-x, y], steps: ['The blue figure is a mirror image of the green one.', 'It is flipped over the y-axis.', 'A flip is a reflection.']},
    {type: 'reflection', f: ([x, y]) => [x, -y], steps: ['The blue figure is a mirror image of the green one.', 'It is flipped over the x-axis.', 'A flip is a reflection.']},
    ...[[-7, 0], [0, -6], [-7, -6], [-6, -5], [-7, -5]].map(([dx, dy]) => ({type: 'translation', f: ([x, y]) => [x + dx, y + dy],
      steps: ['The blue figure faces the same way as the green one. It is not flipped and not turned.', 'Every point moved ' + [dx ? `${-dx} units left` : '', dy ? `${-dy} units down` : ''].filter(Boolean).join(' and ') + '.', 'A slide is a translation.']})),
    {type: 'rotation', f: ([x, y]) => [-y, x], steps: ['The blue figure is turned. It is not a mirror image.', 'It is turned a quarter turn (90°) around the origin O.', 'A turn is a rotation.']},
    {type: 'rotation', f: ([x, y]) => [-x, -y], steps: ['The blue figure is turned upside down. It is not a mirror image.', 'It is turned a half turn (180°) around the origin O.', 'A turn is a rotation.']},
    {type: 'rotation', f: ([x, y]) => [y, -x], steps: ['The blue figure is turned. It is not a mirror image.', 'It is turned a quarter turn (90°) around the origin O.', 'A turn is a rotation.']}
  ];
  skill('transform-type', '4-7', 'Name the transformation', () => {
    const type = pick(['reflection', 'translation', 'rotation']), mv = pick(MOVES.filter(m => m.type === type)), pre = pick(SHAPES), img = pre.map(mv.f);
    return {kind: 'mc', prompt: 'The green figure is the start (the preimage). The blue figure is the image. Which transformation is shown?', facts: {pre, img, type},
      fig: gridFig(pre, img, `A coordinate grid. A green triangle has corners at ${pre.map(p => '(' + p.join(', ') + ')').join(', ')}. A blue triangle has corners at ${img.map(p => '(' + p.map(neg).join(', ') + ')').join(', ')}.`),
      figText: `Start: ${pre.map(p => '(' + p.join(', ') + ')').join(', ')}. Image: ${img.map(p => '(' + p.map(neg).join(', ') + ')').join(', ')}.`, ...fixed(['reflection', 'translation', 'rotation'], type), steps: mv.steps};
  });
  skill('dist', '4-7', 'Distance formula', () => {
    const nm = pick([['R', 'S'], ['A', 'B'], ['P', 'Q'], ['J', 'K'], ['C', 'D']]); let x1, y1, x2, y2, dx, dy;
    do { x1 = ri(-5, 5); y1 = ri(-5, 5); x2 = ri(-5, 5); y2 = ri(-5, 5); dx = x2 - x1; dy = y2 - y1; } while (!dx || !dy || Math.abs(dx) > 7 || Math.abs(dy) > 7);
    const sum = dx * dx + dy * dy, s = nm.join(''), root = Math.sqrt(sum);
    return {kind: 'blanks', prompt: `${nm[0]}(${neg(x1)}, ${neg(y1)}) and ${nm[1]}(${neg(x2)}, ${neg(y2)})\nFind the length of ${s} with the distance formula. Fill in each step. Leave the last answer under the square root.`, facts: {x1, y1, x2, y2},
      lines: [[`(${neg(x2)} − ${par(x1)})² = `, {a: dx * dx}], [`(${neg(y2)} − ${par(y1)})² = `, {a: dy * dy}], [`${s} = √`, {a: sum}]],
      steps: ['Distance formula: subtract the x-values and square. Subtract the y-values and square. Add the two squares. Take the square root.',
        `x-values: ${neg(x2)} − ${par(x1)} = ${neg(dx)}, and ${par(dx)}² = ${dx * dx}.`, `y-values: ${neg(y2)} − ${par(y1)} = ${neg(dy)}, and ${par(dy)}² = ${dy * dy}.`,
        `Add: ${dx * dx} + ${dy * dy} = ${sum}. So ${s} = √${sum}` + (Number.isInteger(root) ? `, which is ${root}.` : '.')]};
  });
  const ROOTS = [[[20, 34, 26], 29], [[65, 37, 26], 29], [[5, 17, 8], 10], [[13, 10, 29], 26]];
  skill('dist-compare', '4-7', 'Use side lengths to decide if triangles are congruent', () => {
    const [t1, t2] = twoTriples(), [[a, b, c], alt] = pick(ROOTS), same = ri(0, 2) > 0, c2 = same ? c : alt, r = n => '√' + n;
    return {kind: 'mc', prompt: `△${t1.join('')}: ${t1[0]}${t1[1]} = ${r(a)}, ${t1[1]}${t1[2]} = ${r(b)}, ${t1[0]}${t1[2]} = ${r(c)}\n△${t2.join('')}: ${t2[0]}${t2[1]} = ${r(a)}, ${t2[1]}${t2[2]} = ${r(b)}, ${t2[0]}${t2[2]} = ${r(c2)}\nIs △${t1.join('')} ≅ △${t2.join('')}?`, facts: {a, b, c, c2},
      ...fixed(['Yes, by SSS', 'Yes, by SAS', 'No, one pair of sides does not match'], same ? 'Yes, by SSS' : 'No, one pair of sides does not match'),
      steps: same ? ['Compare the matching sides one pair at a time.', `${r(a)} = ${r(a)}, ${r(b)} = ${r(b)} and ${r(c)} = ${r(c)}.`, 'All three pairs of sides are equal. Side, Side, Side is SSS.']
        : ['Compare the matching sides one pair at a time.', `${r(a)} = ${r(a)} and ${r(b)} = ${r(b)}, but ${r(c)} is not equal to ${r(c2)}.`, 'One pair of matching sides is not equal, so the triangles are not congruent.']};
  });

  // ---------- 4-8 ----------
  const COORD = [
    ['A right triangle has legs of length a and 2a. The right angle is at the origin and the legs are on the axes. Which could be the other two corners?', '(a, 0) and (0, 2a)', ['(a, 2a) and (2a, a)', '(a, a) and (2a, 2a)', '(2a, 2a) and (a, 0)'], ['The right angle is at (0, 0).', 'One leg goes along the x-axis, a units: (a, 0).', 'The other leg goes up the y-axis, 2a units: (0, 2a).']],
    ['An isosceles triangle has its base on the x-axis from (0, 0) to (2a, 0). Its height is b. Where is the top corner?', '(a, b)', ['(2a, b)', '(0, b)', '(b, a)'], ['The top corner of an isosceles triangle is above the middle of the base.', 'The middle of the base is at x = a.', 'The height is b, so the top corner is (a, b).']],
    ['A is (0, 2a) and B is (2a, 0). What is the midpoint of segment AB?', '(a, a)', ['(2a, 2a)', '(0, 0)', '(a, 2a)'], ['Midpoint: average the x-values and average the y-values.', 'x-values: (0 + 2a) ÷ 2 = a.', 'y-values: (2a + 0) ÷ 2 = a. The midpoint is (a, a).']],
    ['Segment CM has slope 1. Segment AB has slope −1. What does that show?', 'CM is perpendicular to AB', ['CM is parallel to AB', 'CM is congruent to AB', 'M is the midpoint of AB'], ['Multiply the slopes: 1 × (−1) = −1.', 'Slopes that multiply to −1 belong to perpendicular lines.']],
    ['You are placing a triangle on the coordinate plane for a coordinate proof. Where is a good place for one corner?', 'At the origin (0, 0)', ['In the third quadrant', 'At (7, 9)', 'It does not matter'], ['Zeros make the algebra simple.', 'Put one corner at the origin and one side on an axis.']],
    ['Which formula finds the length of a segment on the coordinate plane?', 'Distance formula', ['Midpoint formula', 'Slope formula', 'Exterior Angle Theorem'], ['Length means distance between the two endpoints.', 'The distance formula finds it.']],
    ['Two segments have the same slope. What does that show?', 'They are parallel', ['They are perpendicular', 'They are congruent', 'They share a midpoint'], ['Equal slopes mean the same steepness.', 'Lines with equal slopes are parallel.']]
  ];
  skill('coord-place', '4-8', 'Coordinate proof: placing and reading a figure', used => {
    const fresh = COORD.filter(c => !used || !used.has(c[0])), c = pick(fresh.length ? fresh : COORD); if (used) used.add(c[0]);
    return {kind: 'mc', prompt: c[0], facts: {}, ...mixed([c[1], ...c[2]], c[1]), steps: c[3]};
  });

  // ---------- vocabulary ----------
  const VOCAB = [
    ['4-1', 'a', 'acute triangle', 'A triangle with three angles that are each less than 90°.'],
    ['4-1', 'a', 'obtuse triangle', 'A triangle with one angle that is more than 90°.'],
    ['4-1', 'a', 'right triangle', 'A triangle with one 90° angle.'],
    ['4-1', 'a', 'equiangular triangle', 'A triangle with three congruent angles.'],
    ['4-1', 's', 'scalene triangle', 'A triangle with no congruent sides.'],
    ['4-1', 's', 'isosceles triangle', 'A triangle with at least two congruent sides.'],
    ['4-1', 's', 'equilateral triangle', 'A triangle with three congruent sides.'],
    ['4-2', 'p', 'exterior angle', 'An angle formed by one side of a triangle and the extension of another side.'],
    ['4-2', 'p', 'remote interior angles', 'The two angles inside a triangle that do not touch a given exterior angle.'],
    ['4-4', 'p', 'included angle', 'The angle between two sides of a triangle.'],
    ['4-5', 'p', 'included side', 'The side between two angles of a triangle.'],
    ['4-6', 'p', 'vertex angle', 'In an isosceles triangle, the angle formed by the two congruent sides.'],
    ['4-6', 'p', 'base angles', 'In an isosceles triangle, the two angles across from the congruent sides.'],
    ['4-3', 'r', 'corresponding parts', 'The matching sides and matching angles of two congruent figures.'],
    ['4-3', 'r', 'CPCTC', 'The reason you use to say that matching parts are congruent, after the triangles are proven congruent.'],
    ['4-2', 'r', 'corollary', 'A statement that follows easily from a theorem that is already proven.'],
    ['4-2', 'r', 'auxiliary line', 'An extra line or segment drawn in a figure to help with a proof.'],
    ['4-5', 'r', 'flow proof', 'A proof that uses boxes and arrows to show the order of the steps.'],
    ['4-8', 'r', 'coordinate proof', 'A proof that uses a figure on the coordinate plane and algebra.'],
    ['4-7', 't', 'reflection', 'A transformation that flips a figure over a line.'],
    ['4-7', 't', 'translation', 'A transformation that slides a figure. Every point moves the same distance in the same direction.'],
    ['4-7', 't', 'rotation', 'A transformation that turns a figure around a fixed point.'],
    ['4-7', 't', 'congruence transformation', 'A move that changes where a figure is, but keeps its size and shape.']
  ];
  skill('vocab', '4-1', 'Vocabulary', used => {
    const fresh = VOCAB.filter(v => !used || !used.has(v[2])), v = pick(fresh.length ? fresh : VOCAB); if (used) used.add(v[2]);
    const same = shuffle(VOCAB.filter(o => o[1] === v[1] && o !== v)).map(o => o[2]), rest = shuffle(VOCAB.filter(o => o[1] !== v[1])).map(o => o[2]);
    return {kind: 'mc', lesson: v[0], prompt: `Which term matches this meaning?\n“${v[3]}”`, facts: {term: v[2]}, ...mixed([v[2], ...[...same, ...rest].slice(0, 3)], v[2]), steps: [`${v[2][0].toUpperCase() + v[2].slice(1)}: ${v[3]}`]};
  });

  // A full practice test: the same kinds of questions as the Practice Test in the book, in lesson order.
  D.quiz.blueprint = ['vocab', 'cls-angles', 'cls-sides', 'iso-sides-x', 'ang-sum', 'ext-angle', 'bowtie-angles', 'corr-parts', 'corr-algebra', 'cong-angle',
    'which-shortcut', 'which-shortcut', 'which-shortcut', 'need-what', 'proof-reason', 'proof-reason', 'iso-base', 'equi-x', 'transform-type', 'dist', 'dist-compare', 'coord-place'];
  // "Practice this lesson" draws from these kinds of questions.
  D.quiz.byLesson = {
    '4-1': ['cls-angles', 'cls-sides', 'iso-sides-x'], '4-2': ['ang-sum', 'ext-angle', 'right-acute', 'bowtie-angles'], '4-3': ['corr-parts', 'corr-algebra', 'cong-angle'],
    '4-4': ['which-shortcut', 'need-what', 'proof-reason'], '4-5': ['which-shortcut', 'need-what', 'proof-reason'], '4-6': ['iso-base', 'equi-x'],
    '4-7': ['transform-type', 'dist', 'dist-compare'], '4-8': ['coord-place', 'dist']
  };
})();

/* ===== Proof Workshop: triangle congruence proofs =====
   Four stages per proof: watch the steps, choose the reasons, put the steps in a valid order, explain it.
   Each step: s = statement, r = reason id, did = what she did in plain words, needs = steps that must come first.
   Reason names are the textbook's. Where her teacher's Chapter 2 Reasons Bank has the same reason, its name is used. */
(() => {
  const D = GEO_DATA, G = D._G, {fig, w, s} = G;
  Object.assign(D.reasons, {
    given: {name: 'Given', short: 'Given', did: 'I copied it from the problem, or from a mark on the picture.'},
    refl: {name: 'Reflexive Property of Congruence', short: 'Reflexive Prop.', did: 'Both triangles share this side. Anything is congruent to itself.', notes: 'A shared side: BD ≅ BD'},
    vert: {name: 'Vertical Angles Theorem', short: 'Vert. ∠s Thm.', did: 'Two angles are across from each other in an X, so they are congruent.', notes: 'Vertical angles → congruent'},
    altint: {name: 'Alternate Interior Angles Theorem', short: 'Alt. Int. ∠s Thm.', did: 'Two lines are parallel and another line crosses them. The two angles between the parallel lines, on opposite sides of the crossing line, are congruent. They make a Z shape.', notes: 'Parallel lines → alternate interior angles are congruent'},
    defmid: {name: 'Definition of Midpoint', short: 'Def. of midpoint', did: 'A midpoint cuts a segment into two congruent pieces.', notes: 'If M is the midpoint of AB, then AM ≅ MB'},
    defbisect: {name: 'Definition of an Angle Bisector', short: 'Def. of ∠ bisector', did: 'A bisector cuts an angle into two congruent angles.', notes: 'An angle bisector divides an angle into two equal parts.'},
    defperp: {name: 'Definition of Perpendicular', short: 'Def. of ⊥', did: 'Perpendicular lines form right angles.', notes: 'Perpendicular lines form right angles.'},
    rightcong: {name: 'All right angles are congruent', short: 'Rt. ∠s are ≅', did: 'Both angles are right angles, so they are congruent.', notes: 'Every right angle is 90°'},
    defequi: {name: 'Definition of an Equilateral Triangle', short: 'Def. of equilateral △', did: 'All three sides of an equilateral triangle are congruent.'},
    sss: {name: 'SSS', short: 'SSS', did: 'Three pairs of sides are congruent: Side, Side, Side.', notes: 'Side-Side-Side: three pairs of sides'},
    sas: {name: 'SAS', short: 'SAS', did: 'Two pairs of sides and the angle between them are congruent: Side, Angle, Side.', notes: 'Side-Angle-Side: the angle is between the two sides'},
    asa: {name: 'ASA', short: 'ASA', did: 'Two pairs of angles and the side between them are congruent: Angle, Side, Angle.', notes: 'Angle-Side-Angle: the side is between the two angles'},
    aas: {name: 'AAS', short: 'AAS', did: 'Two pairs of angles and a side that is not between them are congruent: Angle, Angle, Side.', notes: 'Angle-Angle-Side: the side is not between the two angles'},
    cpctc: {name: 'CPCTC', short: 'CPCTC', did: 'The triangles are already proven congruent, so their matching parts are congruent.', notes: 'Corresponding Parts of Congruent Triangles are Congruent'},
    isos: {name: 'Isosceles Triangle Theorem', short: 'Isos. △ Thm.', did: 'Two sides of one triangle are congruent, so the angles across from them are congruent.', notes: 'Congruent sides → congruent base angles'},
    isosconv: {name: 'Converse of the Isosceles Triangle Theorem', short: 'Conv. of Isos. △ Thm.', did: 'Two angles of one triangle are congruent, so the sides across from them are congruent.', notes: 'Congruent angles → congruent sides across from them'},
    anglesum: {name: 'Triangle Angle-Sum Theorem', short: '△ Angle-Sum Thm.', did: 'The three angles of a triangle add to 180.', notes: 'm∠A + m∠B + m∠C = 180'},
    extangle: {name: 'Exterior Angle Theorem', short: 'Ext. ∠ Thm.', did: 'An exterior angle equals the sum of its two remote interior angles.', notes: 'Exterior angle = remote interior + remote interior'},
    third: {name: 'Third Angles Theorem', short: 'Third ∠s Thm.', did: 'Two pairs of angles in two triangles are congruent, so the third pair is congruent too.', notes: 'Two pairs of angles congruent → third pair congruent'}
  });
  Object.assign(D.reasonMixups, {
    given: ['refl', 'cpctc'], refl: ['cpctc', 'vert'], vert: ['altint', 'refl'], altint: ['vert', 'defbisect'], defmid: ['defbisect', 'refl'], defbisect: ['defmid', 'vert'],
    defperp: ['rightcong', 'defbisect'], rightcong: ['defperp', 'vert'], defequi: ['isos', 'refl'], sss: ['sas', 'asa', 'aas'], sas: ['sss', 'asa', 'aas'], asa: ['sss', 'sas', 'aas'], aas: ['sss', 'sas', 'asa'],
    cpctc: ['refl', 'sss'], isos: ['isosconv', 'cpctc'], isosconv: ['isos', 'cpctc'], anglesum: ['extangle', 'third'], extangle: ['anglesum', 'vert'], third: ['anglesum', 'cpctc']
  });
  D.reasonFinder = [
    {title: 'It came from the problem', ids: ['given']},
    {title: 'I found a free pair in the picture', ids: ['refl', 'vert', 'altint']},
    {title: 'The problem says midpoint, bisects or perpendicular', ids: ['defmid', 'defbisect', 'defperp', 'rightcong']},
    {title: 'I have three pairs. Now I name the shortcut', ids: ['sss', 'sas', 'asa', 'aas']},
    {title: 'The triangles are already congruent', ids: ['cpctc']},
    {title: 'One triangle with equal sides or equal angles', ids: ['isos', 'isosconv', 'defequi']},
    {title: 'Angle sums', ids: ['anglesum', 'extangle', 'third']}
  ];
  D.reasonBank = [
    {title: 'From the problem', ids: ['given']},
    {title: 'Definitions', ids: ['defmid', 'defbisect', 'defperp', 'defequi']},
    {title: 'Properties', ids: ['refl']},
    {title: 'Triangle congruence', ids: ['sss', 'sas', 'asa', 'aas', 'cpctc']},
    {title: 'Theorems about angles and lines', ids: ['vert', 'altint', 'rightcong', 'anglesum', 'extangle', 'third']},
    {title: 'Theorems about isosceles triangles', ids: ['isos', 'isosconv']}
  ];

  const proofFrame = 'We are given ___. Also ___ by ___. That gives ___ pairs. So △___ ≅ △___ by ___.';
  // angles: 'AB' = a side, 'ABD' = the angle at B, ['1', 'WXZ'] = angle named 1 that sits at X.
  const hlMap = (P, list, r) => Object.fromEntries(list.map(k => Array.isArray(k) ? [k[0], w(P, k[1], k[2] || r)] : [k, k.length === 2 ? s(P, k) : w(P, k, r)]));
  const add = o => D.workshop.push({group: 'proof', visualText: '', frame: proofFrame, ...o});

  // 1. Shared side, SSS
  const K = {A: [70, 112], B: [180, 30], C: [290, 112], D: [180, 226]};
  const kite = desc => fig({W: 360, H: 256, pts: K, segs: ['AB', 'CB', 'AD', 'CD', 'BD'], desc});
  add({id: 'w-sss-shared', lesson: '4-4', source: 'New practice problem', title: 'A shared side gives the third S',
    prompt: 'Given: AB ≅ CB and AD ≅ CD. Prove: △ABD ≅ △CBD.',
    visual: kite('A kite shape ABCD. Segment BD goes from the top corner B to the bottom corner D. It splits the shape into triangle ABD on the left and triangle CBD on the right.'),
    visualText: 'Segment BD splits the shape into two triangles: △ABD on the left and △CBD on the right. Both triangles use side BD.',
    steps: [
      {id: 'a', s: 'AB ≅ CB', r: 'given', did: 'It is in the Given line. This is a pair of sides: S.', needs: []},
      {id: 'b', s: 'AD ≅ CD', r: 'given', did: 'It is in the Given line. This is a second pair of sides: S.', needs: []},
      {id: 'c', s: 'BD ≅ BD', r: 'refl', did: 'Both triangles share side BD. A side is congruent to itself. This is a third pair of sides: S.', needs: []},
      {id: 'd', s: '△ABD ≅ △CBD', r: 'sss', did: 'I have three pairs of sides: S, S, S.', needs: ['a', 'b', 'c']}
    ],
    check: 'Count the pairs: S, S, S. The last line matches the Prove line.',
    explainPrompt: 'Explain why △ABD ≅ △CBD. Say each step in order and name its reason.',
    model: 'We are given AB ≅ CB and AD ≅ CD. BD ≅ BD by the Reflexive Property of Congruence. That is three pairs of sides, so △ABD ≅ △CBD by SSS.',
    key: 'Chain: AB ≅ CB (Given); AD ≅ CD (Given); BD ≅ BD (Reflexive Property of Congruence); △ABD ≅ △CBD (SSS). The first three steps can come in any order. The SSS step must come last.',
    angles: hlMap(K, ['AB', 'CB', 'AD', 'CD', 'BD']), hl: {a: 'AB CB', b: 'AD CD', c: 'BD', d: 'AB CB|AD CD|BD'}});

  // 2. Vertical angles, SAS
  const X = {A: [66, 40], B: [66, 200], C: [294, 200], D: [294, 40], E: [180, 120]};
  add({id: 'w-sas-vertical', lesson: '4-4', source: 'New practice problem', title: 'Vertical angles give the A',
    prompt: 'Given: E is the midpoint of AC. E is the midpoint of BD. Prove: △AEB ≅ △CED.',
    visual: fig({W: 360, H: 240, pts: X, segs: ['AC', 'BD', 'AB', 'CD'], nameAt: {E: [0, -22]}, desc: 'Segments AC and BD cross at E. Triangle AEB is on the left and triangle CED is on the right.'}),
    visualText: 'Segments AC and BD cross at E and make an X. △AEB is on the left. △CED is on the right.',
    steps: [
      {id: 'a', s: 'E is the midpoint of AC and of BD', r: 'given', did: 'It is in the Given line.', needs: []},
      {id: 'b', s: 'AE ≅ CE', r: 'defmid', did: 'E is the midpoint of AC, so it cuts AC into two congruent pieces. This is a pair of sides: S.', needs: ['a']},
      {id: 'c', s: 'BE ≅ DE', r: 'defmid', did: 'E is the midpoint of BD, so it cuts BD into two congruent pieces. This is a second pair of sides: S.', needs: ['a']},
      {id: 'd', s: '∠AEB ≅ ∠CED', r: 'vert', did: '∠AEB and ∠CED are across from each other in the X. This is a pair of angles: A.', needs: []},
      {id: 'e', s: '△AEB ≅ △CED', r: 'sas', did: 'I have S, A, S. The angle at E is between the two sides.', needs: ['b', 'c', 'd']}
    ],
    check: 'In each triangle the angle at E is between the two marked sides. That is why it is SAS.',
    explainPrompt: 'Explain why △AEB ≅ △CED. Say each step in order and name its reason.',
    model: 'E is the midpoint of AC and of BD, so AE ≅ CE and BE ≅ DE by the Definition of Midpoint. ∠AEB ≅ ∠CED by the Vertical Angles Theorem. The angle is between the two sides, so △AEB ≅ △CED by SAS.',
    key: 'Chain: Given; AE ≅ CE and BE ≅ DE (Definition of Midpoint); ∠AEB ≅ ∠CED (Vertical Angles Theorem); △AEB ≅ △CED (SAS). The midpoint steps need the Given first. The SAS step needs both side pairs and the angle pair.',
    angles: hlMap(X, ['AE', 'CE', 'BE', 'DE', 'AEB', 'CED'], 40), hl: {a: 'AE CE|BE DE', b: 'AE CE', c: 'BE DE', d: 'AEB CED', e: 'AE CE|AEB CED|BE DE'}});

  // 3. Angle bisector, AAS (like Example 5 in the book)
  const T = {P: [180, 36], R: [64, 216], S: [296, 216], Q: [180, 216]};
  add({id: 'w-aas-bisector', lesson: '4-5', source: 'Like the book, Lesson 4-5 Example 5', title: 'A bisector and a shared side: AAS',
    prompt: 'Given: PQ bisects ∠RPS. ∠R ≅ ∠S. Prove: △RPQ ≅ △SPQ.',
    visual: fig({W: 360, H: 250, pts: T, segs: ['PR', 'PS', 'RS', 'PQ'], nameAt: {Q: [0, 20]}, desc: 'Triangle RPS. Segment PQ goes from the top corner P down to Q on side RS.'}),
    visualText: 'PQ goes from the top corner P down to Q on side RS. △RPQ is on the left and △SPQ is on the right. Both use side PQ.',
    steps: [
      {id: 'a', s: 'PQ bisects ∠RPS', r: 'given', did: 'It is in the Given line.', needs: []},
      {id: 'b', s: '∠RPQ ≅ ∠SPQ', r: 'defbisect', did: 'PQ bisects ∠RPS, so it cuts the angle into two congruent angles. This is a pair of angles: A.', needs: ['a']},
      {id: 'c', s: '∠R ≅ ∠S', r: 'given', did: 'It is in the Given line. This is a second pair of angles: A.', needs: []},
      {id: 'd', s: 'PQ ≅ PQ', r: 'refl', did: 'Both triangles share side PQ. This is a pair of sides: S.', needs: []},
      {id: 'e', s: '△RPQ ≅ △SPQ', r: 'aas', did: 'I have A, A, S. Side PQ is not between the two marked angles.', needs: ['b', 'c', 'd']}
    ],
    check: 'Side PQ touches the angle at P but not the angle at R. So it is not between them. That is why it is AAS and not ASA.',
    explainPrompt: 'Explain why △RPQ ≅ △SPQ. Say each step in order and name its reason.',
    model: 'PQ bisects ∠RPS, so ∠RPQ ≅ ∠SPQ by the Definition of an Angle Bisector. ∠R ≅ ∠S is given. PQ ≅ PQ by the Reflexive Property of Congruence. That is two pairs of angles and a side that is not between them, so △RPQ ≅ △SPQ by AAS.',
    key: 'Chain: Given; ∠RPQ ≅ ∠SPQ (Definition of an Angle Bisector); ∠R ≅ ∠S (Given); PQ ≅ PQ (Reflexive Property of Congruence); △RPQ ≅ △SPQ (AAS). ASA is not correct here because PQ is not between ∠R and ∠RPQ.',
    angles: hlMap(T, ['RPQ', 'SPQ', ['R', 'PRQ'], ['S', 'PSQ'], 'PQ'], 46), hl: {a: 'RPQ SPQ', b: 'RPQ SPQ', c: 'R S', d: 'PQ', e: 'RPQ SPQ|R S|PQ'}});

  // 4. Kite with two bisected angles, ASA (Study Guide and Review #30)
  const Y = {W: [180, 34], X: [72, 112], Z: [288, 112], Y: [180, 244]};
  add({id: 'w-asa-kite', lesson: '4-5', source: 'Study Guide and Review, #30', title: 'The kite: two bisected angles',
    prompt: 'Given: WY bisects ∠XWZ. WY bisects ∠XYZ. Prove: △WXY ≅ △WZY.',
    visual: fig({W: 360, H: 274, pts: Y, segs: ['WX', 'WZ', 'XY', 'ZY', 'WY'], desc: 'A kite WXYZ. Segment WY goes from the top corner W to the bottom corner Y.'}),
    visualText: 'WY goes from the top corner W to the bottom corner Y. △WXY is on the left and △WZY is on the right. Both use side WY.',
    steps: [
      {id: 'a', s: 'WY bisects ∠XWZ and ∠XYZ', r: 'given', did: 'It is in the Given line.', needs: []},
      {id: 'b', s: '∠XWY ≅ ∠ZWY', r: 'defbisect', did: 'WY bisects ∠XWZ, so it cuts that angle into two congruent angles. This is a pair of angles: A.', needs: ['a']},
      {id: 'c', s: '∠XYW ≅ ∠ZYW', r: 'defbisect', did: 'WY bisects ∠XYZ, so it cuts that angle into two congruent angles. This is a second pair of angles: A.', needs: ['a']},
      {id: 'd', s: 'WY ≅ WY', r: 'refl', did: 'Both triangles share side WY. This is a pair of sides: S.', needs: []},
      {id: 'e', s: '△WXY ≅ △WZY', r: 'asa', did: 'I have A, S, A. Side WY is between the two marked angles.', needs: ['b', 'c', 'd']}
    ],
    check: 'Side WY runs from the angle at W to the angle at Y. It is between them. That is why it is ASA.',
    explainPrompt: 'Explain why △WXY ≅ △WZY. Say each step in order and name its reason.',
    model: 'WY bisects ∠XWZ and ∠XYZ, so ∠XWY ≅ ∠ZWY and ∠XYW ≅ ∠ZYW by the Definition of an Angle Bisector. WY ≅ WY by the Reflexive Property of Congruence. The side is between the two angles, so △WXY ≅ △WZY by ASA.',
    key: 'Chain: Given; ∠XWY ≅ ∠ZWY and ∠XYW ≅ ∠ZYW (Definition of an Angle Bisector); WY ≅ WY (Reflexive Property of Congruence); △WXY ≅ △WZY (ASA).',
    angles: hlMap(Y, ['XWY', 'ZWY', 'XYW', 'ZYW', 'WY'], 44), hl: {a: 'XWY ZWY|XYW ZYW', b: 'XWY ZWY', c: 'XYW ZYW', d: 'WY', e: 'XWY ZWY|WY|XYW ZYW'}});

  // 5. Parallel sides, ASA (Practice Test #10)
  const Q = {X: [112, 44], Y: [304, 44], Z: [248, 214], W: [56, 214]};
  add({id: 'w-asa-parallel', lesson: '4-5', source: 'Practice Test, #10', title: 'Parallel lines give two pairs of angles',
    prompt: 'Given: XY ∥ WZ and XW ∥ YZ. Prove: △XWZ ≅ △ZYX.',
    visual: fig({W: 360, H: 250, pts: Q, segs: ['XY', 'YZ', 'ZW', 'WX', 'XZ'], angs: {WXZ: ['1', 40], YXZ: ['2', 46], YZX: ['3', 40], WZX: ['4', 46]}, angSize: 16,
      desc: 'A four-sided figure XYZW with segment XZ from the top left corner to the bottom right corner. At X, angle 1 is beside side XW and angle 2 is beside side XY. At Z, angle 4 is beside side ZW and angle 3 is beside side ZY.'}),
    visualText: 'XZ goes from corner X to corner Z. At X: ∠1 is next to side XW and ∠2 is next to side XY. At Z: ∠4 is next to side ZW and ∠3 is next to side ZY.',
    steps: [
      {id: 'a', s: 'XY ∥ WZ and XW ∥ YZ', r: 'given', did: 'It is in the Given line.', needs: []},
      {id: 'b', s: '∠2 ≅ ∠4', r: 'altint', did: 'XY and WZ are parallel, and XZ crosses both. ∠2 and ∠4 are between the parallel lines, on opposite sides of XZ. This is a pair of angles: A.', needs: ['a']},
      {id: 'c', s: '∠1 ≅ ∠3', r: 'altint', did: 'XW and YZ are parallel, and XZ crosses both. ∠1 and ∠3 are between the parallel lines, on opposite sides of XZ. This is a second pair of angles: A.', needs: ['a']},
      {id: 'd', s: 'XZ ≅ ZX', r: 'refl', did: 'Both triangles share side XZ. This is a pair of sides: S.', needs: []},
      {id: 'e', s: '△XWZ ≅ △ZYX', r: 'asa', did: 'I have A, S, A. Side XZ is between the two marked angles in each triangle.', needs: ['b', 'c', 'd']}
    ],
    check: 'In △XWZ the angles are ∠1 and ∠4, and XZ is between them. In △ZYX the angles are ∠3 and ∠2, and XZ is between them.',
    explainPrompt: 'Explain why △XWZ ≅ △ZYX. Say each step in order and name its reason.',
    model: 'XY ∥ WZ, so ∠2 ≅ ∠4 by the Alternate Interior Angles Theorem. XW ∥ YZ, so ∠1 ≅ ∠3 by the Alternate Interior Angles Theorem. XZ ≅ ZX by the Reflexive Property of Congruence. The side is between the two angles, so △XWZ ≅ △ZYX by ASA.',
    key: 'Chain: Given; ∠2 ≅ ∠4 (Alternate Interior Angles Theorem, from XY ∥ WZ); ∠1 ≅ ∠3 (Alternate Interior Angles Theorem, from XW ∥ YZ); XZ ≅ ZX (Reflexive Property of Congruence); △XWZ ≅ △ZYX (ASA). She may name the angles with three letters: ∠1 is ∠WXZ, ∠2 is ∠YXZ, ∠3 is ∠YZX, ∠4 is ∠WZX.',
    angles: hlMap(Q, [['1', 'WXZ'], ['2', 'YXZ'], ['3', 'YZX'], ['4', 'WZX'], 'XZ'], 62), hl: {a: '2 4|1 3', b: '2 4', c: '1 3', d: 'XZ', e: '1 3|XZ|2 4'}});

  // 6. Parallel and congruent sides, ASA (Study Guide and Review #29)
  const V = {A: [76, 44], D: [284, 44], B: [76, 206], C: [284, 206], E: [180, 125]};
  add({id: 'w-asa-rectangle', lesson: '4-5', source: 'Study Guide and Review, #29', title: 'Parallel sides and crossing segments',
    prompt: 'Given: AB ∥ DC and AB ≅ DC. Prove: △ABE ≅ △CDE.',
    visual: fig({W: 360, H: 246, pts: V, segs: ['AB', 'DC', 'AD', 'BC', 'AC', 'BD'], nameAt: {E: [0, -22]}, desc: 'A four-sided figure with A at the top left, D at the top right, B at the bottom left and C at the bottom right. Segments AC and BD cross at E.'}),
    visualText: 'AB is the left side and DC is the right side. Segments AC and BD cross at E. △ABE is on the left and △CDE is on the right.',
    steps: [
      {id: 'a', s: 'AB ∥ DC', r: 'given', did: 'It is in the Given line.', needs: []},
      {id: 'b', s: '∠BAE ≅ ∠DCE', r: 'altint', did: 'AB and DC are parallel, and AC crosses both. ∠BAE and ∠DCE are between the parallel lines, on opposite sides of AC. This is a pair of angles: A.', needs: ['a']},
      {id: 'c', s: 'AB ≅ DC', r: 'given', did: 'It is in the Given line. This is a pair of sides: S.', needs: []},
      {id: 'd', s: '∠ABE ≅ ∠CDE', r: 'altint', did: 'AB and DC are parallel, and BD crosses both. ∠ABE and ∠CDE are between the parallel lines, on opposite sides of BD. This is a second pair of angles: A.', needs: ['a']},
      {id: 'e', s: '△ABE ≅ △CDE', r: 'asa', did: 'I have A, S, A. Side AB is between the angles at A and B. Side DC is between the angles at C and D.', needs: ['b', 'c', 'd']}
    ],
    check: 'Side AB joins corner A and corner B, so it is between those two angles. That is why it is ASA.',
    explainPrompt: 'Explain why △ABE ≅ △CDE. Say each step in order and name its reason.',
    model: 'AB ∥ DC, so ∠BAE ≅ ∠DCE and ∠ABE ≅ ∠CDE by the Alternate Interior Angles Theorem. AB ≅ DC is given. The side is between the two angles, so △ABE ≅ △CDE by ASA.',
    key: 'Chain: Given AB ∥ DC; ∠BAE ≅ ∠DCE (Alternate Interior Angles Theorem, transversal AC); ∠ABE ≅ ∠CDE (Alternate Interior Angles Theorem, transversal BD); AB ≅ DC (Given); △ABE ≅ △CDE (ASA). Also valid: one pair of alternate interior angles, the vertical angles ∠AEB ≅ ∠CED and AB ≅ DC, by AAS.',
    angles: hlMap(V, ['BAE', 'DCE', 'ABE', 'CDE', 'AB', 'DC'], 44), hl: {a: 'AB DC', b: 'BAE DCE', c: 'AB DC', d: 'ABE CDE', e: 'BAE DCE|AB DC|ABE CDE'}});

  // 7. SAS, then CPCTC
  add({id: 'w-cpctc-bisector', group: 'cpctc', lesson: '4-4', source: 'New practice problem', title: 'Prove the triangles, then use CPCTC',
    prompt: 'Given: BD bisects ∠ABC. AB ≅ CB. Prove: ∠A ≅ ∠C.',
    visual: kite('A kite shape ABCD. Segment BD goes from the top corner B to the bottom corner D.'),
    visualText: 'Segment BD splits the shape into △ABD on the left and △CBD on the right. ∠A and ∠C are the corners on the far left and far right.',
    steps: [
      {id: 'a', s: 'BD bisects ∠ABC', r: 'given', did: 'It is in the Given line.', needs: []},
      {id: 'b', s: '∠ABD ≅ ∠CBD', r: 'defbisect', did: 'BD bisects ∠ABC, so it cuts the angle into two congruent angles. This is a pair of angles: A.', needs: ['a']},
      {id: 'c', s: 'AB ≅ CB', r: 'given', did: 'It is in the Given line. This is a pair of sides: S.', needs: []},
      {id: 'd', s: 'BD ≅ BD', r: 'refl', did: 'Both triangles share side BD. This is a second pair of sides: S.', needs: []},
      {id: 'e', s: '△ABD ≅ △CBD', r: 'sas', did: 'I have S, A, S. The angle at B is between sides AB and BD.', needs: ['b', 'c', 'd']},
      {id: 'f', s: '∠A ≅ ∠C', r: 'cpctc', did: 'The triangles are congruent, so their matching parts are congruent. ∠A and ∠C are matching angles.', needs: ['e']}
    ],
    check: 'CPCTC comes after the triangles are proven congruent. It is always the last step in this kind of proof.',
    explainPrompt: 'Explain why ∠A ≅ ∠C. Say each step in order and name its reason.',
    frame: 'We are given ___. So ___ by ___. Also ___ by ___. So △___ ≅ △___ by ___. Then ___ by CPCTC.',
    model: 'BD bisects ∠ABC, so ∠ABD ≅ ∠CBD by the Definition of an Angle Bisector. AB ≅ CB is given. BD ≅ BD by the Reflexive Property of Congruence. The angle is between the two sides, so △ABD ≅ △CBD by SAS. Then ∠A ≅ ∠C by CPCTC.',
    key: 'Chain: Given; ∠ABD ≅ ∠CBD (Definition of an Angle Bisector); AB ≅ CB (Given); BD ≅ BD (Reflexive Property of Congruence); △ABD ≅ △CBD (SAS); ∠A ≅ ∠C (CPCTC). CPCTC must come after the triangle congruence. The Isosceles Triangle Theorem on △ABC is not available here because segment AC is not drawn; accept it only with a clear explanation.',
    angles: hlMap(K, ['ABD', 'CBD', 'AB', 'CB', 'BD', ['A', 'BAD'], ['C', 'BCD']], 40), hl: {a: 'ABD CBD', b: 'ABD CBD', c: 'AB CB', d: 'BD', e: 'AB CB|ABD CBD|BD', f: 'A C'}});

  // 8. Midpoint and perpendicular, SAS, then CPCTC
  const M = {A: [64, 208], B: [296, 208], C: [180, 40], M: [180, 208]};
  add({id: 'w-cpctc-perp', group: 'cpctc', lesson: '4-4', source: 'New practice problem', title: 'Midpoint and perpendicular, then CPCTC',
    prompt: 'Given: M is the midpoint of AB. CM ⟂ AB. Prove: CA ≅ CB.',
    visual: fig({W: 360, H: 244, pts: M, segs: ['AB', 'CA', 'CB', 'CM'], right: ['AMC'], nameAt: {M: [0, 20]}, desc: 'Triangle ABC with C at the top. Segment CM goes straight down from C to M on side AB. A box marks a right angle at M.'}),
    visualText: 'CM goes from the top corner C down to M on side AB. The box marks a right angle at M. △AMC is on the left and △BMC is on the right.',
    steps: [
      {id: 'a', s: 'M is the midpoint of AB', r: 'given', did: 'It is in the Given line.', needs: []},
      {id: 'b', s: 'AM ≅ BM', r: 'defmid', did: 'M is the midpoint of AB, so it cuts AB into two congruent pieces. This is a pair of sides: S.', needs: ['a']},
      {id: 'c', s: 'CM ⟂ AB', r: 'given', did: 'It is in the Given line.', needs: []},
      {id: 'd', s: '∠AMC and ∠BMC are right angles', r: 'defperp', did: 'CM is perpendicular to AB, and perpendicular lines form right angles.', needs: ['c']},
      {id: 'e', s: '∠AMC ≅ ∠BMC', r: 'rightcong', did: 'Both angles are right angles, so they are congruent. This is a pair of angles: A.', needs: ['d']},
      {id: 'f', s: 'CM ≅ CM', r: 'refl', did: 'Both triangles share side CM. This is a second pair of sides: S.', needs: []},
      {id: 'g', s: '△AMC ≅ △BMC', r: 'sas', did: 'I have S, A, S. The right angle at M is between sides AM and CM.', needs: ['b', 'e', 'f']},
      {id: 'h', s: 'CA ≅ CB', r: 'cpctc', did: 'The triangles are congruent, so their matching parts are congruent. CA and CB are matching sides.', needs: ['g']}
    ],
    check: 'The last line matches the Prove line. CPCTC came after the triangles were proven congruent.',
    explainPrompt: 'Explain why CA ≅ CB. Say each step in order and name its reason.',
    frame: 'We are given ___. So ___ by ___. Also ___ by ___. So △___ ≅ △___ by ___. Then ___ by CPCTC.',
    model: 'M is the midpoint of AB, so AM ≅ BM by the Definition of Midpoint. CM ⟂ AB, so ∠AMC and ∠BMC are right angles by the Definition of Perpendicular, and all right angles are congruent. CM ≅ CM by the Reflexive Property of Congruence. The angle is between the two sides, so △AMC ≅ △BMC by SAS. Then CA ≅ CB by CPCTC.',
    key: 'Chain: Given; AM ≅ BM (Definition of Midpoint); CM ⟂ AB (Given); ∠AMC and ∠BMC are right angles (Definition of Perpendicular); ∠AMC ≅ ∠BMC (all right angles are congruent); CM ≅ CM (Reflexive Property of Congruence); △AMC ≅ △BMC (SAS); CA ≅ CB (CPCTC). Accept going from perpendicular straight to congruent right angles in one sentence if both ideas are named.',
    angles: hlMap(M, ['AM', 'BM', 'AMC', 'BMC', 'CM', 'CA', 'CB'], 30), hl: {a: 'AM BM', b: 'AM BM', d: 'AMC BMC', e: 'AMC BMC', f: 'CM', g: 'AM BM|AMC BMC|CM', h: 'CA CB'}});

  // Every "name the shortcut" step offers all four shortcuts.
  for (const p of D.workshop) for (const st of p.steps) if (['sss', 'sas', 'asa', 'aas'].includes(st.r) && !st.opts) st.opts = ['sss', 'sas', 'asa', 'aas'];
  const order = ['w-sss-shared', 'w-sas-vertical', 'w-aas-bisector', 'w-asa-kite', 'w-asa-parallel', 'w-asa-rectangle', 'w-cpctc-bisector', 'w-cpctc-perp'];
  D.workshop.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
})();