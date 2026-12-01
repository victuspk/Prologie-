// Hachikō: the dog who waited 9 years. History on a map, with faceless silhouettes.
import japan from './assets/japan.js';

const AMBER = '#f2a541';
const INK = '#0b101d';
const NIGHT = '#0e1424';

// Silhouettes in a 100 x 100 box, feet at the bottom.
const DOG = 'M58 98 L57 70 Q55 56 60 48 L64 42 Q72 42 82 40 Q89 39 89 35 Q87 30 78 29 L74 27 L73 19 L68 13 Q64 14 63 19 Q57 21 54 27 Q50 35 46 42 Q36 48 28 56 Q17 64 16 78 Q15 92 24 98 Z';
const DOG_TAIL = 'M29 53 Q19 43 29 36 Q40 31 41 41 Q40 48 33 47';
const PERSON = 'M36 33 Q50 27 64 33 L70 77 L61 77 L60 100 L53 100 L50 81 L47 100 L40 100 L39 77 L30 77 Z';

function backdrop(s, opt = {}) {
  s.short.backdrop({ color: opt.color || '#141c33', color2: NIGHT, glow: opt.glow || AMBER, gx: opt.gx, gy: opt.gy, glowR: opt.glowR, pattern: opt.pattern || 'none', vignette: 0.6 });
}

// Silhouettes built from simple shapes in a 100 x 100 box (feet at y 100), filled as one shape with a glow.
function dogShape() {
  const p = new Path2D();
  p.ellipse(34,80,21,19,0,0,Math.PI*2);
  p.moveTo(16,84); p.quadraticCurveTo(18,62,38,54); p.quadraticCurveTo(48,48,54,40); p.lineTo(68,46); p.quadraticCurveTo(70,58,66,72); p.lineTo(40,80); p.closePath();
  p.ellipse(62,60,9,14,-0.15,0,Math.PI*2);
  p.rect(57,68,9,31); p.rect(49.5,72,7,27);
  p.moveTo(53,44); p.lineTo(57,30); p.lineTo(70,31); p.lineTo(68,50); p.closePath();
  p.ellipse(64,29,12.5,11,0,0,Math.PI*2);
  p.ellipse(78,33,10.5,6.2,0.08,0,Math.PI*2);
  p.moveTo(90,32); p.arc(88,32,2.8,0,Math.PI*2);
  p.moveTo(55,24); p.lineTo(58.5,13); p.lineTo(63.5,21); p.closePath();
  p.moveTo(62,21); p.lineTo(66.5,12); p.lineTo(71,23); p.closePath();
  p.ellipse(62,99,7,2.2,0,0,Math.PI*2);
  p.ellipse(30,98.5,11,2.6,0,0,Math.PI*2);
  return p;
}
function personShape() {
  const p = new Path2D('M36 33 Q50 27 64 33 L70 77 L61 77 L60 100 L53 100 L50 81 L47 100 L40 100 L39 77 L30 77 Z');
  p.moveTo(58, 21); p.arc(50, 21, 8, 0, Math.PI * 2);
  p.rect(40, 9, 20, 3); p.rect(44, 1, 12, 9);
  return p;
}

// kind: 'dog' | 'person'. (x, y) is the middle of the feet.
function figure(s, kind, { x, y, size = 300, at = 0, out, flip = false, color = INK, rim = AMBER, gold = false, enter = 'fade' }) {
  return s.draw({ at, out, enter, dur: 0.5, box: { x, y: y - size / 2, w: size * 0.75, h: size } }, (ctx) => {
    ctx.save();
    ctx.translate(x, y - size);
    ctx.scale((flip ? -1 : 1) * size / 100, size / 100);
    if (flip) ctx.translate(-100, 0);
    const fill = gold ? AMBER : color;
    const body = kind === 'dog' ? dogShape() : personShape();
    ctx.shadowColor = rim;
    for (const blur of [26, 8]) { ctx.shadowBlur = blur; ctx.fillStyle = fill; ctx.fill(body); }
    if (kind === 'dog') {
      ctx.shadowBlur = 8; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = fill;
      ctx.beginPath(); ctx.arc(25, 56, 8, Math.PI * 0.35, Math.PI * 2.1); ctx.stroke();  // curled tail
    }
    ctx.restore();
  });
}

// The map of Japan. view: { fx, fy, k } in map units; `to` animates to a second view from `move`.
function map(s, { at = 0, out, view, to, move, dur = 1.2, alpha = 1 }) {
  const box = { x: s.full.w / 2, y: s.full.h * 0.42, w: s.full.w, h: s.full.h * 0.84 };
  const cx = s.cx, cy = s.full.h * 0.5;
  const at0 = s.time(at);
  s.draw({ at, out, enter: 'fade', dur: 0.6, box, camera: false, overlap: true }, (ctx) => {
    let { fx, fy, k } = view;
    if (to) {
      const p = s.ease.inOut(s.clamp((s.t - s.time(move)) / dur, 0, 1));
      fx = s.lerp(fx, to.fx, p); fy = s.lerp(fy, to.fy, p); k = s.lerp(k, to.k, p);
    }
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-fx, -fy);
    ctx.shadowColor = AMBER; ctx.shadowBlur = 24 / k;
    ctx.fillStyle = '#1d2a47';
    ctx.strokeStyle = AMBER; ctx.lineWidth = 2.2 / k;
    for (const d of japan.paths) { const p = new Path2D(d); ctx.fill(p); ctx.stroke(p); }
    ctx.restore();
  });
  // screen position of a map point at the end view
  const v = to || view;
  return (name) => { const [mx, my] = japan.points[name]; return { x: cx + (mx - v.fx) * v.k, y: cy + (my - v.fy) * v.k }; };
}

// A glowing dot with a ring that pulses, and a label.
function pin(s, { x, y, at, label, out, below = false, left = false }) {
  s.draw({ at, out, enter: 'pop', dur: 0.4, box: { x, y, w: 40, h: 40 } }, (ctx, life) => {
    const r = 12 + (life.local * 30) % 40;
    ctx.strokeStyle = AMBER; ctx.globalAlpha *= Math.max(0, 1 - ((life.local * 30) % 40) / 40);
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  });
  if (label) s.text(label, { x: left ? x - 160 : x, y: left ? y - 80 : below ? y + 70 : y - 70, size: 56, bold: true, color: '#ffffff', at, out, bg: 'rgba(14,20,36,0.85)', padding: 14, radius: 12 });
}

function rain(s, { at, out, snow = false }) {
  s.draw({ at, out, enter: 'fade', dur: 0.4, camera: false, overlap: true, box: { x: s.full.w / 2, y: s.full.h * 0.4, w: s.full.w, h: s.full.h * 0.8 } }, (ctx, life) => {
    const n = snow ? 70 : 110;
    ctx.strokeStyle = snow ? 'rgba(255,255,255,0.85)' : 'rgba(170,200,255,0.55)';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    for (let i = 0; i < n; i++) {
      const x = s.rand(i) * s.full.w;
      const speed = snow ? 140 + s.rand(i + 300) * 80 : 1400 + s.rand(i + 300) * 600;
      const y = (s.rand(i + 600) * s.full.h * 0.85 + life.local * speed) % (s.full.h * 0.85);
      if (snow) { ctx.beginPath(); ctx.arc(x + Math.sin(life.local * 2 + i) * 14, y, 5 + s.rand(i + 900) * 5, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 40); ctx.stroke(); }
    }
  });
}

// The station platform: a floor from just above the captions to the bottom of the frame.
function platform(s, { at = 0, sign = true } = {}) {
  const y = s.safe.bottom - 40;
  s.draw({ at, camera: false, overlap: true, box: { x: s.full.w / 2, y: (y + s.full.h) / 2, w: s.full.w, h: s.full.h - y } }, (ctx) => {
    const g = ctx.createLinearGradient(0, y, 0, s.full.h);
    g.addColorStop(0, '#2a3352'); g.addColorStop(1, '#0a0e1a');
    ctx.fillStyle = g; ctx.fillRect(0, y, s.full.w, s.full.h - y);
    ctx.strokeStyle = 'rgba(242,165,65,0.18)'; ctx.lineWidth = 2;
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(s.full.w / 2 + i * 60, y); ctx.lineTo(s.full.w / 2 + i * 260, s.full.h); ctx.stroke(); }
    for (let j = 1; j < 8; j++) { const yy = y + (s.full.h - y) * (j / 8) ** 1.6; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(s.full.w, yy); ctx.stroke(); }
    ctx.fillStyle = AMBER; ctx.fillRect(0, y - 3, s.full.w, 6);
    ctx.fillStyle = 'rgba(242,165,65,0.10)'; ctx.fillRect(0, y + 3, s.full.w, 40);
  });
  if (sign) s.box('SHIBUYA', { x: s.safe.left + 120, y: s.safe.bottom - 420, size: 40, fill: '#f4ecd8', textColor: '#1b2440', border: false, radius: 10, at, sfx: false });
}

export default {
  hook(s) {
    s.camera([]);
    backdrop(s, { gy: s.safe.y + s.safe.h * 0.75 });
    platform(s, { at: -1, sign: false });
    s.short.hook('He waited *9 years*', { kicker: 'A true story', y: s.safe.y + 130, at: -1 });
    figure(s, 'dog', { x: s.cx - 60, y: s.safe.bottom - 40, size: 360, at: -1 });
    s.icon('train-front', { x: s.safe.right - 110, y: s.safe.bottom - 130, size: 150, color: '#c9d4ee', at: 'train' });
    s.short.sticker('Every *single* day', { x: s.cx + 150, y: s.safe.y + 330, size: 50, at: '#years', overlap: true });
    s.short.jolt('#years');
  },

  born(s) {
    s.camera([]);
    backdrop(s, { pattern: 'dots' });
    const at = map(s, { at: 0, view: { fx: 560, fy: 520, k: 1.15 }, to: { fx: 690, fy: 330, k: 1.8 }, move: '#odate', dur: 1.0 });
    s.text('*Hachikō*', { x: s.cx, y: s.safe.y + 60, size: 96, font: 'display', color: '#ffffff', at: '#name', bg: 'rgba(14,20,36,0.8)', padding: 16, radius: 14 });
    s.short.sticker('Born *1923*', { x: s.cx - 200, y: s.safe.y + 200, size: 54, at: '#born', overlap: true });
    const o = at('odate');
    pin(s, { x: o.x, y: o.y, at: 'Ōdate', label: 'Ōdate' });
    s.short.kicker('Northern Japan', { x: s.cx + 190, y: s.safe.y + 200, at: 'Japan' });
  },

  tokyo(s) {
    s.camera([]);
    backdrop(s, { pattern: 'dots' });
    const view = { fx: 690, fy: 330, k: 1.8 }, to = { fx: 705, fy: 385, k: 1.6 };
    const at = map(s, { at: -1, view, to, move: 0, dur: 0.9, out: '#bond' });
    const o = at('odate'), t = at('tokyo');
    pin(s, { x: o.x, y: o.y, at: -1, out: '#bond' });
    s.arrow([o.x, o.y + 20], [t.x, t.y - 20], { bend: -0.4, dashed: true, color: AMBER, width: 7, at: '#tokyo', out: '#bond', overlap: true });
    pin(s, { x: t.x, y: t.y, at: '#tokyo', label: 'Tokyo', left: true, out: '#bond' });
    s.short.sticker('A *professor* took him in', { x: s.cx, y: s.safe.y + 80, size: 50, at: 'in#2', overlap: true });
    s.short.kicker('Best friends', { x: s.cx, y: s.safe.y + 200, at: '#bond' });
    platform(s, { at: '#bond', sign: false });
    figure(s, 'person', { x: s.cx - 110, y: s.safe.bottom - 20, size: 400, at: '#bond' });
    figure(s, 'dog', { x: s.cx + 150, y: s.safe.bottom - 20, size: 250, at: '#bond', flip: true });
    s.icon('heart', { x: s.cx + 40, y: s.safe.bottom - 470, size: 90, color: '#ff6b6b', at: 'friends', float: 6 });
  },

  station(s) {
    s.camera([]);
    backdrop(s, { gy: s.safe.y + s.safe.h * 0.7 });
    platform(s, { at: 0 });
    s.short.kicker('Every evening', { x: s.cx, y: s.safe.y + 60, at: 'evening' });
    figure(s, 'dog', { x: s.cx - 150, y: s.safe.bottom - 40, size: 300, at: '#station' });
    s.short.sticker('*Shibuya* Station', { x: s.cx, y: s.safe.y + 180, size: 52, at: '#shibuya' });
    s.icon('train-front', { x: s.safe.right - 100, y: s.safe.bottom - 130, size: 150, color: '#c9d4ee', at: '#train', enter: 'slide-left' });
    figure(s, 'person', { x: s.cx + 150, y: s.safe.bottom - 40, size: 400, at: 'stepped', flip: true });
    s.short.flash('stepped', { color: AMBER, alpha: 0.25 });
    s.icon('heart', { x: s.cx, y: s.safe.bottom - 470, size: 90, color: '#ff6b6b', at: 'off', float: 6 });
  },

  loss(s) {
    s.camera([]);
    backdrop(s, { color: '#0c111f', glow: '#3d4f7a', gy: s.safe.y + s.safe.h * 0.7 });
    platform(s, { at: -1 });
    s.text('*1925*', { x: s.cx, y: s.safe.y + 90, size: 120, font: 'display', color: '#ffffff', at: '#year' });
    figure(s, 'person', { x: s.cx + 150, y: s.safe.bottom - 40, size: 400, at: -1, flip: true, out: '#died' });
    figure(s, 'dog', { x: s.cx - 150, y: s.safe.bottom - 40, size: 300, at: -1 });
    s.short.flash('#died', { color: '#000000', alpha: 0.5 });
    s.short.sticker('He never came *home*', { x: s.cx, y: s.safe.y + 240, size: 52, at: '#never' });
  },

  waiting(s) {
    s.camera([]);
    backdrop(s, { color: '#0c111f', glow: '#5a6c96', gy: s.safe.y + s.safe.h * 0.75 });
    platform(s, { at: -1 });
    figure(s, 'dog', { x: s.cx - 150, y: s.safe.bottom - 40, size: 300, at: -1 });
    s.short.kicker('He kept coming back', { x: s.cx, y: s.safe.y + 60, at: 'back' });
    rain(s, { at: '#rain', out: '#snow' });
    rain(s, { at: '#snow', snow: true });
    s.draw({ at: '#time', enter: 'fade', box: { x: s.cx, y: s.safe.y + 220, w: 420, h: 150 } }, (ctx, life) => {
      const year = Math.min(1934, 1925 + Math.floor(life.local * 7));
      ctx.font = '800 130px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff'; ctx.shadowColor = AMBER; ctx.shadowBlur = 20;
      ctx.fillText(String(year), s.cx, s.safe.y + 220);
    });
  },

  fame(s) {
    s.camera([]);
    backdrop(s, { pattern: 'dots' });
    const v = { fx: 560, fy: 470, k: 1.1 };
    map(s, { at: 0, view: v, alpha: 0.9 });
    s.icon('newspaper', { x: s.safe.left + 130, y: s.safe.y + 110, size: 120, color: '#f4ecd8', bg: 'circle', at: '#paper' });
    s.short.sticker('*1932*', { x: s.safe.left + 400, y: s.safe.y + 110, size: 64, at: 'newspaper', overlap: true });
    s.short.kicker('His story spread', { x: s.cx + 120, y: s.safe.y + 250, at: 'story' });
    const spots = [[300, 650], [470, 590], [600, 470], [690, 330], [400, 720], [720, 240], [540, 640]];
    spots.forEach(([mx, my], i) => {
      s.icon('heart', { x: s.cx + (mx - v.fx) * v.k, y: s.full.h * 0.5 + (my - v.fy) * v.k, size: 90, color: '#ff6b6b', at: s.time('#japan') + i * 0.15, sfx: i === 0 ? undefined : false, overlap: true });
    });
  },

  end(s) {
    s.camera([]);
    backdrop(s, { gy: s.safe.y + s.safe.h * 0.75, glowR: 700 });
    platform(s, { at: -1, sign: false });
    figure(s, 'dog', { x: s.cx - 20, y: s.safe.bottom - 40, size: 330, at: -1, out: '#statue' });
    s.text('*1923 – 1935*', { x: s.cx, y: s.safe.y + 60, size: 64, font: 'display', color: '#ffffff', at: '1935', out: '#meet' });
    s.short.kicker('Still waiting', { x: s.cx, y: s.safe.y + 150, at: 'waiting', out: '#meet' });
    s.box({ x: s.cx, y: s.safe.bottom - 60, w: 380, h: 90, fill: '#4a5577', border: false, radius: 8, at: '#statue', sfx: false });
    figure(s, 'dog', { x: s.cx - 20, y: s.safe.bottom - 105, size: 280, at: '#statue', gold: true, rim: '#ffd27a', enter: 'zoom' });
    s.burst({ x: s.cx, y: s.safe.bottom - 300, at: '#statue', count: 40, colors: [AMBER, '#ffd27a', '#ffffff'] });
    s.short.payoff({ tone: 'dark', icon: 'heart', title: 'He never stopped waiting', y: s.safe.y + 150, w: 700, at: '#meet' });
  },
};
