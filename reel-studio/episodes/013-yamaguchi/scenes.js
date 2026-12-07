// Tsutomu Yamaguchi — Paper History (85 s). v3: matching ink-and-watercolour set, glowing map, double flash.
import P from './assets/parts.js';
import { INK, RED, FULL, twos, img, sfx, pageFrame, caption, titleCard, stamp, counter, cam, printedMap, mp, subs } from './poster.js';
import { skyLayer, rays, strip, loopStrip, glowRoute, glowPin, slapIn, vignette } from './fx.js';

const FEET = 1810, GOLD = '#F2C14E', BLUE = '#2F7FD8';

// ---------- Yamaguchi rig (sheet pins; body centre = feet - 357.5) ----------
// heads: calm | shock | burn | burn2 | worry | old ; arms(t) -> { l, r } degrees (l + = out, r - = out)
function man(s, { x, feet = FEET, k = 0.78, heads = [['calm', -1, 999]], arms = null, walk = 0, at = -1, out, enter = 'none', rot = 0, face = 1 }) {
  const G = P.ty, o = { at, out }, t = twos(s.t);
  const bob = -Math.abs(Math.sin(t * 6)) * 18 * walk + Math.sin(s.t * 1.8) * 3;
  const a = (arms && arms(s.t)) || { l: 3 + Math.sin(s.t * 1.4 + x) * 3 + Math.sin(t * 6) * 12 * walk, r: -3 - Math.sin(s.t * 1.4 + x) * 3 + Math.sin(t * 6) * 12 * walk };
  const cy = -357.5;
  s.group({ x, y: feet + bob * k, scale: k, at, out, enter }, () => s.group({ x: 0, y: 0, rotate: rot + Math.sin(t * 6) * 3 * walk + Math.sin(s.t * 1.2 + x) * 1.2, at, out }, () => {
    s.group({ x: 2.5, y: cy - 330, rotate: Math.sin(s.t * 1.7 + x) * 3, at, out }, () => {
      for (const [nm, from, to] of heads) img(s, G[nm], 0, -131.5, { at: from, out: to, exit: 'none' });
    });
    img(s, G.body, 0, cy, o);
    s.group({ x: 84.5, y: cy - 266, rotate: a.r, ...o }, () => img(s, G.ra, 17, 158.5, o));
    s.group({ x: -84.5, y: cy - 266, rotate: a.l, ...o }, () => img(s, G.la, -17.5, 158.5, o));
  }));
}
function piece(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity, bob = 0, rock = 0, flip = false }) {
  const p = P.props[name];
  return s.image(p.src, { x, y: y - Math.abs(Math.sin(twos(s.t) * 6 + x)) * bob, w: p.w * h / p.h * (flip ? -1 : 1), h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate: rotate + Math.sin(s.t * 1.6 + x) * (1 + rock), opacity });
}
const person = (s, n, x, o = {}) => { const h = o.h ?? 700; piece(s, n, { x, y: (o.feet ?? FEET) - h / 2, h, enter: 'none', ...o }); };
const grass = (s, o = {}) => strip(s, P.props.grass, { y: 2170, w: 1900, sway: 30, bob: 5, bobSpeed: 0.9, ...o });
const rubble = (s, o = {}) => strip(s, P.props.rubble, { y: 2170, w: 1900, sway: 20, ...o });
function tint(s, color, { at = -1, out, dur = 0.4 } = {}) {
  s.draw({ at, out, enter: 'fade', dur, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = color; ctx.fillRect(0, 0, s.full.w, s.full.h); });
}
// the atomic flash: white-out that slowly fades to a warm glow
function whiteout(s, at, { hold = 0.35, fade = 1.6 } = {}) {
  const t0 = s.time(at);
  s.draw({ at: t0, out: t0 + hold + fade, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    const u = s.t - t0, a = u < hold ? 1 : Math.max(0, 1 - (u - hold) / fade);
    ctx.fillStyle = `rgba(255,252,238,${a})`; ctx.fillRect(0, 0, s.full.w, s.full.h);
  });
  s.short.jolt(t0);
}
// a mushroom cloud rising in the distance
function cloud(s, { x = 540, at = -1, out, base = 1350, h = 900 } = {}) {
  const t0 = typeof at === 'number' ? Math.max(0, at) : s.time(at), f = s.ease.out(s.clamp((s.t - t0) / 2.5, 0, 1));
  piece(s, 'cloud', { x, y: base - h * 0.5 * f + 300 * (1 - f), h: h * (0.4 + 0.6 * f), at, out, enter: 'none', opacity: 0.95 });
}
function embers(s, { at = -1, out, count = 30 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const x = s.rand(i) * s.full.w + Math.sin(s.t * 0.8 + i) * 50, y = s.full.h - ((s.t * (60 + 80 * s.rand(i + 4)) + s.rand(i + 2) * 1900) % 1900), a = 0.35 + 0.5 * Math.max(0, Math.sin(s.t * 3 + i));
      ctx.fillStyle = `rgba(255,${150 + 60 * s.rand(i + 7)},70,${a})`; ctx.beginPath(); ctx.arc(x, y, 3 + 4 * s.rand(i + 1), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
}
function cranesFall(s, { at = -1, out, count = 9 } = {}) {
  const t0 = typeof at === 'number' ? Math.max(0, at) : s.time(at);
  for (let i = 0; i < count; i++) {
    const u = s.t - t0 - i * 0.25;
    piece(s, 'crane', { x: 100 + s.rand(i) * 880 + Math.sin(s.t * 1.5 + i) * 60, y: -100 + ((u * (160 + 60 * s.rand(i + 3))) % 2100), h: 110 + 40 * s.rand(i + 5), at: t0 + i * 0.25, out, enter: 'none', rotate: Math.sin(s.t * 2 + i) * 25 });
  }
}
const LABELS = [['JAPAN', 820, 980, 46]];
const SEAS = [['Sea of Japan', 600, 520], ['Pacific Ocean', 760, 1520]];

export default {
  hook(s) {
    const sv = s.time('#survives'), th = s.time('#three'), sc = s.time('#second'), al = s.time('#alive');
    skyLayer(s, 'assets/bg-ruins.png', { zoom0: 1.05, zoom1: 1.25, dur: 9 });
    cam(s, [[0, 540, 820, 2.2, 0], [0.15, 540, 1050, 1.05, 0.6], ['#survives', 540, 1100, 1.15, 0.4], ['#second', 540, 1000, 1.0, 0.01], ['#alive', 540, 1050, 1.3, 0.6]]);
    cloud(s, { x: 760, at: 0.3, base: 1300, h: 900 });
    cloud(s, { x: 300, at: sc, base: 1350, h: 820 });
    embers(s);
    man(s, { x: 540, heads: [['shock', -1, sv], ['burn', sv, al], ['old', al, 999]] });
    rubble(s);
    titleCard(s, 'HE SURVIVED', 'THE ATOMIC BOMB', 'A TRUE STORY', { y: 640, at: 0.75, out: th });
    s.short.jolt(0.75); s.short.flash(0.75, { color: '#FFF6D8', alpha: 0.5 }); sfx(s, 'paper_slap', 0.75, 0.55); sfx(s, 'whoosh_fast', 0.1, 0.5);
    stamp(s, '3 DAYS LATER', { x: 540, y: 660, at: th + 0.3, out: sc, size: 110 });
    whiteout(s, '#second', { hold: 0.15, fade: 0.8 });
    stamp(s, 'TWICE', { x: 540, y: 660, at: sc + 0.4, out: al, size: 170, color: RED });
    counter(s, { from: 1, to: 93, suf: ' YEARS OLD', x: 540, y: 660, at: al, dur: 1.4, size: 100 });
    sfx(s, 'thunder', 0.3, 0.5); sfx(s, 'thunder', '#second', 0.7); sfx(s, 'heartbeat', '#survives', 0.5); sfx(s, 'sparkle', '#alive', 0.35);
    vignette(s, { alpha: 0.5 }); subs(s); pageFrame(s);
  },

  trip(s) {
    const hi = s.time('#hiro'), sh = s.time('#ships'), ls = s.time('#last');
    const N = mp('nagasaki'), H = mp('hiroshima');
    cam(s, [[0, 560, 1000, 1.0, 0], [0.3, N.x + 100, N.y - 60, 1.5, 0.8], ['#hiro', 500, 1000, 1.25, 0.8], ['#ships', 540, 1150, 1.05, 0.01], ['#last', 540, 1250, 1.2, 0.5]]);
    slapIn(s, { at: 0, out: sh }, () => printedMap(s, { at: 0, out: sh, labels: LABELS, seas: SEAS }));
    stamp(s, '1945', { x: 540, y: 1600, at: 0.2, out: sh, size: 130 });
    glowPin(s, N.x, N.y, 0.4, { label: 'Nagasaki', labelDx: 30, color: GOLD });
    glowRoute(s, [N, { x: 470, y: 900 }, H], { at: hi, dur: 1.4, color: RED });
    glowPin(s, H.x, H.y, hi + 1.3, { label: 'Hiroshima', labelDx: 30, color: RED });
    // the shipyard
    skyLayer(s, 'assets/bg-shipyard.png', { at: sh, zoom0: 1.05, zoom1: 1.15 });
    piece(s, 'tanker', { x: 560 + (s.t - sh) * 20, y: 1420, h: 240, at: sh, enter: 'none' });
    person(s, 'eng1', 220, { at: sh, h: 680 });
    person(s, 'eng2', 880, { at: sh, h: 690 });
    man(s, { x: 540, at: sh, heads: [['calm', -1, 999]], arms: (t) => ({ l: 4, r: -40 + Math.sin(t * 3) * 10 }) });
    grass(s, { at: sh });
    stamp(s, '6 AUGUST', { x: 540, y: 660, at: ls, size: 130, color: RED });
    sfx(s, 'paper_slap', 0, 0.4); sfx(s, 'pop', 0.4, 0.35); sfx(s, 'whoosh_fast', '#hiro', 0.35); sfx(s, 'creak', '#ships', 0.3); sfx(s, 'heartbeat', '#last', 0.5);
    vignette(s); subs(s); pageFrame(s);
  },

  stamp(s) {
    const bk = s.time('#back'), pl = s.time('#plane'), pa = s.time('#para');
    skyLayer(s, 'assets/bg-shipyard.png', { zoom0: 1.1, zoom1: 1.2, dur: 10 });
    cam(s, [[0, 540, 1150, 1.0, 0], [0.4, 420, 1150, 1.3, 0.6], ['#back', 540, 1200, 1.05, 0.4], ['#plane', 540, 700, 1.0, 0.6], ['#para', 540, 900, 1.15, 0.6]]);
    // walking out, stopping, turning back
    const wx = s.t < bk ? 360 + Math.min(s.t, 1.2) * 60 : 432 - (s.t - bk) * 70;
    man(s, { x: Math.max(260, wx), walk: s.t < 1.2 || (s.t > bk && s.t < pl) ? 1 : 0, heads: [['calm', -1, 1.0], ['worry', 1.0, pa], ['shock', pa, 999]], arms: s.t > pa ? (t) => ({ l: 30, r: -30 }) : null });
    piece(s, 'hanko', { x: 760, y: 1150, h: 150, at: 0.9, out: pl, bob: 6 });
    caption(s, 'his name stamp!', { x: 560, y: 1030, at: 1.0, out: pl, size: 44 });
    piece(s, 'bomber', { x: 1300 - (s.t - pl) * 300, y: 330 + (s.t - pl) * 10, h: 230, at: pl, enter: 'none', rotate: -8 });
    for (let i = 0; i < 2; i++) piece(s, 'chute', { x: 560 + i * 150 + Math.sin(s.t * 1.3 + i) * 30, y: 250 + (s.t - pa) * 70 + i * 40, h: 150 - i * 20, at: pa + i * 0.3, rock: 4 });
    grass(s);
    sfx(s, 'steps', 0.1, 0.35); sfx(s, 'pop', 0.9, 0.4); sfx(s, 'steps', '#back', 0.35); sfx(s, 'wind', '#plane', 0.5); sfx(s, 'heartbeat', '#para', 0.55);
    vignette(s); subs(s); pageFrame(s);
  },

  flash(s) {
    const th = s.time('#thrown'), bu = s.time('#burns'), ea = s.time('#ears'), km = s.time('#km');
    skyLayer(s, 'assets/bg-shipyard.png', { out: 0.4, zoom0: 1.2, zoom1: 1.2 });
    skyLayer(s, 'assets/bg-ruins.png', { at: 0.4, zoom0: 1.15, zoom1: 1.3, dur: 9 });
    cam(s, [[0, 540, 1000, 1.1, 0], ['#thrown', 540, 1550, 1.2, 0.3], ['#burns', 540, 1000, 1.4, 0.5], ['#ears', 540, 1050, 1.2, 0.4], ['#km', 540, 1100, 1.0, 0.8]]);
    cloud(s, { x: 700, at: 0.6, base: 1300, h: 1000 });
    embers(s, { at: 0.4 });
    const down = s.t > th && s.t < bu;
    man(s, { x: down ? 860 : 540, rot: down ? -82 : 0, feet: down ? 1800 : FEET, heads: [['shock', -1, bu], ['burn', bu, 999]], arms: down ? () => ({ l: 15, r: 25 }) : (t) => ({ l: 10 + Math.sin(t * 9) * 4, r: -10 }) });
    rubble(s, { at: 0.4 });
    whiteout(s, 0.05, { hold: 0.4, fade: 1.6 });
    tint(s, `rgba(160,40,10,${0.14 + 0.08 * Math.sin(s.t * 5)})`, { at: bu, dur: 0.3 });
    stamp(s, 'BURNED', { x: 540, y: 660, at: bu, out: ea, size: 150, color: RED });
    stamp(s, 'EARDRUMS BURST', { x: 540, y: 660, at: ea, out: km, size: 90, color: RED });
    stamp(s, '3 KM AWAY', { x: 540, y: 660, at: km, size: 130 });
    sfx(s, 'thunder', 0.05, 0.8); sfx(s, 'woodcrack', '#thrown', 0.5); sfx(s, 'wind', 0.4, 0.5); sfx(s, 'heartbeat', '#burns', 0.55); sfx(s, 'paper_slap', '#km', 0.4);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  night(s) {
    const ci = s.time('#city'), tr = s.time('#train'), hm = s.time('#home');
    const N = mp('nagasaki'), H = mp('hiroshima');
    skyLayer(s, 'assets/bg-shelter.png', { out: ci, zoom0: 1.1, zoom1: 1.2 });
    cam(s, [[0, 540, 1300, 1.2, 0], ['#city', 540, 1150, 1.0, 0.01], ['#train', 520, 1000, 1.2, 0.01], ['#home', N.x + 60, N.y, 1.5, 0.6]]);
    man(s, { x: 640, out: ci, heads: [['burn2', -1, 999]], arms: () => ({ l: 20, r: -20 }) });
    rubble(s, { out: ci });
    // the morning walk through the gone city
    skyLayer(s, 'assets/bg-ruins.png', { at: ci, out: tr, zoom0: 1.1, zoom1: 1.2 });
    embers(s, { at: ci, out: tr });
    man(s, { x: 540, at: ci, out: tr, walk: 1, heads: [['burn2', -1, 999]] });
    loopStrip(s, P.props.rubble, { y: 2170, w: 1900, speed: 200, at: ci, out: tr });
    // the train home
    printedMap(s, { at: tr, labels: LABELS, seas: SEAS });
    glowRoute(s, [H, { x: 470, y: 900 }, N], { at: tr, dur: 1.4, color: GOLD });
    { const f = s.clamp((s.t - tr) / 1.4, 0, 1); piece(s, 'train', { x: H.x + (N.x - H.x) * f, y: H.y + (N.y - H.y) * f - 50, h: 70, at: tr, enter: 'none' }); }
    glowPin(s, N.x, N.y, hm, { label: 'Nagasaki', labelDx: 30, color: GOLD });
    sfx(s, 'wind', 0, 0.35); sfx(s, 'steps', '#city', 0.4); sfx(s, 'whistle', '#train', 0.4); sfx(s, 'pop', '#home', 0.4);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  boss(s) {
    const tl = s.time('#tells'), cr = s.time('#crazy'), mo = s.time('#moment'), li = s.time('#light');
    skyLayer(s, 'assets/bg-office.png', { zoom0: 1.05, zoom1: 1.15, dur: 12 });
    cam(s, [[0, 540, 1250, 1.0, 0], ['#tells', 420, 1150, 1.25, 0.5], ['#crazy', 760, 1100, 1.35, 0.4], ['#moment', 880, 700, 1.7, 1.0], ['#light', 700, 900, 1.15, 0.2]]);
    stamp(s, '9 AUGUST', { x: 540, y: 660, at: 0.2, out: tl, size: 130, color: RED });
    piece(s, 'desk', { x: 700, y: 1700, h: 330, at: -1, enter: 'none' });
    person(s, 'boss', 800, { h: 740, feet: 1790 });
    man(s, { x: 330, heads: [['burn2', -1, 999]], arms: (t) => (t > tl && t < cr ? { l: 50 + Math.sin(t * 7) * 15, r: -80 + Math.sin(t * 6) * 20 } : null) });
    caption(s, '"One bomb destroyed the whole city."', { x: 120, y: 760, at: tl + 0.2, out: cr, size: 42 });
    stamp(s, 'CRAZY!', { x: 540, y: 660, at: cr, out: mo, size: 160, color: RED });
    // the window flares
    s.draw({ at: mo, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
      const u = s.t - li, a = u < 0 ? 0.05 + 0.05 * Math.sin(s.t * 8) : Math.min(1, u * 3);
      const g = ctx.createRadialGradient(860, 640, 20, 860, 640, 900); g.addColorStop(0, `rgba(255,255,245,${a})`); g.addColorStop(1, `rgba(255,250,230,${a * 0.6})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h);
    });
    s.short.jolt(li);
    sfx(s, 'paper_slap', 0.2, 0.4); sfx(s, 'paper_slap', '#crazy', 0.5); sfx(s, 'heartbeat', '#moment', 0.65); sfx(s, 'thunder', '#light', 0.8);
    vignette(s); subs(s); pageFrame(s);
  },

  again(s) {
    const ag = s.time('#again'), ru = s.time('#runs'), fa = s.time('#family');
    skyLayer(s, 'assets/bg-hills.png', { zoom0: 1.1, zoom1: 1.25, dur: 8 });
    tint(s, 'rgba(90,50,30,0.45)', { out: fa, dur: 0.01 });
    cam(s, [[0, 540, 1500, 1.15, 0], ['#again', 540, 1100, 1.0, 0.5], ['#runs', 540, 1200, 1.1, 0.4], ['#family', 540, 1250, 1.2, 0.6]]);
    cloud(s, { x: 760, at: 0.1, base: 1250, h: 950, out: fa });
    embers(s, { out: fa });
    man(s, { x: s.t < ag ? 860 : 360, rot: s.t < ag ? -82 : 0, feet: s.t < ag ? 1800 : FEET, walk: s.t > ru && s.t < fa ? 1 : 0, heads: [['burn2', -1, fa], ['calm', fa + 0.3, 999]], arms: s.t < ag ? () => ({ l: 15, r: 25 }) : null });
    person(s, 'wife', 720, { at: fa, h: 700, enter: 'pop' });
    rays(s, { x: 540, y: 500, at: fa, alpha: 0.2, color: '255,240,190' });
    grass(s);
    whiteout(s, 0.0, { hold: 0.2, fade: 1.2 });
    stamp(s, 'AGAIN', { x: 540, y: 660, at: ag, out: fa, size: 170, color: RED });
    stamp(s, 'ALIVE', { x: 540, y: 660, at: fa, size: 170, color: GOLD });
    s.short.flash(fa, { color: '#FFF6D8', alpha: 0.4 });
    sfx(s, 'woodcrack', 0.1, 0.5); sfx(s, 'paper_slap', '#again', 0.5); sfx(s, 'steps', '#runs', 0.45); sfx(s, 'sparkle', '#family', 0.45);
    vignette(s, { alpha: 0.5 }); subs(s); pageFrame(s);
  },

  twist(s) {
    const of = s.time('#official'), on = s.time('#only'), nv = s.time('#never');
    skyLayer(s, 'assets/bg-hills.png', { out: nv, zoom0: 1.15, zoom1: 1.25 });
    tint(s, 'rgba(245,233,196,0.35)', { out: nv, dur: 0.01 });
    cam(s, [[0, 540, 1150, 1.0, 0], ['#official', 540, 1150, 1.1, 0.4], ['#only', 540, 1050, 1.3, 0.5], ['#never', 540, 1150, 1.05, 0.01]]);
    titleCard(s, 'THE PART', 'NOBODY KNOWS', 'DECADES LATER', { y: 640, at: 0, out: of });
    man(s, { x: 540, at: of, out: nv, enter: 'pop', heads: [['old', -1, 999]] });
    stamp(s, '2009', { x: 540, y: 660, at: of, out: on, size: 150 });
    caption(s, 'officially recognised', { x: 300, y: 790, at: of + 0.2, out: on, size: 46 });
    stamp(s, 'THE ONLY ONE', { x: 540, y: 660, at: on, out: nv, size: 120, color: RED });
    grass(s, { out: nv });
    // never again
    skyLayer(s, 'assets/bg-peace.png', { at: nv, zoom0: 1.1, zoom1: 1.2 });
    rays(s, { x: 600, y: 500, at: nv, alpha: 0.18, color: '255,230,180' });
    cranesFall(s, { at: nv });
    man(s, { x: 540, at: nv, heads: [['old', -1, 999]], arms: (t) => ({ l: 40, r: -40 }) });
    stamp(s, 'NEVER AGAIN', { x: 540, y: 660, at: nv + 0.3, size: 130, color: RED });
    grass(s, { at: nv });
    sfx(s, 'heartbeat', 0, 0.35); sfx(s, 'paper_slap', '#official', 0.4); sfx(s, 'paper_slap', '#only', 0.5); sfx(s, 'sparkle', '#never', 0.4);
    vignette(s); subs(s); pageFrame(s);
  },

  end(s) {
    const rs = s.time('#rest');
    skyLayer(s, 'assets/bg-peace.png', { zoom0: 1.15, zoom1: 1.3, dur: 7 });
    rays(s, { x: 600, y: 500, alpha: 0.2, color: '255,230,180' });
    cam(s, [[0, 540, 1300, 1.25, 0], ['#rest', 540, 1150, 1.0, 1.2]]);
    cranesFall(s, { at: 0, count: 7 });
    man(s, { x: 540, heads: [['old', -1, 999]], arms: () => ({ l: 6, r: -6 }) });
    grass(s);
    titleCard(s, 'SURVIVED TWICE', 'LIVED FOR PEACE', 'TSUTOMU YAMAGUCHI · 1916–2010', { y: 640, at: rs });
    sfx(s, 'wind', 0, 0.2); sfx(s, 'sparkle', '#rest', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },
};
