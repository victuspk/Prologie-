// Reel Studio animation kit for explainroo scenes: "history on a map" with faceless silhouettes.
// Copy this file into a project folder (the skill does this) and: import * as K from './kit.js';
// Every helper takes the scene object `s` first. Coordinates are frame pixels (1080 x 1920 for Shorts).

export const AMBER = '#f2a541';
export const INK = '#0b101d';
export const NIGHT = '#0e1424';
export const RED = '#ff6b6b';

// Background: one dark gradient with a warm glow behind the subject.
export function backdrop(s, opt = {}) {
  s.short.backdrop({ color: opt.color || '#141c33', color2: opt.color2 || NIGHT, glow: opt.glow || AMBER, gx: opt.gx, gy: opt.gy, glowR: opt.glowR, pattern: opt.pattern || 'none', vignette: 0.6 });
}

// ---------- silhouettes (100 x 100 box, feet at y 100, facing right) ----------
function dogShape() {
  const p = new Path2D();
  p.ellipse(34, 80, 21, 19, 0, 0, Math.PI * 2);
  p.moveTo(16, 84); p.quadraticCurveTo(18, 62, 38, 54); p.quadraticCurveTo(48, 48, 54, 40); p.lineTo(68, 46); p.quadraticCurveTo(70, 58, 66, 72); p.lineTo(40, 80); p.closePath();
  p.ellipse(62, 60, 9, 14, -0.15, 0, Math.PI * 2);
  p.rect(57, 68, 9, 31); p.rect(49.5, 72, 7, 27);
  p.moveTo(53, 44); p.lineTo(57, 30); p.lineTo(70, 31); p.lineTo(68, 50); p.closePath();
  p.ellipse(64, 29, 12.5, 11, 0, 0, Math.PI * 2);
  p.ellipse(78, 33, 10.5, 6.2, 0.08, 0, Math.PI * 2);
  p.moveTo(90, 32); p.arc(88, 32, 2.8, 0, Math.PI * 2);
  p.moveTo(55, 24); p.lineTo(58.5, 13); p.lineTo(63.5, 21); p.closePath();
  p.moveTo(62, 21); p.lineTo(66.5, 12); p.lineTo(71, 23); p.closePath();
  p.ellipse(62, 99, 7, 2.2, 0, 0, Math.PI * 2);
  p.ellipse(30, 98.5, 11, 2.6, 0, 0, Math.PI * 2);
  return p;
}
const BODY = 'M36 33 Q50 27 64 33 L70 77 L61 77 L60 100 L53 100 L50 81 L47 100 L40 100 L39 77 L30 77 Z';
function personShape(hat) {
  const p = new Path2D(BODY);
  p.moveTo(58, 21); p.arc(50, 21, 8, 0, Math.PI * 2);
  if (hat === 'top') { p.rect(40, 9, 20, 3); p.rect(44, 1, 12, 9); }
  if (hat === 'helmet') { p.moveTo(38, 19); p.quadraticCurveTo(50, 2, 62, 19); p.lineTo(66, 21); p.lineTo(34, 21); p.closePath(); }
  if (hat === 'cap') { p.moveTo(41, 17); p.quadraticCurveTo(50, 7, 59, 17); p.lineTo(66, 18); p.lineTo(41, 19); p.closePath(); }
  return p;
}
function childShape() {
  const p = new Path2D('M38 52 Q50 47 62 52 L66 82 L59 82 L58 100 L52 100 L50 86 L48 100 L42 100 L41 82 L34 82 Z');
  p.moveTo(58, 41); p.arc(50, 41, 8.5, 0, Math.PI * 2);
  return p;
}

// kind: 'dog' | 'person' | 'soldier' | 'child'. hat: 'top' | 'helmet' | 'cap' | null. (x, y) = middle of the feet.
// wave: true raises one arm (person/child/soldier).
export function figure(s, kind, { x, y, size = 300, at = 0, out, flip = false, color = INK, rim = AMBER, gold = false, enter = 'fade', hat, wave = false, id }) {
  const h = kind === 'soldier' ? (hat === undefined ? 'helmet' : hat) : hat;
  return s.draw({ at, out, enter, dur: 0.5, id, box: { x, y: y - size / 2, w: size * 0.75, h: size } }, (ctx, life) => {
    ctx.save();
    ctx.translate(x, y - size);
    const breath = 1 + 0.018 * Math.sin(life.local * 2.4 + x * 0.01);
    ctx.translate(size / 2 * (flip ? 1 : 1) * 0, size * (1 - breath));
    ctx.scale((flip ? -1 : 1) * size / 100, size / 100 * breath);
    if (flip) ctx.translate(-100, 0);
    const fill = gold ? AMBER : color;
    const body = kind === 'dog' ? dogShape() : kind === 'child' ? childShape() : personShape(h);
    ctx.shadowColor = rim;
    for (const blur of [26, 8]) { ctx.shadowBlur = blur; ctx.fillStyle = fill; ctx.fill(body); }
    ctx.lineCap = 'round'; ctx.strokeStyle = fill; ctx.shadowBlur = 8;
    if (kind === 'dog') { ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(25, 56, 8, Math.PI * 0.35, Math.PI * 2.1); ctx.stroke(); }
    if (wave && kind !== 'dog') {
      const top = kind === 'child' ? 54 : 36, sway = Math.sin(life.local * 6) * 6;
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(62, top); ctx.lineTo(74 + sway, top - 22); ctx.stroke();
    }
    ctx.restore();
  });
}

// ---------- maps ----------
// data: a module made by tools/make-map.mjs ({ w, h, paths, points, lines }).
// view: { fx, fy, k } in map units (fx, fy = map point at the frame centre). `to` animates to a second view from `move`.
// Returns a function name -> { x, y } (frame position at the end view) and xy(mx, my).
export function map(s, data, { at = 0, out, view, to, move = 0, dur = 1.2, alpha = 1, cy, fill = '#1d2a47' }) {
  const cx = s.cx, CY = cy ?? s.full.h * 0.5;
  s.draw({ at, out, enter: 'fade', dur: 0.6, camera: false, overlap: true, box: { x: s.full.w / 2, y: s.full.h * 0.42, w: s.full.w, h: s.full.h * 0.84 } }, (ctx) => {
    const v = viewAt(s, view, to, move, dur);
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(cx, CY); ctx.scale(v.k, v.k); ctx.translate(-v.fx, -v.fy);
    ctx.shadowColor = AMBER; ctx.shadowBlur = 24 / v.k;
    ctx.fillStyle = fill; ctx.strokeStyle = AMBER; ctx.lineWidth = 2.2 / v.k;
    for (const d of data.paths) { const p = new Path2D(d); ctx.fill(p); ctx.stroke(p); }
    ctx.restore();
  });
  const v = to || view;
  const xy = (mx, my) => ({ x: cx + (mx - v.fx) * v.k, y: CY + (my - v.fy) * v.k });
  const pos = (name) => xy(...data.points[name]);
  pos.xy = xy;
  return pos;
}
function viewAt(s, view, to, move, dur) {
  if (!to) return view;
  const p = s.ease.inOut(s.clamp((s.t - s.time(move)) / dur, 0, 1));
  return { fx: s.lerp(view.fx, to.fx, p), fy: s.lerp(view.fy, to.fy, p), k: s.lerp(view.k, to.k, p) };
}

// A line through named map points (a front line, a border, a route) that draws itself over `dur` seconds.
export function mapLine(s, data, names, { view, at, out, dur = 1.5, color = RED, width = 9, dashed = false, cy }) {
  const CY = cy ?? s.full.h * 0.5;
  const pts = names.map((n) => data.points[n]).map(([mx, my]) => [s.cx + (mx - view.fx) * view.k, CY + (my - view.fy) * view.k]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  s.draw({ at, out, overlap: true, box: { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs) + 20, h: Math.max(...ys) - Math.min(...ys) + 20 } }, (ctx, life) => {
    const p = s.clamp(life.local / dur, 0, 1);
    let total = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    let left = total * p;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = 18; if (dashed) ctx.setLineDash([18, 14]);
    ctx.beginPath(); ctx.moveTo(...pts[0]);
    for (let i = 1; i < pts.length && left > 0; i++) {
      const f = Math.min(1, left / seg[i - 1]);
      ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f);
      left -= seg[i - 1];
    }
    ctx.stroke(); ctx.restore();
  });
}

// A glowing dot with a pulsing ring, and a label (above by default; below / left).
export function pin(s, { x, y, at, label, out, below = false, left = false, color = AMBER }) {
  s.draw({ at, out, enter: 'pop', dur: 0.4, box: { x, y, w: 40, h: 40 } }, (ctx, life) => {
    const r = 12 + (life.local * 30) % 40;
    ctx.strokeStyle = color; ctx.globalAlpha *= Math.max(0, 1 - ((life.local * 30) % 40) / 40);
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  });
  if (label) s.text(label, { x: left ? x - 160 : x, y: left ? y - 80 : below ? y + 70 : y - 70, size: 56, bold: true, color: '#ffffff', at, out, bg: 'rgba(14,20,36,0.85)', padding: 14, radius: 12 });
}

// ---------- weather and light ----------
// kind: 'rain' | 'snow' | 'dust' (slow floating motes, keeps a still frame alive).
export function weather(s, { at, out, kind = 'rain' }) {
  const snow = kind === 'snow';
  s.draw({ at, out, enter: 'fade', dur: 0.4, camera: false, overlap: true, box: { x: s.full.w / 2, y: s.full.h * 0.4, w: s.full.w, h: s.full.h * 0.8 } }, (ctx, life) => {
    const dust = kind === 'dust';
    if (dust) {
      for (let i = 0; i < 46; i++) {
        const x = (s.rand(i) * s.full.w + Math.sin(life.local * 0.4 + i) * 40) % s.full.w;
        const y = s.full.h * 0.85 - ((s.rand(i + 300) * s.full.h * 0.85 + life.local * (18 + s.rand(i + 600) * 26)) % (s.full.h * 0.85));
        ctx.fillStyle = `rgba(255,220,160,${0.25 + 0.35 * s.rand(i + 900)})`; ctx.beginPath(); ctx.arc(x, y, 2 + s.rand(i + 1200) * 3, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    const n = snow ? 70 : 110;
    ctx.strokeStyle = 'rgba(170,200,255,0.55)'; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    for (let i = 0; i < n; i++) {
      const x = s.rand(i) * s.full.w;
      const speed = snow ? 140 + s.rand(i + 300) * 80 : 1400 + s.rand(i + 300) * 600;
      const y = (s.rand(i + 600) * s.full.h * 0.85 + life.local * speed) % (s.full.h * 0.85);
      if (snow) { ctx.beginPath(); ctx.arc(x + Math.sin(life.local * 2 + i) * 14, y, 5 + s.rand(i + 900) * 5, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 40); ctx.stroke(); }
    }
  });
}

// Small flickering flames (candles) at the given points.
export function candles(s, points, { at, out, size = 1 }) {
  s.draw({ at, out, enter: 'fade', dur: 0.6, overlap: true, box: { x: s.full.w / 2, y: s.full.h / 2, w: s.full.w, h: s.full.h } }, (ctx, life) => {
    points.forEach(([x, y], i) => {
      const f = 1 + Math.sin(life.local * 9 + i * 1.7) * 0.15;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 46 * size * f);
      g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 46 * size * f, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd77a'; ctx.beginPath(); ctx.ellipse(x, y, 5 * size, 11 * size * f, 0, 0, Math.PI * 2); ctx.fill();
    });
  });
}

// A dark Christmas tree silhouette with candle lights. (x, y) = bottom centre.
export function tree(s, { x, y, size = 260, at, out }) {
  s.draw({ at, out, enter: 'rise', dur: 0.5, box: { x, y: y - size / 2, w: size * 0.7, h: size } }, (ctx, life) => {
    const w = size * 0.6;
    ctx.save(); ctx.shadowColor = AMBER; ctx.shadowBlur = 20; ctx.fillStyle = INK;
    for (let i = 0; i < 3; i++) {
      const top = y - size + i * size * 0.25, base = y - size * 0.55 + i * size * 0.22, half = w * (0.3 + i * 0.2);
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + half, base); ctx.lineTo(x - half, base); ctx.closePath(); ctx.fill();
    }
    ctx.fillRect(x - size * 0.04, y - size * 0.12, size * 0.08, size * 0.12);
    ctx.shadowBlur = 0;
    const lights = [[0, -0.86], [-0.1, -0.66], [0.12, -0.6], [-0.2, -0.42], [0.18, -0.38], [-0.28, -0.2], [0.05, -0.25], [0.3, -0.18]];
    lights.forEach(([dx, dy], i) => {
      const f = 0.7 + 0.3 * Math.sin(life.local * 7 + i * 2.1);
      ctx.fillStyle = `rgba(255,215,120,${f})`; ctx.beginPath(); ctx.arc(x + dx * size, y + dy * size, size * 0.025, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  });
}

// ---------- ground and structures ----------
// A floor from just above the captions to the bottom of the frame. style: 'platform' | 'mud' | 'street'.
export function floor(s, { at = 0, style = 'platform', sign, signColor = '#f4ecd8' } = {}) {
  const y = s.safe.bottom - 40;
  const top = style === 'mud' ? '#2b2a26' : style === 'street' ? '#272c38' : '#2a3352';
  s.draw({ at, camera: false, overlap: true, box: { x: s.full.w / 2, y: (y + s.full.h) / 2, w: s.full.w, h: s.full.h - y } }, (ctx) => {
    const g = ctx.createLinearGradient(0, y, 0, s.full.h);
    g.addColorStop(0, top); g.addColorStop(1, '#0a0e1a');
    ctx.fillStyle = g; ctx.fillRect(0, y, s.full.w, s.full.h - y);
    ctx.strokeStyle = 'rgba(242,165,65,0.18)'; ctx.lineWidth = 2;
    if (style !== 'mud') for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(s.full.w / 2 + i * 60, y); ctx.lineTo(s.full.w / 2 + i * 260, s.full.h); ctx.stroke(); }
    for (let j = 1; j < 8; j++) { const yy = y + (s.full.h - y) * (j / 8) ** 1.6; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(s.full.w, yy); ctx.stroke(); }
    ctx.fillStyle = AMBER; ctx.fillRect(0, y - 3, s.full.w, 6);
  });
  if (sign) s.box(sign, { x: s.safe.left + 130, y: s.safe.bottom - 420, size: 40, fill: signColor, textColor: '#1b2440', border: false, radius: 10, at, sfx: false });
}

// Barbed wire along a horizontal line from x0 to x1 at y.
function barbed(ctx, x0, x1, y) {
  ctx.strokeStyle = '#9aa3b8'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 4) ctx.lineTo(x, y + Math.sin(x / 9) * 4);
  ctx.stroke();
  for (let x = x0 + 10; x < x1; x += 34) { ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke(); }
}

// A wall that rises from the floor at x over `dur` seconds: concrete with barbed wire on top.
// mode 'wire' = only posts and wire (the first night), 'concrete' = full wall.
export function wall(s, { x = s.cx, at, out, dur = 1.2, width = 90, height = 560, mode = 'concrete' }) {
  const base = s.safe.bottom - 40;
  s.draw({ at, out, box: { x, y: base - height / 2, w: width + 20, h: height }, overlap: true }, (ctx, life) => {
    const p = s.ease.out(s.clamp(life.local / dur, 0, 1));
    const h = height * p, top = base - h;
    ctx.save();
    if (mode === 'concrete') {
      ctx.shadowColor = '#000'; ctx.shadowBlur = 30;
      ctx.fillStyle = '#5b6274'; ctx.fillRect(x - width / 2, top, width, h);
      ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
      for (let yy = base - 70; yy > top; yy -= 70) { ctx.beginPath(); ctx.moveTo(x - width / 2, yy); ctx.lineTo(x + width / 2, yy); ctx.stroke(); }
      ctx.fillStyle = '#6c7386'; ctx.beginPath(); ctx.arc(x, top, width / 2, Math.PI, 0); ctx.fill();
    } else {
      ctx.fillStyle = '#3a3f4d';
      for (const dx of [-width / 2, width / 2]) ctx.fillRect(x + dx - 5, top, 10, h);
      for (let yy = base - 60; yy > top; yy -= 60) barbed(ctx, x - width / 2, x + width / 2, yy);
    }
    ctx.restore();
  });
}

// A big year or number that counts from `from` to `to` over `dur` seconds.
export function counter(s, { from, to, x = s.cx, y, at, out, dur = 1.5, size = 130 }) {
  s.draw({ at, out, enter: 'fade', box: { x, y, w: size * 3.2, h: size * 1.15 } }, (ctx, life) => {
    const v = Math.round(s.lerp(from, to, s.clamp(life.local / dur, 0, 1)));
    ctx.font = `800 ${size}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = AMBER; ctx.shadowBlur = 20;
    ctx.fillText(String(v), x, y);
  });
}
