// Hiroo Onoda — Paper History (81 s). v3 look: parallax jungle, living night, glowing map.
import P from './assets/parts.js';
import { INK, RED, FULL, twos, img, sfx, pageFrame, caption, titleCard, stamp, counter, rain, cam, printedMap, mp, subs } from './poster.js';
import { skyLayer, stars, rays, strip, loopStrip, glowRoute, glowPin, slapIn, vignette } from './fx.js';

const FEET = 1760, GOLD = '#F2C14E', BLUE = '#2F7FD8';

// ---------- Onoda rig (sheet pins; body centre = feet - 384) ----------
// heads: young | sus | old | tear ; arms(t) -> { l, r } degrees ; gun: 'hold' | 'aim' | null
function onoda(s, { x, feet = FEET, k = 0.74, heads = [['young', -1, 999]], arms = null, gun = 'hold', walk = 0, at = -1, out, enter = 'none', flip = false }) {
  const O = P.on, o = { at, out }, t = twos(s.t);
  const bob = -Math.abs(Math.sin(t * 6)) * 18 * walk + Math.sin(s.t * 1.8) * 3;
  const a = arms ? arms(s.t) : { l: Math.sin(s.t * 1.4 + x) * 3, r: gun ? -18 : -Math.sin(s.t * 1.4 + x) * 3 };
  const cy = -384;
  s.group({ x, y: feet + bob * k, scale: k, at, out, enter }, () => s.group({ x: 0, y: 0, scale: flip ? -1 : 1, rotate: Math.sin(t * 6) * 3 * walk + Math.sin(s.t * 1.2 + x) * 1.2, at, out }, () => {
    s.group({ x: 99.5, y: cy - 311.5, rotate: a.r, ...o }, () => img(s, O.ra, 39, 156.5, o));
    img(s, O.body, 0, cy, o);
    if (gun === 'hold') s.group({ x: 20, y: cy - 60, rotate: -58, at, out }, () => img(s, P.props.rifle, 0, 0, { ...o, w: 620, h: 129 }));
    if (gun === 'aim') s.group({ x: 160, y: cy - 250, rotate: -4, at, out }, () => img(s, P.props.rifle, 0, 0, { ...o, w: 620, h: 129 }));
    s.group({ x: -105.5, y: cy - 314.5, rotate: a.l, ...o }, () => img(s, O.la, -41.5, 159.5, o));
    s.group({ x: -2, y: cy - 361, rotate: Math.sin(s.t * 1.7 + x) * 3, scale: 0.82, at, out }, () => {
      for (const [nm, from, to] of heads) img(s, O[nm], 0, -170, { at: from, out: to, exit: 'none' });
    });
  }));
}
function piece(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity, bob = 0, rock = 0, flip = false }) {
  const p = P.props[name];
  return s.image(p.src, { x, y: y - Math.abs(Math.sin(twos(s.t) * 6 + x)) * bob, w: p.w * h / p.h * (flip ? -1 : 1), h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate: rotate + Math.sin(s.t * 1.6 + x) * (1 + rock), opacity });
}
const person = (s, n, x, o = {}) => { const h = o.h ?? 600; piece(s, n, { x, y: (o.feet ?? FEET) - h / 2, h, enter: 'none', ...o }); };
function ground(s, y0, { at = -1, out, color = ['#3E5A2C', '#22351A'] } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: { x: 540, y: (y0 + 2100) / 2, w: 1600, h: 2100 - y0 } }, (ctx) => {
    const g = ctx.createLinearGradient(0, y0, 0, 2100); g.addColorStop(0, color[0]); g.addColorStop(1, color[1]);
    ctx.fillStyle = g; ctx.fillRect(-300, y0, 1680, 2100 - y0);
  });
}
// foreground leaves that sway (near layer, in front of the actors)
const leavesFront = (s, o = {}) => strip(s, P.props.leaves, { y: 2080, w: 1900, sway: 40, bob: 6, bobSpeed: 0.9, ...o });
const leavesBack = (s, o = {}) => strip(s, P.props.leaves, { y: 1700, w: 1700, sway: 25, phase: 2, ...o });
function fireflies(s, { at = -1, out, count = 26 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const x = s.rand(i) * s.full.w + Math.sin(s.t * 0.7 + i) * 60, y = 700 + s.rand(i + 9) * 1000 + Math.cos(s.t * 0.9 + i * 2) * 40, a = 0.4 + 0.6 * Math.max(0, Math.sin(s.t * 2.5 + i * 1.7));
      const g = ctx.createRadialGradient(x, y, 0, x, y, 18); g.addColorStop(0, `rgba(230,255,140,${a})`); g.addColorStop(1, 'rgba(230,255,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
}
function firelight(s, x, y, { at = -1, out } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const f = 0.22 + 0.06 * Math.sin(s.t * 13) + 0.04 * Math.sin(s.t * 29);
    const g = ctx.createRadialGradient(x, y, 20, x, y, 700); g.addColorStop(0, `rgba(255,170,70,${f})`); g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h); ctx.restore();
  });
}
const LABELS = [['JAPAN', 760, 760, 40], ['PHILIPPINES', 360, 1190, 30]];
const SEAS = [['Pacific Ocean', 760, 1150]];

export default {
  hook(s) {
    const bt = s.time('#but'), kp = s.time('#kept'), yr = s.time('#years');
    skyLayer(s, 'assets/bg-jungle.png', { zoom0: 1.05, zoom1: 1.2, dur: 9 });
    rays(s, { x: 420, y: 200, alpha: 0.08, color: '220,255,200' });
    cam(s, [[0, 540, 1060, 2.2, 0], [0.15, 540, 1200, 1.05, 0.6], ['#but', 540, 1250, 1.15, 0.5], ['#kept', 540, 1250, 1.25, 0.5], ['#years', 540, 1200, 1.35, 0.6]]);
    leavesBack(s);
    ground(s, 1690);
    onoda(s, { x: 540, heads: [['young', -1, kp], ['sus', kp, yr], ['old', yr, 999]] });
    leavesFront(s);
    titleCard(s, 'THE WAR', 'THAT NEVER ENDED', 'A TRUE STORY', { y: 620, at: 0.75, out: bt });
    s.short.jolt(0.75); s.short.flash(0.75, { color: '#FFF6D8', alpha: 0.5 }); sfx(s, 'paper_slap', 0.75, 0.55); sfx(s, 'whoosh_fast', 0.1, 0.5);
    s.short.jolt(s.time('#years'));
    stamp(s, '1945', { x: 540, y: 690, at: bt, out: kp, size: 140 });
    counter(s, { from: 1945, to: 1974, x: 540, y: 690, at: yr - 0.3, dur: 1.4, size: 140 });
    for (let i = 0; i < 6; i++) piece(s, 'calendar', { x: 300 + s.rand(i) * 480, y: 900 + (s.t - yr - i * 0.15) * 900, h: 130, at: yr + i * 0.15, enter: 'none', rotate: (s.t - yr) * 240 + i * 50 });
    sfx(s, 'wind', 0, 0.3); sfx(s, 'paper_slap', '#but', 0.4); sfx(s, 'heartbeat', '#kept', 0.5); sfx(s, 'whoosh_fast', '#years', 0.4);
    vignette(s, { alpha: 0.5 }); subs(s); pageFrame(s);
  },

  orders(s) {
    const od = s.time('#order'), nv = s.time('#never'), n2 = s.time('#never2');
    const T = mp('tokyo'), L = mp('lubang');
    cam(s, [[0, 600, 1000, 1.0, 0], ['#map', 560, 1000, 1.15, 1.2], ['Lubang', L.x + 80, L.y - 80, 1.6, 0.6], ['#order', 540, 1250, 1.1, 0.01], ['#never', 540, 1250, 1.15, 0.3], ['#never2', 540, 1280, 1.22, 0.4]]);
    slapIn(s, { at: 0, out: od }, () => printedMap(s, { at: 0, out: od, labels: LABELS, seas: SEAS }));
    stamp(s, 'DEC 1944', { x: 540, y: 690, at: 0.3, out: od, size: 120 });
    glowPin(s, T.x, T.y, 0.4, { label: 'Tokyo', labelDx: -210, color: RED });
    glowRoute(s, [T, { x: 700, y: 1000 }, L], { at: 1.0, dur: 1.8, color: RED });
    glowPin(s, L.x, L.y, 2.6, { label: 'Lubang Island', labelDx: 30, color: GOLD });
    skyLayer(s, 'assets/bg-island.png', { at: od, zoom0: 1.1, zoom1: 1.18 });
    ground(s, 1690, { at: od, color: ['#D9C38E', '#B9A06A'] });
    person(s, 'commander', 830, { at: od, h: 560 });
    onoda(s, { x: 400, at: od, heads: [['young', -1, 999]], gun: 'hold', arms: (t) => ({ l: 0, r: t > nv ? -150 : -18 }) });
    stamp(s, 'NEVER SURRENDER', { x: 540, y: 690, at: nv, out: n2, size: 100, color: RED });
    stamp(s, 'AND STAY ALIVE', { x: 540, y: 690, at: n2, size: 100, color: RED });
    sfx(s, 'paper_slap', 0, 0.4); sfx(s, 'whoosh_fast', 1.0, 0.35); sfx(s, 'pop', 2.6, 0.35); sfx(s, 'heartbeat', '#never', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },

  jungle(s) {
    const lf = s.time('#leaflets'), tr = s.time('#trick'), hd = s.time('#hides'), rd = s.time('#raids'), dd = s.time('#died');
    skyLayer(s, 'assets/bg-island.png', { at: -1, out: hd, zoom0: 1.12, zoom1: 1.2 });
    cam(s, [[0, 540, 1100, 1.0, 0], ['#leaflets', 540, 1000, 1.1, 0.5], ['#trick', 540, 1150, 1.4, 0.4], ['#hides', 540, 1250, 1.1, 0.01], ['#raids', 600, 1350, 1.05, 0.01], ['#died', 540, 1300, 1.0, 0.8]]);
    ground(s, 1690, { out: hd, color: ['#D9C38E', '#B9A06A'] });
    onoda(s, { x: 540, out: hd, heads: [['young', -1, lf + 0.8], ['sus', lf + 0.8, 999]], gun: 'hold' });
    for (let i = 0; i < 9; i++) piece(s, 'leaflets', { x: 120 + s.rand(i) * 840 + Math.sin(s.t * 2 + i) * 50, y: Math.min(1650, 200 + (s.t - lf - i * 0.12) * (380 + 120 * s.rand(i + 3))), h: 110, at: lf + i * 0.12, out: hd, enter: 'none', rotate: Math.sin(s.t * 3 + i) * 40 });
    caption(s, '"The war is over."', { x: 300, y: 780, at: lf + 0.4, out: tr, size: 46 });
    stamp(s, 'A TRICK?', { x: 540, y: 690, at: tr, out: hd, size: 140, color: RED });
    // into the jungle
    skyLayer(s, 'assets/bg-jungle.png', { at: hd, out: rd, zoom0: 1.1, zoom1: 1.2 });
    leavesBack(s, { at: hd, out: rd });
    ground(s, 1690, { at: hd, out: rd });
    onoda(s, { x: 260 + (s.t - hd) * 160, at: hd, out: rd, walk: 1, heads: [['sus', -1, 999]] });
    leavesFront(s, { at: hd, out: rd });
    // night raids
    skyLayer(s, 'assets/bg-night.png', { at: rd, zoom0: 1.1, zoom1: 1.18 });
    fireflies(s, { at: rd });
    ground(s, 1690, { at: rd, color: ['#1E2A1A', '#0E140C'] });
    piece(s, 'hut', { x: 760, y: 1450, h: 560, at: rd, enter: 'none' });
    onoda(s, { x: 330, at: rd, heads: [['sus', -1, 999]], gun: 'aim', arms: () => ({ l: -70, r: -80 }) });
    s.draw({ at: dd, enter: 'fade', dur: 0.6, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = 'rgba(30,0,0,0.45)'; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    caption(s, 'about 30 islanders were killed', { x: 160, y: 780, at: dd + 0.2, size: 42 });
    sfx(s, 'wind', 0, 0.3); sfx(s, 'paper_rip', '#leaflets', 0.4); sfx(s, 'paper_slap', '#trick', 0.45); sfx(s, 'steps', '#hides', 0.4); sfx(s, 'heartbeat', '#died', 0.5);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  alone(s) {
    const on = s.time('#one'), tw = s.time('#two'), al = s.time('#alone'), rf = s.time('#rifle');
    skyLayer(s, 'assets/bg-night.png', { zoom0: 1.05, zoom1: 1.15, dur: 10 });
    fireflies(s);
    cam(s, [[0, 540, 1350, 1.05, 0], ['#one', 760, 1400, 1.2, 0.4], ['#two', 300, 1400, 1.2, 0.4], ['#alone', 540, 1350, 1.0, 0.8], ['#rifle', 540, 1350, 1.4, 0.6]]);
    ground(s, 1690, { color: ['#1E2A1A', '#0E140C'] });
    firelight(s, 540, 1640);
    person(s, 'waver', 840, { out: on, h: 560, enter: 'none' });
    person(s, 'rifleman', 190, { out: tw, h: 560 });
    person(s, 'sitter', 330, { out: tw, h: 450, feet: 1780 });
    piece(s, 'fire', { x: 560, y: 1690, h: 240, at: -1, enter: 'none', rotate: Math.sin(s.t * 9) * 2 });
    s.short.flash(tw, { color: '#FFFFFF', alpha: 0.5 }); s.short.jolt(tw);
    onoda(s, { x: 760, heads: [['young', -1, al], ['old', al, 999]], gun: s.t > rf ? null : 'hold', arms: s.t > rf ? (t) => ({ l: -60 + Math.sin(t * 7) * 18, r: -60 }) : null });
    s.group({ x: 700 + Math.sin(s.t * 7) * 18, y: 1430, rotate: -8, at: rf }, () => img(s, P.props.rifle, 0, 0, { at: rf, w: 560, h: 116 }));
    stamp(s, 'ALONE', { x: 540, y: 690, at: al, out: rf, size: 140 });
    counter(s, { from: 1950, to: 1972, x: 540, y: 690, at: on, out: al, dur: 2.0, size: 120 });
    sfx(s, 'wind', 0, 0.3); sfx(s, 'thunder', '#two', 0.4); sfx(s, 'heartbeat', '#alone', 0.45);
    vignette(s, { alpha: 0.6 }); subs(s); pageFrame(s);
  },

  student(s) {
    const lk = s.time('#looking'), fd = s.time('#found');
    const T = mp('tokyo'), L = mp('lubang');
    cam(s, [[0, 600, 1000, 1.05, 0], ['Suzuki', 560, 1000, 1.15, 0.5], ['#looking', 540, 1250, 1.1, 0.01], ['#found', 620, 1200, 1.3, 0.3]]);
    printedMap(s, { at: 0, out: lk, labels: LABELS, seas: SEAS });
    stamp(s, '1974', { x: 540, y: 690, at: 0.1, out: lk, size: 140 });
    glowRoute(s, [T, { x: 700, y: 1000 }, L], { at: 0.6, dur: 2.2, color: BLUE });
    glowPin(s, L.x, L.y, 2.8, { label: 'Lubang', labelDx: 30, color: GOLD });
    skyLayer(s, 'assets/bg-jungle.png', { at: lk, zoom0: 1.1, zoom1: 1.2 });
    leavesBack(s, { at: lk });
    ground(s, 1690, { at: lk });
    person(s, 'student', 360 + Math.min(s.t - lk, 1.1) * 120, { at: lk, out: fd + 0.5, h: 640, bob: s.t < fd ? 12 : 0 });
    person(s, 'camera', 492, { at: fd + 0.5, h: 640, enter: 'none' });
    onoda(s, { x: 880, at: fd, enter: 'pop', heads: [['sus', -1, 999]], gun: 'aim', arms: () => ({ l: -70, r: -80 }) });
    leavesFront(s, { at: lk });
    s.short.jolt(fd); s.short.flash(fd + 0.6, { color: '#FFFFFF', alpha: 0.7 });
    sfx(s, 'whoosh_fast', 0.6, 0.35); sfx(s, 'steps', '#looking', 0.4); sfx(s, 'paper_slap', '#found', 0.5); sfx(s, 'pop', fd + 0.6, 0.4);
    vignette(s); subs(s); pageFrame(s);
  },

  refuse(s) {
    const no = s.time('#no'), on = s.time('#only');
    skyLayer(s, 'assets/bg-night.png', { zoom0: 1.1, zoom1: 1.2 });
    fireflies(s);
    cam(s, [[0, 540, 1300, 1.1, 0], ['#no', 760, 1150, 1.45, 0.4], ['#only', 600, 1250, 1.2, 0.5]]);
    ground(s, 1690, { color: ['#1E2A1A', '#0E140C'] });
    firelight(s, 540, 1640);
    piece(s, 'fire', { x: 540, y: 1690, h: 220, at: -1, enter: 'none' });
    person(s, 'student', 270, { h: 620 });
    onoda(s, { x: 800, heads: [['old', -1, 999]], gun: 'hold' });
    caption(s, '"The war is over. Come home."', { x: 150, y: 780, at: 0.2, out: no, size: 44 });
    stamp(s, 'NO.', { x: 540, y: 690, at: no, out: on, size: 160, color: RED });
    caption(s, 'only if my commander orders it', { x: 170, y: 780, at: on + 0.2, size: 42 });
    sfx(s, 'wind', 0, 0.3); sfx(s, 'paper_slap', '#no', 0.5);
    vignette(s, { alpha: 0.6 }); subs(s); pageFrame(s);
  },

  order(s) {
    const bk = s.time('#books'), fl = s.time('#flies'), rd = s.time('#reads'), ly = s.time('#lays');
    const T = mp('tokyo'), L = mp('lubang');
    cam(s, [[0, T.x - 100, T.y + 100, 1.4, 0], ['#books', 540, 1250, 1.2, 0.01], ['#flies', 560, 1000, 1.05, 0.01], ['#reads', 540, 1250, 1.15, 0.01], ['#lays', 540, 1350, 1.35, 0.8]]);
    printedMap(s, { at: 0, out: bk, labels: LABELS, seas: SEAS });
    glowPin(s, T.x, T.y, 0.3, { label: 'Japan', labelDx: -220, color: RED });
    s.draw({ at: bk, out: fl, camera: false, overlap: true, box: FULL(s) }, (ctx) => { const g = ctx.createLinearGradient(0, 0, 0, s.full.h); g.addColorStop(0, '#E7D7B1'); g.addColorStop(1, '#C9B184'); ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    person(s, 'commander', 540, { at: bk, out: fl, h: 760, feet: 1800 });
    caption(s, 'now a bookseller', { x: 300, y: 780, at: bk + 0.2, out: fl, size: 44 });
    printedMap(s, { at: fl, out: rd, labels: LABELS, seas: SEAS });
    glowRoute(s, [T, { x: 700, y: 1000 }, L], { at: fl, dur: 1.4, color: GOLD });
    // the order
    skyLayer(s, 'assets/bg-jungle.png', { at: rd, zoom0: 1.1, zoom1: 1.2 });
    rays(s, { x: 600, y: 700, at: ly, alpha: 0.15, color: '255,240,190' });
    leavesBack(s, { at: rd });
    ground(s, 1690, { at: rd });
    person(s, 'commander', 280, { at: rd, h: 580 });
    const down = s.clamp((s.t - ly) / 1.0, 0, 1);
    onoda(s, { x: 720, at: rd, heads: [['old', -1, ly + 0.6], ['tear', ly + 0.6, 999]], gun: s.t > ly ? null : 'hold', arms: s.t > rd + 0.6 && s.t < ly ? () => ({ l: 0, r: -150 }) : null });
    s.group({ x: 760 - 120 * down, y: 1390 + 330 * s.ease.in(down), rotate: 58 - 50 * down, at: ly }, () => img(s, P.props.rifle, 0, 0, { at: ly, w: 600, h: 125 }));
    caption(s, '"You are relieved of duty."', { x: 200, y: 780, at: rd + 0.4, out: ly, size: 44 });
    stamp(s, '29 YEARS', { x: 540, y: 690, at: ly + 0.4, size: 140, color: RED });
    sfx(s, 'pop', 0.3, 0.35); sfx(s, 'paper_slap', '#books', 0.4); sfx(s, 'whoosh_fast', '#flies', 0.4); sfx(s, 'heartbeat', '#reads', 0.4); sfx(s, 'woodcrack', ly + 0.9, 0.35);
    vignette(s); subs(s); pageFrame(s);
  },

  twist(s) {
    const th = s.time('#three'), on = s.time('#onoda'), pd = s.time('#panda'), yt = s.time('#yeti'), io = s.time('#inorder');
    skyLayer(s, 'assets/bg-jungle.png', { zoom0: 1.15, zoom1: 1.25, dur: 10 });
    s.draw({ at: 0, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = 'rgba(245,233,196,0.35)'; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    cam(s, [[0, 540, 1150, 1.0, 0], ['#three', 540, 1250, 1.05, 0.4], ['#yeti', 540, 1250, 1.1, 0.4], ['#inorder', 540, 1200, 1.0, 0.5]]);
    titleCard(s, 'THE PART', 'NOBODY KNOWS', 'NORIO SUZUKI', { y: 640, at: 0, out: th });
    caption(s, 'his three goals:', { x: 330, y: 760, at: th + 0.2, size: 46 });
    ground(s, 1700, { color: ['#3E5A2C', '#22351A'] });
    onoda(s, { x: 200, k: 0.7, at: on, enter: 'pop', heads: [['old', -1, 999]] });
    piece(s, 'panda', { x: 540, y: 1520, h: 380, at: pd, enter: 'pop', rock: 2 });
    piece(s, 'yeti', { x: 870, y: 1490, h: 440, at: yt, enter: 'pop', rock: 2 });
    for (const [x, t0] of [[200, on], [540, pd], [870, yt]]) s.draw({ at: t0 + 0.3, enter: 'pop', dur: 0.2, camera: false, overlap: true, box: { x, y: 1000, w: 140, h: 140 } }, (ctx) => {
      ctx.save(); ctx.translate(x, 1000); ctx.strokeStyle = '#2E8B3E'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-10, 32); ctx.lineTo(48, -38); ctx.stroke(); ctx.restore();
    });
    stamp(s, 'IN THAT ORDER', { x: 540, y: 690, at: io, size: 110, color: RED });
    sfx(s, 'heartbeat', 0, 0.35); sfx(s, 'pop', '#onoda', 0.4); sfx(s, 'pop', '#panda', 0.4); sfx(s, 'pop', '#yeti', 0.4); sfx(s, 'paper_slap', '#inorder', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },

  end(s) {
    const ly = s.time('#loyal'), ov = s.time('#over');
    skyLayer(s, 'assets/bg-island.png', { zoom0: 1.15, zoom1: 1.28, dur: 8 });
    rays(s, { x: 540, y: 900, alpha: 0.12 });
    cam(s, [[0, 540, 1350, 1.1, 0], ['#loyal', 540, 1300, 1.05, 0.6], ['#over', 540, 1200, 1.0, 0.8]]);
    ground(s, 1690, { color: ['#D9C38E', '#B9A06A'] });
    onoda(s, { x: 540, heads: [['old', -1, ov], ['tear', ov, 999]], gun: null, arms: () => ({ l: 0, r: 0 }) });
    loopStrip(s, P.props.waves, { y: 2120, w: 1800, speed: 40, bob: 10 });
    stamp(s, '91', { x: 540, y: 690, at: 0.2, out: ly, size: 160 });
    titleCard(s, 'LOYAL TO A WAR', 'THAT WAS OVER', 'HIROO ONODA · 1922–2014', { y: 640, at: ov });
    sfx(s, 'wavecrash', 0, 0.3); sfx(s, 'sparkle', '#over', 0.4);
    vignette(s); subs(s); pageFrame(s);
  },
};
