// Hachikō — Paper History, fast cut (64 s). Comic History paper-puppet style.
import P from './assets/parts.js';
import MAP from './assets/printmap.js';
import BEATS from './assets/beats.js';

const INK = '#2B2219', PAPER = '#F1E8D2', CARD = '#F5E9C4', RED = '#C8463A', SEA = '#A6CCD3';
const F_SC = "'IM Fell English SC', serif", F_IT = "'IM Fell English', serif", F_SHOUT = "'Lilita One', sans-serif";
const FULL = (s) => ({ x: s.full.w / 2, y: s.full.h / 2, w: s.full.w, h: s.full.h });
const twos = (t) => Math.floor(t * 12) / 12;
const FEET = 1580;                                   // where characters stand on the plaza

// ---------- basics ----------
const img = (s, part, x, y, o = {}) => s.image(part.src, { x, y, w: part.w, h: part.h, frame: 'none', shadow: false, radius: 0, enter: 'none', sfx: false, camera: false, overlap: true, ...o });
function panel(s, src, o = {}) {
  s.image(src, { ...FULL(s), fit: 'cover', frame: 'none', shadow: false, radius: 0, enter: o.enter || 'none', at: o.at ?? 0, out: o.out, sfx: false, camera: false, overlap: true });
}
function prop(s, name, { x, y, h, at, out, rotate = 0, enter = 'pop', float = 0, opacity }) {
  const p = P.props[name], k = h / p.h;
  return s.image(p.src, { x, y: y + Math.sin(s.t * 2 + x) * float, w: p.w * k, h, frame: 'none', shadow: false, radius: 0, at, out, rotate, enter, sfx: false, camera: false, overlap: true, opacity });
}
const sfx = (s, name, at, volume = 0.55) => s.sound(`assets/sfx/${name}.mp3`, { at, volume });

function pageFrame(s) {
  s.draw({ at: -1, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    const g = 26, W = s.full.w, H = s.full.h;
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, g); ctx.fillRect(0, H - g, W, g); ctx.fillRect(0, 0, g, H); ctx.fillRect(W - g, 0, g, H);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(g, g, W - 2 * g, H - 2 * g);
  });
}
function caption(s, text, { x = 70, y = 330, at = 0, out, size = 46 } = {}) {
  s.draw({ at, out, enter: 'drop', dur: 0.25, camera: false, box: { x: x + 280, y: y + 40, w: 560, h: 90 } }, (ctx) => {
    ctx.font = `italic ${size}px ${F_IT}`;
    const bw = ctx.measureText(text).width + 56, bh = size + 40;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.012);
    ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = CARD; ctx.fillRect(0, 0, bw, bh); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(0, 0, bw, bh);
    ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(text, 28, bh / 2 + 2);
    ctx.restore();
  });
}
function titleCard(s, l1, l2, kicker, { y = 430, at = -1, out } = {}) {
  s.draw({ at, out, camera: false, box: { x: s.full.w / 2, y, w: 900, h: 330 } }, (ctx) => {
    ctx.save(); ctx.translate(s.full.w / 2, y); ctx.rotate(-0.02);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
    ctx.fillStyle = CARD; ctx.fillRect(-430, -150, 860, 300); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-430, -150, 860, 300);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = RED; ctx.font = `38px ${F_SC}`; ctx.fillText(kicker, 0, -98);
    ctx.fillStyle = INK; ctx.font = `96px ${F_SHOUT}`; ctx.fillText(l1, 0, -14);
    ctx.fillStyle = RED; ctx.fillText(l2, 0, 84);
    ctx.restore();
  });
}
// A big year stamped onto the page (paper slap).
function stamp(s, text, { x = 540, y = 560, at, out, size = 150, color = INK } = {}) {
  s.draw({ at, out, enter: 'zoom', dur: 0.22, camera: false, box: { x, y, w: size * 3, h: size * 1.2 } }, (ctx) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05);
    ctx.font = `${size}px ${F_SHOUT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 14; ctx.strokeStyle = CARD; ctx.strokeText(text, 0, 0);
    ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
  });
  sfx(s, 'paper_slap', at, 0.6);
}
function counter(s, { from, to, x = 540, y = 560, at, dur = 1.1, size = 150 }) {
  s.draw({ at, enter: 'pop', dur: 0.2, camera: false, box: { x, y, w: size * 3, h: size * 1.2 } }, (ctx, life) => {
    const v = Math.round(from + (to - from) * Math.min(1, life.local / dur) ** 0.7);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04);
    ctx.font = `${size}px ${F_SHOUT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 14; ctx.strokeStyle = CARD; ctx.strokeText(String(v), 0, 0); ctx.fillStyle = RED; ctx.fillText(String(v), 0, 0); ctx.restore();
  });
}
function overlay(s, color, { at, out, enter = 'fade', dur = 0.3 } = {}) {
  s.draw({ at, out, enter, dur, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = color; ctx.fillRect(0, 0, s.full.w, s.full.h); });
}
function rain(s, { at, out }) {
  s.draw({ at, out, enter: 'fade', dur: 0.2, camera: false, overlap: true, box: FULL(s) }, (ctx, life) => {
    ctx.strokeStyle = 'rgba(190,210,255,0.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 120; i++) { const x = s.rand(i) * s.full.w, y = (s.rand(i + 300) * s.full.h + life.local * 1700) % s.full.h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 46); ctx.stroke(); }
  });
}
function paperSnow(s, { at, out, count = 70 }) {
  s.draw({ at, out, enter: 'fade', dur: 0.3, camera: false, overlap: true, box: FULL(s) }, (ctx, life) => {
    for (let i = 0; i < count; i++) {
      const x = (s.rand(i) * s.full.w + Math.sin(life.local * 1.8 + i) * 22), y = (s.rand(i + 500) * s.full.h + life.local * (120 + 90 * s.rand(i + 900))) % s.full.h, r = 6 + 7 * s.rand(i + 1200);
      ctx.fillStyle = '#FBF6EA'; ctx.strokeStyle = 'rgba(43,34,25,0.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  });
}
function petals(s, { at, out, count = 34 }) {
  s.draw({ at, out, enter: 'fade', dur: 0.3, camera: false, overlap: true, box: FULL(s) }, (ctx, life) => {
    for (let i = 0; i < count; i++) {
      const x = (s.rand(i + 40) * s.full.w + Math.sin(life.local * 1.3 + i) * 60), y = (s.rand(i + 77) * s.full.h + life.local * (150 + 80 * s.rand(i))) % s.full.h;
      ctx.save(); ctx.translate(x, y); ctx.rotate(life.local * 2 + i);
      ctx.fillStyle = i % 3 ? '#F4B6C2' : '#FBD3DB'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  });
}

// ---------- camera: a key per beat, snapped to the music, kept inside the picture ----------
function cam(s, shots) {
  const ax = s.cx, ay = s.cy, W = s.full.w, H = s.full.h;
  const cxc = (x, z) => Math.min(W - (W - ax) / z, Math.max(ax / z, x));
  const cyc = (y, z) => Math.min(H - (H - ay) / z, Math.max(ay / z, y));
  const start = s.T - s.t;                                   // scene start in video seconds
  const snap = (t) => { const T = start + t; let best = T; for (const b of BEATS) if (Math.abs(b - T) < Math.abs(best - T) && Math.abs(b - T) < 0.13) best = b; return Math.max(0, best - start); };
  const keys = shots.map(([t, x, y, zoom, dur = 0.3]) => {
    const z = Math.max(1, zoom), at = typeof t === 'number' && t === 0 ? 0 : snap(s.time(t));
    return { at, x, y, zoom: z, dur };
  });
  const out = [];
  keys.forEach((k, i) => {
    const next = i + 1 < keys.length ? keys[i + 1].at : s.dur;
    const z = k.zoom;
    out.push({ at: k.at, x: z <= 1 ? ax : cxc(k.x, z), y: z <= 1 ? ay : cyc(k.y, z), zoom: z, dur: k.dur });
    const t1 = k.at + k.dur + 0.02, gap = next - t1;
    if (gap > 0.35) { const z2 = z + Math.min(0.09, gap * 0.035); out.push({ at: t1, x: cxc(k.x, z2), y: cyc(k.y, z2), zoom: z2, dur: gap - 0.04 }); }
  });
  s.camera(out);
}

// ---------- printed map ----------
function printedMap(s, { at = 0, out, labels = [], seas = [] } = {}) {
  s.draw({ at, out, enter: 'fade', dur: 0.3, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.fillStyle = SEA; ctx.fillRect(0, 0, s.full.w, s.full.h);
    const lands = [...MAP.others, ...MAP.countries.flatMap((c) => c.paths)].map((d) => new Path2D(d));
    for (const [w, c] of [[64, '#B7D7DC'], [50, SEA], [38, '#B7D7DC'], [26, SEA], [16, '#C3DDE1']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; for (const p of lands) ctx.stroke(p); }
    ctx.setLineDash([6, 10]); ctx.strokeStyle = 'rgba(43,34,25,0.18)'; ctx.lineWidth = 2;
    for (let x = 120; x < s.full.w; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s.full.h); ctx.stroke(); }
    for (let y = 140; y < s.full.h; y += 260) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s.full.w, y); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.fillStyle = '#DCCFAF'; for (const d of MAP.others) ctx.fill(new Path2D(d));
    for (const c of MAP.countries) for (const d of c.paths) { const p = new Path2D(d); ctx.fillStyle = c.color; ctx.fill(p); ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(255,250,235,0.35)'; ctx.lineWidth = 26; ctx.stroke(p); ctx.restore(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; for (const p of lands) ctx.stroke(p);
    for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(80,60,30,${0.03 + 0.04 * s.rand(i)})`; ctx.fillRect(s.rand(i + 1) * s.full.w, s.rand(i + 2) * s.full.h, 2, 2); }
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [t, x, y, size = 40] of labels) { ctx.font = `${size}px ${F_SC}`; ctx.fillText(t.split('').join(' '), x, y); }
    for (const [t, x, y] of seas) { ctx.font = `italic 40px ${F_IT}`; ctx.fillText(t, x, y); }
  });
}
const mp = (n) => ({ x: MAP.points[n][0], y: MAP.points[n][1] });
function pin(s, x, y, at, label) {
  s.draw({ at, camera: false, overlap: true, box: { x, y: y - 60, w: 80, h: 140 } }, (ctx, life) => {
    const d = s.ease.outBack(s.clamp(life.local / 0.3, 0, 1)), py = y - 200 * (1 - d);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x, py - 70); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, py - 80, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });
  if (label) caption(s, label, { x: x + 40, y: y - 40, at: s.time(at) + 0.15, size: 40 });
  sfx(s, 'pop', at, 0.5);
}

// ---------- the dog (pins read off the sheet) ----------
// pose 'sit' | 'stand'; heads: [[name, from, to]] ('happy' | 'hope' | 'sad'); size = height in px; tilt = body rotation (deg)
function dog(s, { x, feet = FEET, size = 560, pose = 'sit', heads = [['hope', -1, 999]], at = -1, out, hops = [], tilt = 0, wag = 1, enter = 'none' }) {
  const D = P.dog, sit = pose === 'sit';
  const k = size / (sit ? 732 : 722), t = twos(s.t);
  let dx = 0, dy = 0;
  for (const [t0, d, hgt, run] of hops) { const T0 = s.time(t0); if (t >= T0 + d) dx += run; else if (t > T0) { const f = (t - T0) / d; dx += run * f; dy -= Math.sin(Math.PI * f) * hgt; } }
  const o = { at, out };
  const breathe = Math.sin(s.t * 3.1 + x) * 2.4 + Math.sin(twos(s.t) * 5.3) * 1.2;
  s.group({ x: x + dx, y: feet + dy, scale: k, rotate: tilt + breathe, at, out, enter }, () => {
    const L = sit ? { body: [-72.5, -232.5], neck: [15, -413], tail: [-238, -175] } : { body: [-71.5, -219.5], neck: [125, -403], tail: [-255, -398] };
    s.group({ x: L.tail[0], y: L.tail[1], rotate: Math.sin(s.t * 9 * wag) * 14 * wag, ...o }, () => img(s, D.tail, 62.5, -66, o));
    img(s, sit ? D.sit : D.stand, L.body[0], L.body[1], o);
    s.group({ x: L.neck[0], y: L.neck[1], rotate: Math.sin(s.t * 1.9 + x) * 4, ...o }, () => {
      for (const [nm, from, to] of heads) img(s, D[nm], 95, -126, { at: from, out: to, exit: 'none' });
    });
  });
}

// ---------- the professor ----------
// heads: [[name, from, to]] ('smile' | 'laugh' | 'sad'); arms(t) -> { lu, lf, ru, rf } extra degrees; size = height in px
function prof(s, { x, feet = FEET, size = 760, heads = [['smile', -1, 999]], arms = () => ({}), at = -1, out, hops = [], enter = 'none', hat = true, tilt = 0 }) {
  const G = P.prof, k = size / 893, t = twos(s.t);
  let dx = 0, dy = 0;
  for (const [t0, d, hgt, run] of hops) { const T0 = s.time(t0); if (t >= T0 + d) dx += run; else if (t > T0) { const f = (t - T0) / d; dx += run * f; dy -= Math.sin(Math.PI * f) * hgt; } }
  const a = { lu: 0, lf: 0, ru: 0, rf: 0, ...arms(t) }, o = { at, out };
  s.group({ x: x + dx, y: feet + dy, scale: k, rotate: tilt + Math.sin(s.t * 2.3 + x) * 2.6, at, out, enter }, () => {
    img(s, G.body, 0.5, -274.5, o);
    s.group({ x: -130, y: -486, rotate: a.lu, ...o }, () => {
      s.group({ x: -65, y: 117, rotate: a.lf, ...o }, () => img(s, G.lf, 24, 80.5, o));
      img(s, G.lu, -30, 64, o);
    });
    s.group({ x: 130, y: -485, rotate: a.ru, ...o }, () => {
      s.group({ x: 80, y: 111, rotate: a.rf, ...o }, () => img(s, G.rf, -15.5, 81.5, o));
      img(s, G.ru, 40, 62.5, o);
    });
    s.group({ x: 0, y: -542, rotate: Math.sin(s.t * 1.6 + x) * 3, ...o }, () => {
      for (const [nm, from, to] of heads) img(s, G[nm], 0, -120, { at: from, out: to, exit: 'none' });
      if (hat) img(s, G.hat, 0, -258, o);
    });
  });
}

// ---------- scenes ----------
export default {
  hook(s) {
    cam(s, [[0, 540, 960, 1.0, 0], ['#never', 540, 1250, 1.18, 0.3], ['#loop', 540, 960, 1.0, 0.35]]);
    s.clip('assets/intro3d.mp4', { full: true, at: 0, out: 2.75, enter: 'none' });
    panel(s, 'assets/panel-station.png', { at: 2.6 });
    // the 3D intro ends framed close on the plaza; continue with the puppet on the same spot
    dog(s, { x: 470, size: 600, at: 2.6, heads: [['hope', -1, '#loop'], ['sad', '#loop', 999]] });
    titleCard(s, 'HE WAITED', '9 YEARS', 'A TRUE STORY · TOKYO', { y: 470, at: -1 });
    caption(s, 'for a man who never came back', { x: 120, y: 690, at: '#never', size: 42 });
    caption(s, 'The ending almost nobody knows…', { x: 120, y: 790, at: '#loop', size: 42 });
    sfx(s, 'steam_train', 0, 0.3); sfx(s, 'whoosh_fast', '#never', 0.45); sfx(s, 'page_turn', '#loop', 0.5);
    petals(s, { at: 2.6, count: 14 });
    pageFrame(s);
  },

  born(s) {
    const o = mp('odate'), t = mp('tokyo');
    cam(s, [[0, 600, 700, 1.25, 0], ['#puppy', o.x, o.y + 120, 1.45, 0.3], ['#tokyo', 660, 1000, 1.25, 0.6], ['Tokyo', t.x, t.y + 100, 1.4, 0.35]]);
    printedMap(s, { at: 0, labels: [['JAPAN', 520, 1020, 44], ['TOKYO', 760, 1260, 32]], seas: [['Sea of Japan', 300, 760], ['Pacific Ocean', 840, 1520]] });
    paperSnow(s, { at: 0, out: '#tokyo', count: 60 });
    stamp(s, '1923', { x: 420, y: 600, at: '1923', size: 130 });
    pin(s, o.x, o.y, 'Ōdate', 'Ōdate, Akita');
    dog(s, { x: o.x - 160, feet: o.y + 230, size: 260, pose: 'sit', heads: [['happy', -1, 999]], at: '#puppy', enter: 'drop' });
    // the train carries the puppy south along a dashed route
    const t0 = s.time('#tokyo'), d = 1.3, p = s.clamp((s.t - t0) / d, 0, 1), e = s.ease.inOut(p);
    s.draw({ at: '#tokyo', camera: false, overlap: true, box: { x: 660, y: 1000, w: 200, h: 500 } }, (ctx, life) => {
      const q = s.ease.inOut(s.clamp(life.local / d, 0, 1));
      ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([16, 10]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + (t.x - o.x) * q, o.y + (t.y - o.y) * q); ctx.stroke(); ctx.restore();
    });
    prop(s, 'train', { x: o.x + (t.x - o.x) * e, y: o.y + (t.y - o.y) * e - 40, h: 90, at: '#tokyo', enter: 'none' });
    pin(s, t.x, t.y, 'Tokyo');
    sfx(s, 'paper_slap', 0, 0.4); sfx(s, 'steam_train', '#tokyo', 0.5);
    pageFrame(s);
  },

  owner(s) {
    cam(s, [[0, 540, 1200, 1.15, 0], ['#ueno', 700, 1150, 1.3, 0.3], ['#name', 420, 1250, 1.3, 0.3], ['#bond', 540, 1180, 1.12, 0.3]]);
    panel(s, 'assets/panel-station.png', { at: 0 });
    prof(s, { x: 730, size: 820, at: '#ueno', enter: 'drop', heads: [['smile', -1, '#bond'], ['laugh', '#bond', 999]], arms: (t) => ({ lu: t > s.time('#bond') ? 35 + 10 * Math.sin(t * 8) : 0 }) });
    dog(s, { x: 330, size: 540, at: -1, heads: [['hope', -1, '#name'], ['happy', '#name', 999]], wag: 1.6, hops: [['#bond', 0.3, 70, 40]] });
    caption(s, 'Professor Hidesaburō Ueno', { x: 120, y: 330, at: 'Ueno', size: 40 });
    titleCard(s, 'HACHIKŌ', '', 'HE NAMED HIM', { y: 560, at: '#name', out: '#bond' });
    prop(s, 'heart', { x: 540, y: 980, h: 110, at: '#bond', float: 10 });
    prop(s, 'heart', { x: 620, y: 900, h: 70, at: s.time('#bond') + 0.15, float: 10 });
    sfx(s, 'pop', '#ueno'); sfx(s, 'bell', '#name', 0.4); sfx(s, 'sparkle', '#bond', 0.5); sfx(s, 'dog_bark', 'inseparable', 0.45);
    petals(s, { at: 0, count: 14 });
    pageFrame(s);
  },

  ritual(s) {
    const tr = s.time('#train'), home = s.time('#home');
    cam(s, [[0, 540, 760, 1.25, 0], ['Station', 540, 1100, 1.1, 0.3], ['#train', 540, 1150, 1.2, 0.3], ['#home', 620, 1250, 1.28, 0.3]]);
    panel(s, 'assets/panel-station.png', { at: -1 });
    // the station clock spins through the day
    prop(s, 'clock', { x: 540, y: 600, h: 230, at: 'evening', rotate: Math.sin(s.t * 6) * 6 });
    caption(s, 'Every evening', { x: 70, y: 300, at: 'evening', size: 44 });
    const tp = s.clamp((s.t - tr) / 1.1, 0, 1);
    prop(s, 'train', { x: 1300 - 900 * s.ease.out(tp), y: 1230, h: 150, at: '#train', enter: 'none' });
    dog(s, { x: 330, size: 540, at: -1, heads: [['hope', -1, home], ['happy', home, 999]], hops: [[home + 0.1, 0.3, 90, 30], [home + 0.45, 0.3, 70, 0]], wag: 1.8 });
    prof(s, { x: 760, size: 800, at: '#home', enter: 'zoom', heads: [['laugh', -1, 999]], arms: (t) => ({ lu: 40 + 15 * Math.sin(t * 7) }) });
    sfx(s, 'bell', 'evening', 0.35); sfx(s, 'steam_train', '#train', 0.55); sfx(s, 'dog_bark', 'off', 0.5);
    petals(s, { at: 0, count: 14 });
    pageFrame(s);
  },

  loss(s) {
    const ar = s.time('#arrive'), cr = s.time('#crowd'), gone = s.time('#gone'), died = s.time('#died');
    cam(s, [[0, 540, 960, 1.0, 0], ['#arrive', 540, 1180, 1.15, 0.3], ['#crowd', 540, 1200, 1.08, 0.3], ['#gone', 360, 1250, 1.38, 0.25], ['#explain', 400, 1300, 1.25, 0.6]]);
    panel(s, 'assets/panel-station.png', { at: -1 });
    overlay(s, 'rgba(30,24,50,0.35)', { at: 0, dur: 1.2 });
    stamp(s, '1925', { x: 540, y: 520, at: '1925', out: '#gone' });
    const ap = s.clamp((s.t - ar) / 0.9, 0, 1);
    prop(s, 'train', { x: 1300 - 760 * s.ease.out(ap), y: 1230, h: 150, at: '#arrive', enter: 'none' });
    // the crowd pours out of the gate and away
    const walk = (i, dir) => { const p = s.clamp((s.t - cr - i * 0.12) / 1.6, 0, 1); return { x: 560 + dir * (60 + 520 * p), y: 1470 + Math.abs(Math.sin(s.t * 9 + i)) * -10, a: Math.min(1, p * 5) * (1 - Math.max(0, p - 0.85) / 0.15) }; };
    [['man1', -1], ['woman', 1], ['man2', -1], ['man1', 1]].forEach(([n, dir], i) => { const w = walk(i, dir); prop(s, n, { x: w.x, y: w.y, h: 360, at: cr + i * 0.12, out: cr + 1.7 + i * 0.12, enter: 'none', opacity: w.a }); });
    dog(s, { x: 360, size: 560, at: -1, heads: [['hope', -1, died], ['sad', died, 999]], wag: 0.4 });
    s.short.flash('#gone', { color: '#000', alpha: 0.45 });
    overlay(s, 'rgba(20,18,40,0.45)', { at: '#gone', dur: 0.4 });
    caption(s, 'He had died suddenly at work.', { x: 70, y: 300, at: '#died', size: 40 });
    sfx(s, 'train_brakes', '#arrive', 0.55); sfx(s, 'footsteps_crowd', '#crowd', 0.5); sfx(s, 'heartbeat', '#gone', 0.6); sfx(s, 'wind', '#explain', 0.4);
    pageFrame(s);
  },

  waiting(s) {
    const rn = s.time('rain'), heat = s.time('heat'), yr = s.time('#years');
    cam(s, [[0, 420, 1250, 1.3, 0], ['#again', 400, 1250, 1.38, 0.2], ['rain', 540, 1150, 1.15, 0.25], ['heat', 540, 1100, 1.1, 0.25], ['#years', 540, 960, 1.0, 0.3]]);
    panel(s, 'assets/panel-station.png', { at: -1 });
    overlay(s, 'rgba(20,18,40,0.38)', { at: -1, out: heat });
    caption(s, 'The next day…', { x: 70, y: 300, at: 'day', out: '#again', size: 42 });
    caption(s, '…and the next.', { x: 70, y: 300, at: '#again', out: 'rain', size: 42 });
    rain(s, { at: rn, out: rn + 0.85 });
    prop(s, 'umbrella', { x: 470, y: 1180, h: 520, at: rn, out: rn + 0.85, rotate: -12 });
    paperSnow(s, { at: rn + 0.85, out: heat, count: 80 });
    overlay(s, 'rgba(255,170,60,0.25)', { at: heat, out: yr, dur: 0.15 });
    dog(s, { x: 360, size: 560, at: -1, heads: [['sad', -1, 999]], wag: 0.3 });
    counter(s, { from: 1925, to: 1934, x: 560, y: 560, at: '#years', dur: 0.9 });
    sfx(s, 'page_turn', '#next', 0.45); sfx(s, 'page_turn', '#again', 0.45); sfx(s, 'rain', rn, 0.5); sfx(s, 'wind', rn + 0.85, 0.35); sfx(s, 'pop', '#years', 0.4);
    petals(s, { at: heat, count: 16 });
    pageFrame(s);
  },

  fame(s) {
    const pa = s.time('#paper'), love = s.time('#love'), food = s.time('#food'), st = s.time('#statue');
    cam(s, [[0, 540, 760, 1.25, 0], ['#love', 540, 960, 1.0, 0.3], ['#food', 420, 1300, 1.2, 0.3], ['#statue', 650, 1250, 1.25, 0.3], ['#alive', 520, 1260, 1.15, 0.3]]);
    panel(s, 'assets/panel-station.png', { at: 0, out: love });
    prop(s, 'paper', { x: 540, y: 760, h: 520, at: '#paper', out: love, rotate: -8, enter: 'zoom' });
    stamp(s, '1932', { x: 760, y: 470, at: '1932', out: love, size: 120 });
    s.short.jolt('#paper');
    printedMap(s, { at: love, out: food, labels: [['JAPAN', 520, 1020, 44]] });
    [[700, 820], [640, 1180], [520, 1240], [380, 1290], [720, 600], [600, 1000], [460, 1120]].forEach(([x, y], i) => prop(s, 'heart', { x, y, h: 90, at: love + 0.1 + i * 0.11, out: food }));
    panel(s, 'assets/panel-station.png', { at: food });
    [['man1', 760], ['woman', 870]].forEach(([n, x], i) => prop(s, n, { x, y: 1420, h: 340, at: food + i * 0.15, out: st, enter: 'slide-left' }));
    prop(s, 'bowl', { x: 560, y: 1540, h: 110, at: food + 0.4 });
    prop(s, 'statue', { x: 760, y: 1360, h: 520, at: '#statue', enter: 'rise' });
    dog(s, { x: 330, size: 540, at: -1, heads: [['sad', -1, food], ['hope', food, s.time('#alive')], ['happy', s.time('#alive'), 999]], wag: 1.2 });
    caption(s, 'April 1934', { x: 640, y: 300, at: 'statue', size: 44 });
    sfx(s, 'paper_slap', '#paper', 0.6); sfx(s, 'sparkle', '#love', 0.45); sfx(s, 'footsteps_crowd', '#food', 0.35); sfx(s, 'sparkle', '#statue', 0.55); sfx(s, 'dog_bark', '#alive', 0.4);
    petals(s, { at: 0, count: 14 });
    pageFrame(s);
  },

  death(s) {
    cam(s, [[0, 540, 1150, 1.1, 0], ['#still', 380, 1250, 1.3, 0.6]]);
    panel(s, 'assets/panel-station.png', { at: -1 });
    overlay(s, 'rgba(16,14,34,0.55)', { at: 0, dur: 0.5 });
    petals(s, { at: 0, count: 26 });
    stamp(s, '1935', { x: 540, y: 520, at: '1935', color: '#5a4a3a' });
    dog(s, { x: 360, size: 560, at: -1, heads: [['sad', -1, 999]], wag: 0 });
    sfx(s, 'wind', '#died2', 0.4);
    pageFrame(s);
  },

  reunion(s) {
    const tw = s.time('#twist'), y15 = s.time('#y2015'), leap = s.time('#leap'), fin = s.time('#finally');
    cam(s, [[0, 540, 960, 1.0, 0], ['#y2015', 540, 1250, 1.15, 0.3], ['#leap', 560, 1150, 1.3, 0.25], ['#finally', 540, 960, 1.0, 0.5]]);
    panel(s, 'assets/panel-station.png', { at: -1, out: y15 });
    overlay(s, 'rgba(16,14,34,0.55)', { at: -1, out: y15 });
    caption(s, 'The ending almost nobody knows…', { x: 90, y: 640, at: '#twist', out: y15, size: 44 });
    panel(s, 'assets/panel-campus.png', { at: y15 });
    petals(s, { at: y15, count: 30 });
    stamp(s, '2015', { x: 540, y: 640, at: '2015', out: fin, color: RED });
    caption(s, 'University of Tokyo', { x: 300, y: 760, at: 'university', out: fin, size: 40 });
    prof(s, { x: 680, size: 800, at: y15, enter: 'fade', heads: [['laugh', -1, 999]], arms: (t) => (t > leap ? { lu: 95, lf: 30, ru: -95, rf: -30 } : {}) });
    // Hachikō leaps up into his arms
    const lp = s.clamp((s.t - leap) / 0.55, 0, 1), arc = Math.sin(Math.PI * Math.min(1, lp)) * 260;
    dog(s, { x: 300 + 250 * s.ease.out(lp), feet: FEET - arc - 120 * lp, size: 470, pose: 'stand', tilt: -28 * lp, heads: [['happy', -1, 999]], at: y15, enter: 'fade', wag: 2 });
    s.burst({ x: 600, y: 1100, at: leap + 0.5, count: 40, colors: ['#F4B6C2', RED, '#FBF6EA'] });
    prop(s, 'heart', { x: 600, y: 900, h: 120, at: leap + 0.5, float: 12 });
    titleCard(s, 'FINALLY', 'TOGETHER', 'AFTER NINETY YEARS', { y: 470, at: '#finally' });
    sfx(s, 'whoosh_fast', '#twist', 0.5); sfx(s, 'dog_bark', '#leap', 0.55); sfx(s, 'sparkle', leap + 0.5, 0.55); sfx(s, 'bell', '#finally', 0.35);
    pageFrame(s);
  },
};
