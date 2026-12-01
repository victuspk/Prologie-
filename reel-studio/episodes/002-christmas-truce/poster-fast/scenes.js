// The Christmas Truce of 1914, in the Comic History paper-puppet style.
// Puppets are cut-out felt parts (generated sheets, keyed) joined at brass pins; the map is printed on paper.
import P from './assets/parts.js';
import MAP from './assets/printmap.js';

const INK = '#2B2219', PAPER = '#F1E8D2', CARD = '#F5E9C4', RED = '#C8463A', SEA = '#A6CCD3';
const FONT_SC = "'IM Fell English SC', serif", FONT_IT = "'IM Fell English', serif", FONT_SHOUT = "'Lilita One', sans-serif", FONT_NUM = "'Old Standard TT', serif";
const FULL = (s) => ({ x: s.full.w / 2, y: s.full.h / 2, w: s.full.w, h: s.full.h });

// ---------- helpers ----------
const twos = (t) => Math.floor(t * 12) / 12;                       // puppets move on twos
const bell = (t, t0, d) => (t < t0 || t > t0 + d ? 0 : Math.sin(Math.PI * (t - t0) / d));
const ramp = (s, t0, d) => s.ease.outBack(s.clamp((s.t - t0) / d, 0, 1));
const img = (s, part, x, y, o = {}) => s.image(part.src, { x, y, w: part.w, h: part.h, frame: 'none', shadow: false, radius: 0, enter: 'none', sfx: false, camera: false, overlap: true, ...o });

function panelImage(s, src, o = {}) {
  s.image(src, { ...FULL(s), fit: 'cover', frame: 'none', shadow: false, radius: 0, enter: o.enter || 'none', at: o.at ?? 0, out: o.out, sfx: false, camera: false, overlap: true, opacity: o.opacity });
}

// The comic page: cream gutter and an ink panel frame on top of everything.
function pageFrame(s) {
  s.draw({ at: -1, camera: false, overlap: true, box: { ...FULL(s) } }, (ctx) => {
    const g = 26, W = s.full.w, H = s.full.h;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, g); ctx.fillRect(0, H - g, W, g); ctx.fillRect(0, 0, g, H); ctx.fillRect(W - g, 0, g, H);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(g, g, W - 2 * g, H - 2 * g);
  });
}

// A pale yellow comic caption box with italic serif text (top-left of the panel).
function caption(s, text, { x = 70, y = 330, at = 0, out, size = 46, w } = {}) {
  s.draw({ at, out, enter: 'drop', dur: 0.35, camera: false, box: { x: x + (w || 520) / 2, y: y + 40, w: w || 520, h: 90 } }, (ctx) => {
    ctx.font = `italic ${size}px ${FONT_IT}`;
    const tw = ctx.measureText(text).width, bw = w || tw + 56, bh = size + 40;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.012);
    ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = CARD; ctx.fillRect(0, 0, bw, bh); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(0, 0, bw, bh);
    ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(text, 28, bh / 2 + 2);
    ctx.restore();
  });
}

// A speech bubble with a tail pointing to (tx, ty).
function bubble(s, text, { x, y, tx, ty, at, out, size = 64, exit }) {
  s.draw({ at, out, exit, enter: 'pop', dur: 0.3, camera: false, box: { x, y, w: 560, h: 170 } }, (ctx) => {
    ctx.font = `${size}px ${FONT_SHOUT}`;
    const tw = ctx.measureText(text).width, bw = tw + 90, bh = size + 64;
    const x0 = x - bw / 2, y0 = y - bh / 2;
    ctx.save();
    ctx.fillStyle = '#FBF6EA'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(x0, y0, bw, bh, bh / 2.2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 30, y0 + bh - 3); ctx.lineTo(tx, ty); ctx.lineTo(x + 18, y0 + bh - 3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 30, y0 + bh); ctx.lineTo(tx, ty); ctx.lineTo(x + 18, y0 + bh); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 4);
    ctx.restore();
  });
}

// The title card on the first frame: cream paper banner, round shout lettering.
function titleCard(s, line1, line2, kicker, { y = 380, at = -1, out } = {}) {
  s.draw({ at, out, camera: false, box: { x: s.cx, y, w: 900, h: 330 } }, (ctx) => {
    ctx.save(); ctx.translate(s.full.w / 2, y); ctx.rotate(-0.02);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
    ctx.fillStyle = CARD; ctx.fillRect(-430, -150, 860, 300); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-430, -150, 860, 300);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = RED;
    ctx.font = `38px ${FONT_SC}`; ctx.fillText(kicker.split('').join(' '), 0, -98);
    ctx.fillStyle = INK; ctx.font = `96px ${FONT_SHOUT}`; ctx.fillText(line1, 0, -14);
    ctx.fillStyle = RED; ctx.fillText(line2, 0, 84);
    ctx.restore();
  });
}

// ---------- the printed map ----------
function printedMap(s, { at = 0, out, alpha = 1 } = {}) {
  s.draw({ at, out, enter: 'fade', dur: 0.4, camera: false, overlap: true, box: { ...FULL(s) } }, (ctx) => {
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.fillStyle = SEA; ctx.fillRect(0, 0, s.full.w, s.full.h);
    const lands = [...MAP.others, ...MAP.countries.flatMap((c) => c.paths)].map((d) => new Path2D(d));
    // engraved ripples outside every coast
    for (const [w, c] of [[64, '#B7D7DC'], [50, SEA], [38, '#B7D7DC'], [26, SEA], [16, '#C3DDE1']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round';
      for (const p of lands) ctx.stroke(p);
    }
    // dashed graticule
    ctx.setLineDash([6, 10]); ctx.strokeStyle = 'rgba(43,34,25,0.18)'; ctx.lineWidth = 2;
    for (let x = 120; x < s.full.w; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s.full.h); ctx.stroke(); }
    for (let y = 140; y < s.full.h; y += 260) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s.full.w, y); ctx.stroke(); }
    ctx.setLineDash([]);
    // land: neutral print colour, then each country, a lighter rim, ink borders
    ctx.fillStyle = '#DCCFAF'; for (const d of MAP.others) ctx.fill(new Path2D(d));
    for (const c of MAP.countries) {
      for (const d of c.paths) {
        const p = new Path2D(d);
        ctx.fillStyle = c.color; ctx.fill(p);
        ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(255,250,235,0.35)'; ctx.lineWidth = 26; ctx.stroke(p); ctx.restore();
      }
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    for (const p of lands) ctx.stroke(p);
    // paper grain
    for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(80,60,30,${0.03 + 0.04 * s.rand(i)})`; ctx.fillRect(s.rand(i + 1) * s.full.w, s.rand(i + 2) * s.full.h, 2, 2); }
    // engraved small-caps names
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const name = (t, x, y, size = 40, sp = 0.32) => { ctx.font = `${size}px ${FONT_SC}`; ctx.fillText(t.split('').join(' '.repeat(1)).replace(/ /g, ' '.repeat(Math.round(sp * 4))), x, y); };
    name('FRANCE', 250, 1010, 46); name('BELGIUM', 650, 830, 32); name('GERMAN', 930, 640, 36); name('EMPIRE', 930, 690, 36);
    name('BRITAIN', 150, 560, 36); name('NETHERLANDS', 790, 470, 28);
    ctx.font = `italic 40px ${FONT_IT}`; ctx.fillText('North Sea', 520, 360);
    ctx.restore();
  });
}
const mp = (n) => ({ x: MAP.points[n][0], y: MAP.points[n][1] });
const FRONT = ['nieuwpoort', 'ypres', 'ploegsteert', 'arras', 'soissons', 'reims', 'verdun', 'nancy', 'swiss'].map(mp);

// The front line printed in red, with red-handled scissors cutting along it.
function cutFront(s, { at, dur = 1.4, out }) {
  const t0 = s.time(at);
  const seg = []; let total = 0;
  for (let i = 1; i < FRONT.length; i++) { const l = Math.hypot(FRONT[i].x - FRONT[i - 1].x, FRONT[i].y - FRONT[i - 1].y); seg.push(l); total += l; }
  const along = (p) => { let left = total * p; for (let i = 1; i < FRONT.length; i++) { if (left <= seg[i - 1]) { const f = left / seg[i - 1]; return { x: FRONT[i - 1].x + (FRONT[i].x - FRONT[i - 1].x) * f, y: FRONT[i - 1].y + (FRONT[i].y - FRONT[i - 1].y) * f, a: Math.atan2(FRONT[i].y - FRONT[i - 1].y, FRONT[i].x - FRONT[i - 1].x), i }; } left -= seg[i - 1]; } const L = FRONT.at(-1); return { ...L, a: 0.8, i: FRONT.length - 1 }; };
  s.draw({ at, out, camera: false, overlap: true, box: { x: 700, y: 1080, w: 600, h: 700 } }, (ctx, life) => {
    const p = s.clamp(life.local / dur, 0, 1), tip = along(p);
    ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([16, 10]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(FRONT[0].x, FRONT[0].y);
    for (let i = 1; i < tip.i; i++) ctx.lineTo(FRONT[i].x, FRONT[i].y);
    ctx.lineTo(tip.x, tip.y); ctx.stroke(); ctx.restore();
  });
  const sc = P.props.scissors;
  s.draw({ at, out: s.time(at) + dur + 0.4, camera: false, overlap: true, box: { x: 700, y: 1080, w: 600, h: 700 } }, () => {});
  // scissors follow the tip (snipping = small open/close rotation)
  const p = s.clamp((s.t - t0) / dur, 0, 1), tip = along(p);
  const snip = Math.sin(s.t * 26) * 9;
  s.group({ x: tip.x, y: tip.y, rotate: tip.a * 180 / Math.PI + 135 + snip, scale: 0.42, at, out: s.time(at) + dur + 0.4 }, () => {
    img(s, sc, 0, 0, { at, out: s.time(at) + dur + 0.4 });
  });
}

// ---------- the paper puppet ----------
// who: 'tommy' | 'fritz'. (x, feet) in frame px. size: puppet height in px (feet to top of hat).
// heads: [[name, from, to], ...] in scene seconds ('smile' | 'sing' | 'sad'); arms(t) -> { lu, lf, ru, rf } degrees;
// hops: [[t0, dur, height, dx]] (dx = x travelled during the hop); bob: idle sway on.
function puppet(s, who, { x, feet, size = 640, at = 0, out, heads = [['smile', -1, 999]], arms = () => ({}), hops = [], enter = 'none', lean = 0 }) {
  const K = P[who], T = K.torso, H = K.smile, U = K.lu, F = K.lf, L = K.ll, HAT = K.hat;
  const tall = (L.h - 25) + (T.h - 40) + H.h * 0.82 + (who === 'tommy' ? 60 : 110);
  const sc = size / tall;
  const t = twos(s.t);
  let dx = 0, dy = 0;
  for (const [t0, d, hgt, run] of hops) {
    const T0 = s.time(t0);
    if (t >= T0 + d) dx += run; else if (t > T0) { const f = (t - T0) / d; dx += run * f; dy -= Math.sin(Math.PI * f) * hgt; }
  }
  const sway = Math.sin(s.t * 2.2 + x) * 1.6 + lean;
  const hipY = feet - (L.h - 25) * sc + dy + Math.sin(s.t * 3 + x) * 2;
  const a = { lu: 6, lf: 4, ru: -6, rf: -4, ...arms(t) };
  const o = { at, out };
  s.group({ x: x + dx, y: hipY, scale: sc, rotate: sway, at, out, enter }, () => {
    // legs (behind the torso)
    for (const [side, part] of [[-1, K.ll], [1, K.rl]]) {
      s.group({ x: side * T.w * 0.17, y: 10, rotate: -side * (bell(t, -1, 0) + (dy < 0 ? 6 : 0)), ...o }, () => img(s, part, 0, part.h / 2 - 35, o));
    }
    img(s, T, 0, -T.h / 2 + 40, o);
    // arms: shoulder pin -> upper arm -> elbow pin -> forearm
    const shY = -T.h + 40 + 78;
    for (const [side, up, fo, ua, fa] of [[-1, K.lu, K.lf, a.lu, a.lf], [1, K.ru, K.rf, a.ru, a.rf]]) {
      s.group({ x: side * (T.w / 2 - 92), y: shY, rotate: ua, ...o }, () => {
        s.group({ x: 0, y: up.h - 62, rotate: fa, ...o }, () => img(s, fo, 0, fo.h / 2 - 30, o));
        img(s, up, 0, up.h / 2 - 32, o);
      });
    }
    // head with expression swaps, then the hat
    const neckY = -T.h + 40 + 22;
    s.group({ x: 0, y: neckY, rotate: Math.sin(s.t * 1.7 + x) * 3, ...o }, () => {
      const hy = -H.h / 2 + 46;
      for (const [nm, from, to] of heads) img(s, K[nm], 0, hy, { at: from, out: to, exit: 'none' });
      const hatY = who === 'tommy' ? hy - H.h / 2 + 30 : hy - H.h / 2 + 10;
      img(s, HAT, who === 'tommy' ? 0 : 4, hatY, o);
    });
  });
  return { x: x + dx, top: feet - size + dy };
}

function prop(s, name, { x, y, h, at, out, rotate = 0, enter = 'pop', float = 0 }) {
  const p = P.props[name], k = h / p.h;
  return s.image(p.src, { x, y: y + Math.sin(s.t * 2 + x) * float, w: p.w * k, h, frame: 'none', shadow: false, radius: 0, at, out, rotate, enter, sfx: enter === 'none' ? false : undefined, camera: false, overlap: true });
}

// ---------- camera: a key per beat, so the picture changes every second ----------
// shots: [[t, x, y, zoom, dur]]; t may be a cue. The first shot sets the opening frame.
function cam(s, shots) {
  // the camera puts (x, y) at the frame point (s.cx, s.cy); keep the whole frame inside the picture at that zoom
  const ax = s.cx, ay = s.cy, W = s.full.w, H = s.full.h;
  const cx = (x, z) => Math.min(W - (W - ax) / z, Math.max(ax / z, x));
  const cy = (y, z) => Math.min(H - (H - ay) / z, Math.max(ay / z, y));
  s.camera(shots.map(([t, x, y, zoom, dur = 0.35]) => ({ at: s.time(t), x: zoom <= 1 ? ax : cx(x, zoom), y: zoom <= 1 ? ay : cy(y, zoom), zoom: Math.max(1, zoom), dur })));
}
const CX = 540, CY = 960;

// ---------- scenes (fast cut) ----------
export default {
  hook(s) {
    cam(s, [[0, CX, 700, 1.18, 0], ['war', CX, 760, 1.02, 0.25], ['#why', 540, 1050, 1.14, 0.3], ['to', CX, CY, 1.0, 0.3]]);
    panelImage(s, 'assets/panel-night.png', { at: -1 });
    puppet(s, 'tommy', { x: 270, feet: 1430, size: 620, at: -1, heads: [['sad', -1, 999]], hops: [['war', 0.28, 50, 0]], arms: (t) => ({ ru: -8 - 18 * bell(t, s.time('war'), 0.6), rf: -10 }) });
    puppet(s, 'fritz', { x: 810, feet: 1430, size: 620, at: -1, heads: [['sad', -1, 999]], hops: [['war', 0.28, 50, 0]], arms: (t) => ({ lu: 8 + 18 * bell(t, s.time('war'), 0.6), lf: 10 }) });
    titleCard(s, 'THEY STOPPED', 'A WORLD WAR', 'CHRISTMAS · 1914', { y: 470 });
    s.short.jolt('war');
    caption(s, 'Nobody ordered it.', { x: 330, y: 690, at: '#why', size: 46 });
    pageFrame(s);
  },

  front(s) {
    const f0 = mp('nieuwpoort'), f1 = mp('reims'), f2 = mp('swiss');
    cam(s, [[0, CX, CY, 1.0, 0], ['#front', f0.x + 80, f0.y + 120, 1.35, 0.3], [0.7, f1.x, f1.y, 1.35, 0.7], ['#sides', 330, 800, 1.3, 0.3], ['#other', 760, 720, 1.3, 0.3], ['#close', CX, 760, 1.12, 0.25], ['shout', CX, CY, 1.0, 0.35]]);
    printedMap(s, { at: 0 });
    cutFront(s, { at: '#front', dur: 1.4 });
    puppet(s, 'tommy', { x: 270, feet: 900, size: 300, at: '#sides', enter: 'drop', heads: [['smile', -1, 999]] });
    puppet(s, 'fritz', { x: 720, feet: 780, size: 300, at: '#other', enter: 'drop', heads: [['smile', -1, 999]] });
    bubble(s, 'OI!', { x: 250, y: 480, tx: 270, ty: 610, at: '#close', size: 64 });
    bubble(s, 'HALLO!', { x: 730, y: 420, tx: 720, ty: 490, at: 'shout', size: 64 });
    s.short.jolt('shout');
    pageFrame(s);
  },

  eve(s) {
    const sing = s.time('#sing'), ans = s.time('#answer');
    cam(s, [[0, CX, 980, 1.08, 0], ['#candles', 800, 1020, 1.3, 0.3], ['#sing', 780, 900, 1.35, 0.25], ['#answer', 290, 900, 1.35, 0.3], ['back', CX, CY, 1.0, 0.3]]);
    panelImage(s, 'assets/panel-night.png', { at: -1 });
    prop(s, 'tree', { x: 860, y: 1000, h: 330, at: 'Then' });
    const cy = 1035;
    prop(s, 'candle1', { x: 600, y: cy, h: 110, at: '#candles' });
    prop(s, 'candle2', { x: 680, y: cy, h: 110, at: s.time('#candles') + 0.15 });
    prop(s, 'candle3', { x: 1000, y: cy - 10, h: 110, at: s.time('#candles') + 0.3 });
    puppet(s, 'fritz', { x: 780, feet: 1430, size: 600, at: -1, heads: [['smile', -1, sing], ['sing', sing, 999]], arms: (t) => ({ ru: -20 - 14 * Math.sin(t * 6), rf: -30 }) });
    puppet(s, 'tommy', { x: 270, feet: 1430, size: 600, at: -1, heads: [['sad', -1, ans], ['sing', ans, 999]], arms: (t) => ({ lu: 14 + 12 * Math.sin(t * 6), lf: 20 }) });
    prop(s, 'note1', { x: 840, y: 640, h: 90, at: '#sing', float: 18 });
    prop(s, 'note2', { x: 920, y: 560, h: 80, at: sing + 0.2, float: 18 });
    bubble(s, 'Stille Nacht…', { x: 690, y: 440, tx: 780, ty: 720, at: '#sing', out: '#answer', size: 58, exit: 'none' });
    prop(s, 'note3', { x: 200, y: 600, h: 80, at: '#answer', float: 18 });
    bubble(s, 'Silent night…', { x: 390, y: 560, tx: 280, ty: 720, at: '#answer', size: 58 });
    caption(s, 'Christmas Eve, 1914', { x: 70, y: 300, at: 'Eve', size: 42 });
    pageFrame(s);
  },

  meet(s) {
    const up = s.time('#morning'), hands = s.time('#hands'), gifts = s.time('#gifts'), bury = s.time('#bury');
    cam(s, [[0, CX, CY, 1.05, 0], ['#morning', CX, 1150, 1.15, 0.3], ['#hands', CX, 1000, 1.4, 0.25], ['#gifts', 470, 930, 1.45, 0.25], ['#bury', CX, 1150, 1.2, 0.4]]);
    panelImage(s, 'assets/panel-dawn.png', { at: 0, enter: 'fade' });
    const shake = (t) => (t > hands && t < gifts ? Math.sin(t * 24) * 7 : 0);
    puppet(s, 'tommy', { x: 230, feet: 1440, size: 580, at: 0, hops: [[up, 0.3, 80, 80], [up + 0.33, 0.3, 60, 70]],
      heads: [['smile', -1, bury], ['sad', bury, 999]], arms: (t) => (t > hands && t < bury ? { ru: -70 + shake(t), rf: -20 } : {}) });
    puppet(s, 'fritz', { x: 850, feet: 1440, size: 580, at: 0, hops: [[up, 0.3, 80, -80], [up + 0.33, 0.3, 60, -70]],
      heads: [['smile', -1, bury], ['sad', bury, 999]], arms: (t) => (t > hands && t < bury ? { lu: 70 + shake(t), lf: 20 } : {}) });
    caption(s, "Sunrise. No man's land.", { x: 70, y: 300, at: 'sunrise', size: 42 });
    const gp = s.clamp((s.t - gifts) / 0.45, 0, 1);
    prop(s, 'gift', { x: 640 - 140 * s.ease.inOut(gp), y: 930 - Math.sin(Math.PI * gp) * 90, h: 120, at: '#gifts', out: '#bury' });
    s.draw({ at: '#bury', enter: 'fade', dur: 0.3, camera: false, overlap: true, box: { ...FULL(s) } }, (ctx) => { ctx.fillStyle = 'rgba(20,24,40,0.55)'; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    prop(s, 'cross', { x: 470, y: 1180, h: 190, at: '#bury', enter: 'rise' });
    prop(s, 'cross', { x: 610, y: 1200, h: 170, at: bury + 0.15, enter: 'rise' });
    pageFrame(s);
  },

  ball(s) {
    cam(s, [[0, CX, 1150, 1.15, 0], ['football', CX, 1050, 1.3, 0.2]]);
    panelImage(s, 'assets/panel-dawn.png', { at: -1 });
    const k = (t) => ((t * 1.6) % 2 < 1 ? (t * 1.6) % 1 : 1 - (t * 1.6) % 1);
    const kick = (t, side) => 25 * Math.max(0, Math.sin(t * 1.6 * Math.PI * (side ? 1 : -1)));
    puppet(s, 'tommy', { x: 220, feet: 1440, size: 560, at: -1, heads: [['smile', -1, 999]], arms: (t) => ({ lu: 30 + kick(t, 1), lf: 30, ru: -30, rf: -30 }) });
    puppet(s, 'fritz', { x: 860, feet: 1440, size: 560, at: -1, heads: [['smile', -1, 999]], arms: (t) => ({ lu: 30, lf: 30, ru: -30 - kick(t, 0), rf: -30 }) });
    const f = k(s.t), bx = 330 + 420 * f, by = 1390 - Math.sin(Math.PI * f) * 420;
    s.draw({ at: 0, camera: false, overlap: true, box: { x: 540, y: 1430, w: 600, h: 40 } }, (ctx) => { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(bx, 1440, 60 - 30 * Math.sin(Math.PI * f), 14, 0, 0, Math.PI * 2); ctx.fill(); });
    prop(s, 'ball', { x: bx, y: by, h: 110, at: 0, enter: 'none', rotate: s.t * 420 });
    bubble(s, 'FOOTBALL!', { x: 540, y: 560, tx: 560, ty: 720, at: 'football', size: 80 });
    s.short.jolt('football');
    pageFrame(s);
  },

  end(s) {
    const back = s.time('back'), mapAt = s.time('#once');
    const pl = mp('ploegsteert');
    cam(s, [[0, CX, CY, 1.0, 0], ['back', CX, 1000, 1.15, 0.2], ['#once', pl.x, pl.y, 1.6, 0], ['Christmas', CX, CY, 1.0, 0.6]]);
    panelImage(s, 'assets/panel-dawn.png', { at: -1, out: back });
    panelImage(s, 'assets/panel-night.png', { at: back, enter: 'none', out: mapAt });
    puppet(s, 'tommy', { x: 220, feet: 1440, size: 560, at: -1, out: mapAt, heads: [['smile', -1, back], ['sad', back, 999]] });
    puppet(s, 'fritz', { x: 860, feet: 1440, size: 560, at: -1, out: mapAt, heads: [['smile', -1, back], ['sad', back, 999]] });
    s.short.flash('back', { color: '#3a0d0d', alpha: 0.55 });
    s.short.jolt('back');
    caption(s, 'The guns came back.', { x: 70, y: 300, at: 'back', out: mapAt, size: 42 });
    printedMap(s, { at: mapAt });
    s.draw({ at: mapAt, camera: false, overlap: true, box: { x: pl.x, y: pl.y - 60, w: 80, h: 140 } }, (ctx, life) => {
      const drop = s.ease.outBack(s.clamp(life.local / 0.3, 0, 1)), py = pl.y - 220 * (1 - drop);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(pl.x, py); ctx.lineTo(pl.x, py - 70); ctx.stroke();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(pl.x, py - 80, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    caption(s, 'Ploegsteert, Belgium, 1914', { x: 300, y: 860, at: mapAt + 0.3, size: 38 });
    titleCard(s, 'ENEMIES', 'CHOSE PEACE', 'FOR ONE CHRISTMAS', { y: 470, at: 'Christmas' });
    pageFrame(s);
  },
};
