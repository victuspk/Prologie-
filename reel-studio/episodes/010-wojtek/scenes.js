// Private Wojtek — Paper History (80 s). v3 look: parallax skies, living battle, glowing route map.
import P from './assets/parts.js';
import { INK, RED, FULL, twos, img, sfx, pageFrame, caption, titleCard, stamp, counter, rain, cam, printedMap, mp, subs } from './poster.js';
import { skyLayer, stars, rays, strip, loopStrip, glowRoute, glowPin, slapIn, vignette } from './fx.js';

const FEET = 1760, GOLD = '#F2C14E', BLUE = '#2F7FD8';

// ---------- Wojtek: body + swappable head (face centre = body centre + (-4,-290)) ----------
// heads: [[name, from, to]] happy | roar | sleepy | sad ; walk 0..1 ; carry: 'crate' | 'shell' | 'beer' | null
function bear(s, { x, feet = FEET, k = 0.62, heads = [['happy', -1, 999]], walk = 0, carry = null, at = -1, out, enter = 'none', lean = 0, flip = false }) {
  const B = P.bear, o = { at, out }, t = twos(s.t);
  const bob = -Math.abs(Math.sin(t * 6)) * 26 * walk + Math.sin(s.t * 1.8) * 4;
  s.group({ x, y: feet + bob * k, scale: k, at, out, enter }, () => s.group({ x: 0, y: 0, scale: flip ? -1 : 1, rotate: lean + Math.sin(t * 6) * 3 * walk + Math.sin(s.t * 1.2 + x) * 1.5, at, out }, () => {
    img(s, B.body, 0, -435, o);
    s.group({ x: -4, y: -725, rotate: Math.sin(s.t * 1.7 + x) * 4, scale: 0.97, at, out }, () => {
      for (const [nm, from, to] of heads) img(s, B[nm], 0, 0, { at: from, out: to, exit: 'none' });
    });
    if (carry === 'crate') img(s, P.props.crate, 0, -470, { ...o, w: 420, h: 240 });
    if (carry === 'shell') s.group({ x: 40, y: -470, rotate: -35, at, out }, () => img(s, P.props.shell, 0, 0, { ...o, w: 130, h: 407 }));
    if (carry === 'beer') s.group({ x: 160, y: -560, rotate: -25 + Math.sin(s.t * 3) * 10, at, out }, () => img(s, P.props.beer, 0, 0, { ...o, w: 110, h: 307 }));
  }));
}
function piece(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity, bob = 0, rock = 0, flip = false }) {
  const p = P.props[name];
  return s.image(p.src, { x, y: y - Math.abs(Math.sin(twos(s.t) * 6 + x)) * bob, w: p.w * h / p.h * (flip ? -1 : 1), h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate: rotate + Math.sin(s.t * 1.6 + x) * (1 + rock), opacity });
}
// a soldier standing on the ground line (feet at y)
const soldier = (s, n, x, o = {}) => { const h = o.h ?? (n === 'boy' ? 470 : 560); piece(s, n, { x, y: (o.feet ?? FEET) - h / 2, h, enter: 'none', ...o }); };
function ground(s, y0, { at = -1, out, color = ['#D9B26A', '#B8894A'] } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: { x: 540, y: (y0 + 2100) / 2, w: 1600, h: 2100 - y0 } }, (ctx) => {
    const g = ctx.createLinearGradient(0, y0, 0, 2100); g.addColorStop(0, color[0]); g.addColorStop(1, color[1]);
    ctx.fillStyle = g; ctx.fillRect(-300, y0, 1680, 2100 - y0);
  });
}
// muzzle flashes + shell bursts on the battlefield
function battle(s, { at = -1, out, every = 0.9 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const T = s.t + i * every * 0.37, p = (T % every) / every, n = Math.floor(T / every) + i * 7;
      const x = 120 + s.rand(n) * 840, y = 950 + s.rand(n + 3) * 450, r = 40 + 220 * p;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,230,150,${0.7 * (1 - p)})`); g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,${120 + 100 * s.rand(i)},60,${0.5 + 0.4 * s.rand(i + 5)})`; ctx.fillRect(s.rand(i + 9) * s.full.w + Math.sin(s.t + i) * 20, (s.rand(i + 1) * s.full.h - s.t * (60 + 80 * s.rand(i + 2))) % s.full.h + s.full.h * (s.t * 0 + 1) % s.full.h, 4, 4); }
  });
}
function smoke(s, { at = -1, out, y = 1300 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    for (let i = 0; i < 9; i++) {
      const x = ((s.rand(i) * 1400 + s.t * (30 + 20 * s.rand(i + 1))) % 1400) - 160, yy = y + s.rand(i + 2) * 300 - Math.sin(s.t * 0.5 + i) * 30, r = 120 + 90 * s.rand(i + 3);
      const g = ctx.createRadialGradient(x, yy, 0, x, yy, r); g.addColorStop(0, 'rgba(60,50,45,0.45)'); g.addColorStop(1, 'rgba(60,50,45,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.fill();
    }
  });
}
function along(pts, q) {
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(l); tot += l; }
  let left = tot * q; for (let i = 1; i < pts.length; i++) { if (left <= seg[i - 1]) { const f = left / seg[i - 1]; return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f }; } left -= seg[i - 1]; }
  return pts[pts.length - 1];
}
const LABELS = [['IRAN', 1000, 1370, 38], ['ITALY', 330, 1040, 32], ['POLAND', 520, 900, 30], ['BRITAIN', 150, 860, 26]];
const SEAS = [['Mediterranean', 520, 1290]];
const PTS = (n) => n.map(mp);
function hearts(s, x, y, at) {
  s.draw({ at, camera: false, overlap: true, box: { x, y: y - 150, w: 400, h: 400 } }, (ctx, life) => {
    for (let i = 0; i < 6; i++) {
      const p = ((life.local * 0.6 + i / 6) % 1), hx = x - 120 + s.rand(i) * 240 + Math.sin(life.local * 3 + i) * 15, hy = y - p * 320, r = 16 + 10 * s.rand(i + 2);
      ctx.globalAlpha = 1 - p; ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(hx, hy + r * 0.6);
      ctx.bezierCurveTo(hx - r * 1.4, hy - r * 0.5, hx - r * 0.5, hy - r * 1.4, hx, hy - r * 0.5); ctx.bezierCurveTo(hx + r * 0.5, hy - r * 1.4, hx + r * 1.4, hy - r * 0.5, hx, hy + r * 0.6); ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
}

export default {
  hook(s) {
    const kg = s.time('#kilos'), pv = s.time('#private'), br = s.time('#bear');
    skyLayer(s, 'assets/bg-battle.png', { zoom0: 1.06, zoom1: 1.2, dur: 9 });
    battle(s);
    cam(s, [[0, 540, 1200, 1.05, 0], ['#kilos', 560, 1300, 1.15, 0.4], ['#private', 600, 1250, 1.25, 0.4], ['#bear', 560, 1000, 1.6, 0.5]]);
    strip(s, P.props.hills, { y: 1560, w: 1800, sway: 30 });
    smoke(s, { y: 1250 });
    ground(s, 1540, { color: ['#7A6248', '#4E3D2C'] });
    piece(s, 'gun', { x: 870, y: 1520, h: 260, at: -1, enter: 'none', rotate: s.t % 0.9 < 0.08 ? -3 : 0 });
    soldier(s, 's3', 180, { bob: 10, h: 520 });
    const bx = 280 + Math.min(s.t, br) * 32;
    bear(s, { x: bx, walk: s.t < br ? 1 : 0, carry: s.t < br ? 'crate' : null, heads: [['happy', -1, br], ['roar', br, 999]] });
    titleCard(s, 'PRIVATE', 'WOJTEK', 'A TRUE STORY · 1944', { y: 620, at: -1, out: kg });
    counter(s, { from: 0, to: 220, x: 540, y: 690, at: kg, out: pv, dur: 1.0, size: 130, suf: ' kg' });
    stamp(s, 'RANK: PRIVATE', { x: 540, y: 690, at: pv, out: br, size: 100 });
    s.short.jolt(br); s.short.flash(br, { color: '#FFF4D0', alpha: 0.4 });
    sfx(s, 'thunder', 0, 0.35); sfx(s, 'steps', 0.3, 0.4); sfx(s, 'paper_slap', '#private', 0.45); sfx(s, 'howl', '#bear', 0.4);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  cub(s) {
    const by = s.time('#boy'), cb = s.time('#cub'), tr = s.time('#trade'), nm = s.time('#name');
    const H = mp('hamadan');
    cam(s, [[0, 540, 1100, 1.0, 0], ['#map', H.x - 120, H.y - 120, 1.6, 0.8], ['#boy', 540, 1300, 1.1, 0.01], ['#cub', 820, 1450, 1.45, 0.4], ['#trade', 600, 1350, 1.2, 0.4], ['#name', 700, 1300, 1.35, 0.5]]);
    slapIn(s, { at: 0, out: by }, () => printedMap(s, { at: 0, out: by, labels: LABELS, seas: SEAS }));
    glowPin(s, H.x, H.y, 0.6, { label: 'Iran', labelDx: -200, color: GOLD });
    stamp(s, '1942', { x: 330, y: 700, at: 0.4, out: by, size: 130 });
    skyLayer(s, 'assets/bg-desert.png', { at: by, zoom0: 1.05, zoom1: 1.15 });
    strip(s, P.props.dunes, { y: 1650, w: 1800, at: by, sway: 30 });
    ground(s, 1620, { at: by });
    soldier(s, 's0', 170, { at: by }); soldier(s, 'officer', 360, { at: by }); soldier(s, 's2', 540, { at: by });
    soldier(s, 'boy', 860, { at: by, enter: 'pop' });
    piece(s, 'cub', { x: 760, y: 1560, h: 260, at: cb, enter: 'pop', rock: 2 });
    rays(s, { x: 760, y: 1500, at: cb, alpha: 0.12 });
    const fly = s.clamp((s.t - tr) / 0.7, 0, 1);
    piece(s, 'choc', { x: 380 + 420 * s.ease.inOut(fly), y: 1250 - Math.sin(fly * Math.PI) * 220, h: 110, at: tr, enter: 'pop', rotate: fly * 360 });
    caption(s, 'chocolate, a penknife, a tin of meat', { x: 110, y: 780, at: tr + 0.2, out: nm, size: 40 });
    stamp(s, 'WOJTEK', { x: 540, y: 690, at: nm, size: 140, color: RED });
    caption(s, '"happy warrior"', { x: 360, y: 800, at: nm + 0.6, size: 44 });
    sfx(s, 'paper_slap', 0, 0.4); sfx(s, 'pop', 0.6, 0.35); sfx(s, 'wind', '#boy', 0.3); sfx(s, 'sparkle', '#cub', 0.5); sfx(s, 'whoosh_fast', '#trade', 0.4); sfx(s, 'paper_slap', '#name', 0.4);
    vignette(s); subs(s); pageFrame(s);
  },

  family(s) {
    const sl = s.time('#sleeps'), wm = s.time('#warm'), be = s.time('#beer'), wr = s.time('#wrestle'), sm = s.time('#smoke');
    skyLayer(s, 'assets/bg-desert.png', { zoom0: 1.12, zoom1: 1.2 });
    s.draw({ at: sl, out: be, enter: 'fade', dur: 0.5, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = 'rgba(12,16,48,0.72)'; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    stars(s, { at: sl, out: be, bottom: 1000 });
    cam(s, [[0, 540, 1450, 1.3, 0], ['#sleeps', 540, 1350, 1.1, 0.4], ['#warm', 600, 1500, 1.4, 0.6], ['#beer', 540, 1250, 1.05, 0.01], ['#wrestle', 560, 1250, 1.2, 0.3], ['#smoke', 600, 1200, 1.3, 0.4]]);
    strip(s, P.props.dunes, { y: 1650, w: 1800, sway: 30 });
    ground(s, 1620);
    // baby with the bottle
    soldier(s, 's5', 330, { out: sl });
    piece(s, 'cub', { x: 620, y: 1600, h: 300, at: -1, out: sl, enter: 'none', rock: 2 });
    s.group({ x: 560, y: 1500, rotate: 40 + Math.sin(s.t * 3) * 8, at: -1, out: sl }, () => img(s, P.props.milk, 0, 0, { at: -1, out: sl, w: 90, h: 194 }));
    // night in the tent
    piece(s, 'tent', { x: 540, y: 1480, h: 330, at: sl, out: be, enter: 'none' });
    soldier(s, 's1', 400, { at: wm, out: be, h: 300, feet: 1640, rotate: -80 });
    piece(s, 'cub', { x: 640, y: 1560, h: 200, at: wm, out: be, enter: 'pop', rotate: -10 + Math.sin(s.t * 1.5) * 3 });
    // grown up
    bear(s, { x: 420, at: be, carry: s.t < wr ? 'beer' : null, heads: [['happy', -1, 999]], lean: s.t > wr && s.t < sm ? Math.sin(s.t * 8) * 10 : 0 });
    soldier(s, 's5', 760, { at: wr, enter: 'pop', rotate: s.t < sm ? Math.sin(s.t * 8 + 1) * 12 : 0 });
    s.short.jolt(wr + 0.4);
    caption(s, 'and eating their cigarettes', { x: 200, y: 780, at: sm, size: 42 });
    sfx(s, 'pop', 0, 0.35); sfx(s, 'wind', '#sleeps', 0.3); sfx(s, 'pop', '#beer', 0.4); sfx(s, 'crowd_applause', '#wrestle', 0.3);
    vignette(s); subs(s); pageFrame(s);
  },

  ship(s) {
    const np = s.time('#nopets'), en = s.time('#enlist'), pa = s.time('#papers'), db = s.time('#double');
    const R = PTS(['hamadan', 'kirkuk', 'gaza', 'alex', 'taranto']);
    cam(s, [[0, 700, 1250, 1.3, 0], ['#nopets', 560, 1250, 1.2, 0.5], ['#enlist', 540, 1250, 1.1, 0.01], ['#papers', 540, 1200, 1.25, 0.5], ['#double', 540, 1250, 1.05, 0.4]]);
    printedMap(s, { at: 0, out: en, labels: LABELS, seas: SEAS });
    const q = s.ease.inOut(s.clamp(s.t / (np + 0.8), 0, 1)), sp = along(R, q);
    glowRoute(s, R, { at: 0, dur: np + 0.8, color: RED });
    piece(s, 'ship', { x: sp.x, y: sp.y - 30, h: 80, at: 0, out: en, enter: 'pop', rock: 1 });
    glowPin(s, mp('taranto').x, mp('taranto').y, 1.0, { label: 'Italy', labelDx: -200, color: GOLD });
    stamp(s, 'NO ANIMALS', { x: 540, y: 690, at: np, out: en, size: 120, color: RED });
    // enlisted
    s.draw({ at: en, camera: false, overlap: true, box: FULL(s) }, (ctx) => { const g = ctx.createLinearGradient(0, 0, 0, s.full.h); g.addColorStop(0, '#E7D7B1'); g.addColorStop(1, '#C9B184'); ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    rays(s, { x: 540, y: 1100, at: en, alpha: 0.12 });
    bear(s, { x: 360, feet: 1800, k: 0.66, at: en, heads: [['happy', -1, 999]] });
    piece(s, 'paybook', { x: 790, y: 1300, h: 380, at: en + 0.2, enter: 'drop', rotate: 6 });
    stamp(s, 'PRIVATE WOJTEK', { x: 540, y: 690, at: en + 0.1, out: db, size: 100 });
    for (let i = 0; i < 6; i++) piece(s, 'beer', { x: 640 + (i % 3) * 120, y: 1700 - Math.floor(i / 3) * 0, h: 200, at: db + i * 0.1, enter: 'drop', rotate: -8 + i * 4 });
    stamp(s, 'DOUBLE RATIONS', { x: 540, y: 690, at: db, size: 100, color: RED });
    sfx(s, 'wavecrash', 0, 0.35); sfx(s, 'paper_slap', '#enlist', 0.5); sfx(s, 'sparkle', '#double', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },

  cassino(s) {
    const gn = s.time('#guns'), cr = s.time('#crates'), ca = s.time('#carry'), nv = s.time('#never');
    skyLayer(s, 'assets/bg-battle.png', { zoom0: 1.1, zoom1: 1.25, dur: 10 });
    battle(s, { at: gn, every: 0.6 });
    cam(s, [[0, 420, 1100, 1.35, 0], ['#cassino', 420, 1150, 1.25, 0.6], ['#guns', 540, 1250, 1.05, 0.3], ['#crates', 400, 1350, 1.2, 0.4], ['#carry', 560, 1300, 1.35, 0.5], ['#never', 540, 1250, 1.1, 0.4]]);
    strip(s, P.props.hills, { y: 1560, w: 1800, sway: 30 });
    smoke(s, { y: 1200 });
    ground(s, 1540, { color: ['#7A6248', '#4E3D2C'] });
    piece(s, 'gun', { x: 880, y: 1500, h: 300, at: -1, enter: 'none', rotate: (s.t - gn) % 0.6 < 0.06 && s.t > gn ? -4 : 0 });
    const wx = (s.t - cr) * 60;
    soldier(s, 's3', 120 + Math.max(0, wx), { at: cr, bob: 14 });
    soldier(s, 's3', -60 + Math.max(0, wx), { at: cr + 0.3, bob: 14, h: 520 });
    bear(s, { x: 360 + Math.max(0, (s.t - ca) * 70), at: ca, enter: 'pop', walk: 1, carry: 'crate', heads: [['roar', -1, nv], ['happy', nv, 999]] });
    caption(s, 'Monte Cassino · May 1944', { x: 200, y: 760, at: 0.4, out: gn, size: 44 });
    for (let i = 0; i < 4; i++) { s.short.jolt(gn + 0.1 + i * 0.6); }
    stamp(s, 'NOT ONE DROPPED', { x: 540, y: 690, at: nv, size: 100, color: RED });
    sfx(s, 'thunder', '#guns', 0.55); sfx(s, 'thunder', gn + 1.2, 0.45); sfx(s, 'steps', '#crates', 0.45); sfx(s, 'woodcrack', '#carry', 0.3); sfx(s, 'paper_slap', '#never', 0.4);
    vignette(s, { alpha: 0.6 }); subs(s); pageFrame(s);
  },

  badge(s) {
    const em = s.time('#emblem');
    s.draw({ at: 0, camera: false, overlap: true, box: FULL(s) }, (ctx) => { const g = ctx.createRadialGradient(540, 1100, 50, 540, 1100, 1100); g.addColorStop(0, '#5C6B3C'); g.addColorStop(1, '#2A3119'); ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    rays(s, { x: 540, y: 1150, alpha: 0.16 });
    cam(s, [[0, 540, 1150, 1.0, 0], ['#emblem', 540, 1150, 1.3, 0.6]]);
    const sp = s.ease.outBack(s.clamp(s.t / 0.5, 0, 1));
    piece(s, 'badge', { x: 540, y: 1150, h: 640 * sp + 1, at: 0, enter: 'none', rotate: (1 - sp) * -30 });
    s.burst({ x: 540, y: 1150, at: 0.4, count: 40, colors: [GOLD, '#FBF6EA'] });
    sfx(s, 'paper_slap', 0, 0.5); sfx(s, 'sparkle', '#emblem', 0.5);
    vignette(s); subs(s); pageFrame(s);
  },

  home(s) {
    const ct = s.time('#cant'), nh = s.time('#nohome'), sc = s.time('#scotland'), zo = s.time('#zoo'), ed = s.time('#edinburgh');
    const W = mp('warsaw'), E = mp('edinburgh');
    cam(s, [[0, 540, 1250, 1.05, 0], ['#cant', W.x, W.y, 1.6, 0.5], ['#nohome', W.x, W.y, 1.45, 0.4], ['#scotland', 330, 980, 1.3, 0.6], ['#zoo', 540, 1250, 1.15, 0.01], ['#edinburgh', 540, 1300, 1.3, 0.5]]);
    // victory
    skyLayer(s, 'assets/bg-desert.png', { at: -1, out: ct });
    ground(s, 1620, { out: ct });
    soldier(s, 's0', 200, { out: ct, bob: 20 }); soldier(s, 's5', 880, { out: ct, bob: 20 });
    bear(s, { x: 540, out: ct, heads: [['happy', -1, 999]], lean: Math.sin(s.t * 6) * 6 });
    s.burst({ x: 540, y: 900, at: 0.2, count: 50, colors: [RED, '#FBF6EA', GOLD] });
    // Poland is lost to them
    printedMap(s, { at: ct, out: zo, labels: LABELS, seas: SEAS });
    s.draw({ at: ct, out: zo, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; const a = 0.35 + 0.15 * Math.sin(s.t * 3);
      const g = ctx.createRadialGradient(W.x, W.y, 10, W.x, W.y, 260); g.addColorStop(0, `rgba(120,20,20,${a})`); g.addColorStop(1, 'rgba(120,20,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h); ctx.restore();
    });
    glowPin(s, W.x, W.y, ct + 0.2, { label: 'Home', labelDx: 30, color: RED });
    const R = PTS(['naples', 'edinburgh']), q = s.ease.inOut(s.clamp((s.t - sc) / 1.4, 0, 1)), sp = along(R, q);
    glowRoute(s, R, { at: sc, dur: 1.4, color: BLUE });
    piece(s, 'ship', { x: sp.x, y: sp.y - 25, h: 60, at: sc, out: zo, enter: 'pop' });
    glowPin(s, E.x, E.y, sc + 1.4, { label: 'Scotland', labelDx: 20, color: GOLD });
    // goodbye
    skyLayer(s, 'assets/bg-scot.png', { at: zo, out: ed, zoom0: 1.08, zoom1: 1.16 });
    ground(s, 1620, { at: zo, out: ed, color: ['#5E7A4A', '#3C5230'] });
    soldier(s, 's0', 760, { at: zo, out: ed }); soldier(s, 'officer', 930, { at: zo, out: ed });
    bear(s, { x: 360, at: zo, out: ed, heads: [['sad', -1, 999]] });
    rain(s, { at: zo, out: ed });
    skyLayer(s, 'assets/bg-zoo.png', { at: ed, zoom0: 1.1, zoom1: 1.18 });
    bear(s, { x: 560, feet: 1640, k: 0.55, at: ed, heads: [['sad', -1, 999]] });
    piece(s, 'fence', { x: 540, y: 1700, h: 420, at: ed, enter: 'none' });
    stamp(s, '1947', { x: 540, y: 690, at: ed + 0.2, size: 130 });
    sfx(s, 'cheer', 0, 0.45); sfx(s, 'heartbeat', '#cant', 0.5); sfx(s, 'whoosh_fast', '#scotland', 0.4); sfx(s, 'storm', '#zoo', 0.3); sfx(s, 'paper_slap', '#edinburgh', 0.4);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  twist(s) {
    const vs = s.time('#visit'), pl = s.time('#polish'), hd = s.time('#head'), cl = s.time('#climb'), py = s.time('#play');
    skyLayer(s, 'assets/bg-zoo.png', { zoom0: 1.1, zoom1: 1.22, dur: 10 });
    cam(s, [[0, 540, 1150, 1.0, 0], ['#visit', 540, 1350, 1.15, 0.5], ['#polish', 300, 1300, 1.4, 0.4], ['#head', 700, 1150, 1.5, 0.4], ['#climb', 540, 1350, 1.2, 0.4], ['#play', 600, 1300, 1.35, 0.5]]);
    titleCard(s, 'THE PART', 'NOBODY KNOWS', 'EDINBURGH ZOO', { y: 640, at: 0, out: vs });
    bear(s, { x: 700, feet: 1600, k: 0.55, at: -1, heads: [['sleepy', -1, hd], ['happy', hd, 999]], lean: s.t > py ? Math.sin(s.t * 8) * 10 : 0 });
    piece(s, 'fence', { x: 540, y: 1660, h: 420, at: -1, enter: 'none' });
    soldier(s, 'officer', 200, { at: vs, enter: 'pop', feet: 1900 }); soldier(s, 's2', 380, { at: vs + 0.2, enter: 'pop', feet: 1900, out: cl });
    // the climber: up over the fence, then into the enclosure
    const c = s.clamp((s.t - cl) / 0.9, 0, 1);
    soldier(s, 's2', 380 + 160 * c, { at: cl, feet: 1900 - Math.sin(c * Math.PI) * 380 - 300 * c, rotate: s.t > py ? Math.sin(s.t * 8 + 1) * 14 : -10 * Math.sin(c * Math.PI) });
    caption(s, '"Wojtek! Wojtek!"', { x: 120, y: 780, at: pl, out: cl, size: 46 });
    hearts(s, 640, 1150, py + 0.3);
    sfx(s, 'heartbeat', 0, 0.35); sfx(s, 'pop', '#visit', 0.35); sfx(s, 'sparkle', '#head', 0.45); sfx(s, 'cheer', '#play', 0.35);
    vignette(s); subs(s); pageFrame(s);
  },

  end(s) {
    const b2 = s.time('#bear2'), br = s.time('#brother');
    skyLayer(s, 'assets/bg-scot.png', { zoom0: 1.15, zoom1: 1.25, dur: 8 });
    rays(s, { x: 540, y: 900, alpha: 0.12 });
    cam(s, [[0, 540, 1350, 1.35, 0], ['#bear2', 600, 1300, 1.2, 0.6], ['#brother', 540, 1250, 1.0, 0.8]]);
    ground(s, 1650, { color: ['#5E7A4A', '#3C5230'] });
    piece(s, 'statue', { x: 540, y: 1460, h: 640, at: -1, enter: 'none', rock: -1 });
    titleCard(s, 'HE WAS A BEAR', 'AND A BROTHER', 'PRIVATE WOJTEK · 1942–1963', { y: 640, at: br });
    s.burst({ x: 540, y: 1100, at: br, count: 40, colors: [GOLD, '#FBF6EA', RED] });
    sfx(s, 'wind', 0, 0.3); sfx(s, 'sparkle', '#brother', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },
};
