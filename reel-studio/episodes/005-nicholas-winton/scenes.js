// Nicholas Winton — Paper History (68 s).
import P from './assets/parts.js';
import MAP from './assets/printmap.js';
import { INK, CARD, RED, FULL, FEET, twos, img, panel, prop, sfx, pageFrame, caption, titleCard, stamp, counter, overlay, paperSnow, petals, cam, printedMap, mp, pin, subs } from './poster.js';

// ---------- Winton (pins read off the sheet) ----------
// heads: [[name, from, to]] ('young' | 'worried' | 'old' | 'tears'); arms(t) -> { lu, lf, ru, rf } degrees
function winton(s, { x, feet = FEET, size = 780, heads = [['young', -1, 999]], arms = () => ({}), at = -1, out, enter = 'none', hops = [] }) {
  const Wn = P.win, k = size / 849, t = twos(s.t);
  let dx = 0, dy = 0;
  for (const [t0, d, hgt, run] of hops) { const T0 = s.time(t0); if (t >= T0 + d) dx += run; else if (t > T0) { const f = (t - T0) / d; dx += run * f; dy -= Math.sin(Math.PI * f) * hgt; } }
  const a = { lu: 0, lf: 0, ru: 0, rf: 0, ...arms(t) }, o = { at, out };
  s.group({ x: x + dx, y: feet + dy, scale: k, rotate: Math.sin(s.t * 2.3 + x) * 2.4, at, out, enter }, () => {
    img(s, Wn.body, 0, -275.5, o);
    s.group({ x: -124.5, y: -487, rotate: a.lu, ...o }, () => {
      s.group({ x: -56, y: 116, rotate: a.lf, ...o }, () => img(s, Wn.lf, 24.5, 82.5, o));
      img(s, Wn.lu, -25, 65.5, o);
    });
    s.group({ x: 123.5, y: -486, rotate: a.ru, ...o }, () => {
      s.group({ x: 84, y: 113, rotate: a.rf, ...o }, () => img(s, Wn.rf, -18.5, 83, o));
      img(s, Wn.ru, 42, 65.5, o);
    });
    s.group({ x: 0, y: -559, rotate: Math.sin(s.t * 1.6 + x) * 3, ...o }, () => {
      for (const [nm, from, to] of heads) img(s, Wn[nm], 0, -117.5, { at: from, out: to, exit: 'none' });
    });
  });
}
// A child: one paper piece that breathes, bobs and can hop.
function kid(s, name, { x, feet = FEET, h = 420, at = -1, out, enter = 'pop', hop = 0, opacity, bob = 1 }) {
  const p = P.kids[name], k = h / p.h, t = twos(s.t);
  const dy = -Math.abs(Math.sin(t * 5 + x)) * 8 * hop - Math.sin(s.t * 3 + x) * 3 * bob;
  return s.image(p.src, { x, y: feet - h / 2 + dy, w: p.w * k, h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, opacity, rotate: Math.sin(s.t * 2 + x) * 2 });
}
function kprop(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity }) {
  const p = P.kids[name], k = h / p.h;
  return s.image(p.src, { x, y, w: p.w * k, h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate, opacity });
}
// A child's photo pinned onto a page: white border, slight tilt.
function photo(s, name, { x, y, h = 260, at, rotate = 0 }) {
  const p = P.kids[name], k = (h - 40) / p.h, w = p.w * k + 40;
  s.draw({ at, enter: 'drop', dur: 0.25, camera: false, overlap: true, box: { x, y, w, h } }, (ctx) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rotate * Math.PI / 180);
    ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#FBF6EA'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(43,34,25,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = 'rgba(200,190,170,0.5)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 40);
    ctx.restore();
  });
  s.image(p.src, { x, y: y - 8, w: p.w * k, h: h - 40, frame: 'none', shadow: false, radius: 0, at, enter: 'drop', sfx: false, camera: false, overlap: true, rotate });
}
const ROUTE = ['london', 'harwich', 'hook', 'cologne', 'nuremberg', 'prague'].map(mp);
function routeLine(s, { at, dur = 1.3, reverse = false, color = RED }) {
  const pts = reverse ? [...ROUTE].reverse() : ROUTE;
  s.draw({ at, camera: false, overlap: true, box: { x: 520, y: 1100, w: 900, h: 260 } }, (ctx, life) => {
    const q = s.ease.inOut(s.clamp(life.local / dur, 0, 1));
    let total = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(l); total += l; }
    let left = total * q; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.setLineDash([16, 10]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / seg[i - 1]); ctx.lineTo(pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f); left -= seg[i - 1]; }
    ctx.stroke(); ctx.restore();
  });
}
function paperPage(s, { at = 0, out } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.fillStyle = '#E9DFC6'; ctx.fillRect(0, 0, s.full.w, s.full.h);
    ctx.strokeStyle = 'rgba(43,34,25,0.08)'; ctx.lineWidth = 2;
    for (let y = 60; y < s.full.h; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s.full.w, y); ctx.stroke(); }
    for (let i = 0; i < 1400; i++) { ctx.fillStyle = `rgba(80,60,30,${0.03 + 0.05 * s.rand(i)})`; ctx.fillRect(s.rand(i + 1) * s.full.w, s.rand(i + 2) * s.full.h, 2, 2); }
  });
}
const LABELS = [['BRITAIN', 150, 820, 34], ['GERMANY', 640, 960, 36], ['CZECHO-', 900, 1270, 30], ['SLOVAKIA', 900, 1310, 30], ['FRANCE', 300, 1350, 36], ['POLAND', 960, 860, 30]];

export default {
  hook(s) {
    cam(s, [[0, 540, 1250, 1.12, 0], ['#secret', 450, 1350, 1.25, 0.3], ['#loop', 540, 960, 1.0, 0.4]]);
    panel(s, 'assets/panel-studio.png', { at: -1 });
    winton(s, { x: 450, feet: 1760, size: 600, at: -1, heads: [['old', -1, 999]], arms: (t) => ({ lu: 4, ru: -4 }) });
    titleCard(s, 'HE KEPT A SECRET', 'FOR 50 YEARS', 'A TRUE STORY · 1988', { y: 600, at: -1, out: '#loop' });
    caption(s, 'Who was sitting around him?', { x: 160, y: 640, at: '#loop', size: 44 });
    sfx(s, 'heartbeat', '#loop', 0.5); sfx(s, 'whoosh_fast', '#secret', 0.4);
    subs(s); pageFrame(s);
  },

  young(s) {
    const L = mp('london'), Pr = mp('prague');
    cam(s, [[0, 540, 960, 1.0, 0], ['#nicholas', L.x + 160, L.y, 1.4, 0.35], ['#prague', 540, 1100, 1.15, 0.6], ['Prague', Pr.x - 100, Pr.y, 1.35, 0.4]]);
    printedMap(s, { at: 0, labels: LABELS, seas: [['North Sea', 380, 640]] });
    stamp(s, 'DEC 1938', { x: 560, y: 640, at: '1938', size: 110 });
    pin(s, L.x, L.y, '#nicholas', 'London');
    winton(s, { x: L.x + 150, feet: L.y + 230, size: 300, at: '#nicholas', enter: 'drop', heads: [['young', -1, 999]] });
    routeLine(s, { at: '#prague', dur: 1.1 });
    pin(s, Pr.x, Pr.y, 'Prague', 'Prague');
    sfx(s, 'paper_slap', 0, 0.35); sfx(s, 'whoosh_fast', '#prague', 0.45);
    subs(s); pageFrame(s);
  },

  camps(s) {
    cam(s, [[0, 540, 1150, 1.1, 0], ['Nazis', 380, 1250, 1.25, 0.3], ['#parents', 540, 1200, 1.12, 0.3]]);
    panel(s, 'assets/panel-prague.png', { at: 0 });
    paperSnow(s, { at: 0, count: 50 });
    winton(s, { x: 820, size: 760, at: 0, heads: [['worried', -1, 999]] });
    kid(s, 'k2', { x: 220, h: 400, at: 'Nazis' }); kid(s, 'k5', { x: 400, h: 360, at: s.time('Nazis') + 0.2 });
    kid(s, 'k1', { x: 560, h: 380, at: '#parents' });
    caption(s, 'Prague, winter 1938', { x: 70, y: 300, at: 0, size: 42 });
    sfx(s, 'wind', 0, 0.35); sfx(s, 'pop', 'Nazis', 0.35);
    subs(s); pageFrame(s);
  },

  plan(s) {
    cam(s, [[0, 540, 960, 1.0, 0], ['#letters', 540, 900, 1.15, 0.3], ['#photos', 540, 1000, 1.1, 0.3], ['#families', 540, 1100, 1.15, 0.3]]);
    paperPage(s, { at: 0 });
    winton(s, { x: 820, size: 700, at: 0, heads: [['young', -1, 999]], arms: (t) => ({ lu: 40 + 20 * Math.sin(t * 12), lf: 30 }) });
    caption(s, 'After work, every night', { x: 70, y: 300, at: 'work', size: 42 });
    prop(s, 'paper', { x: 320, y: 820, h: 300, at: '#letters', rotate: -14, enter: 'drop' });
    prop(s, 'paper', { x: 420, y: 900, h: 280, at: s.time('#letters') + 0.2, rotate: 9, enter: 'drop' });
    [['k3', 250, 1180, -6], ['k4', 450, 1210, 5], ['k6', 650, 1180, -3]].forEach(([n, x, y, r], i) => photo(s, n, { x, y, h: 300, at: s.time('#photos') + i * 0.18, rotate: r }));
    [[260, 1420], [460, 1460], [660, 1420]].forEach(([x, y], i) => prop(s, 'heart', { x, y, h: 90, at: s.time('#families') + i * 0.2, float: 8 }));
    sfx(s, 'typewriter', '#letters', 0.4); sfx(s, 'camera_shutter', '#photos', 0.5); sfx(s, 'sparkle', '#families', 0.45);
    subs(s); pageFrame(s);
  },

  trains(s) {
    const t1 = s.time('#train1'), t2 = s.time('#more'), t3 = s.time('#again'), ct = s.time('#count');
    cam(s, [[0, 540, 1100, 1.12, 0], ['Prague', 540, 1300, 1.2, 0.3], ['#count', 540, 960, 1.0, 0.3], ['safety', 540, 1000, 1.08, 0.4]]);
    panel(s, 'assets/panel-prague.png', { at: -1 });
    [['k1', 200], ['k3', 330], ['k4', 460]].forEach(([n, x], i) => kid(s, n, { x, h: 380, at: -1, out: t1 + 1.2, hop: 1 }));
    [[t1, 1.4], [t2, 0.45], [t3, 0.45]].forEach(([t0, d], i) => {
      const p = s.clamp((s.t - t0) / d, 0, 1);
      prop(s, 'train', { x: 1500 - 2100 * s.ease.inOut(p), y: 1330, h: 220, at: t0, out: t0 + d + 0.05, enter: 'none' });
      sfx(s, i ? 'train_whistle' : 'steam_train', t0, i ? 0.4 : 0.5);
    });
    stamp(s, '1939', { x: 300, y: 600, at: '1939', out: ct, size: 120 });
    counter(s, { from: 1, to: 8, x: 540, y: 560, at: ct, dur: 0.6, size: 130 });
    caption(s, 'trains', { x: 640, y: 560, at: s.time('#count') + 0.2, size: 46 });
    stamp(s, '669 CHILDREN', { x: 540, y: 820, at: 'trains', size: 104, color: RED });
    subs(s); pageFrame(s);
  },

  ninth(s) {
    const war = s.time('#war'), nv = s.time('#never');
    cam(s, [[0, 540, 1150, 1.08, 0], ['children#1', 540, 1200, 1.15, 0.3], ['#sept', 540, 1000, 1.05, 0.3], ['#war', 540, 1250, 1.25, 0.2], ['#never', 470, 1400, 1.35, 0.8]]);
    panel(s, 'assets/panel-prague.png', { at: -1 });
    overlay(s, 'rgba(20,24,46,0.45)', { at: 0, dur: 0.6 });
    ['k6', 'k2', 'k5', 'k4', 'k1', 'k3'].forEach((n, i) => kid(s, n, { x: 150 + i * 150, h: 360 + (i % 2) * 30, at: i * 0.12, out: war + 0.6 + i * 0.1, enter: 'pop', opacity: s.t > war ? Math.max(0, 1 - (s.t - war - i * 0.1) / 0.6) : 1 }));
    stamp(s, '250', { x: 540, y: 560, at: 'children#1', out: '#sept', size: 160 });
    stamp(s, '1 SEPT 1939', { x: 540, y: 600, at: '1st', out: '#war', size: 110 });
    s.short.flash('#war', { color: '#3a0d0d', alpha: 0.55 });
    overlay(s, 'rgba(10,8,20,0.5)', { at: war, dur: 0.6 });
    kprop(s, 'suitcase', { x: 470, y: 1520, h: 150, at: nv - 0.3, enter: 'fade' });
    kprop(s, 'teddy', { x: 610, y: 1530, h: 130, at: nv - 0.1, enter: 'fade' });
    sfx(s, 'paper_slap', '1st', 0.5); sfx(s, 'paper_rip', '#war', 0.6); sfx(s, 'wind', '#never', 0.45);
    subs(s); pageFrame(s);
  },

  silence(s) {
    const yr = s.time('#years');
    cam(s, [[0, 540, 1150, 1.2, 0], ['#years', 540, 1000, 1.05, 0.3]]);
    paperPage(s, { at: 0 });
    overlay(s, 'rgba(30,26,46,0.35)', { at: 0 });
    winton(s, { x: 540, size: 780, at: 0, heads: [['worried', -1, yr + 1.4], ['old', yr + 1.4, 999]] });
    counter(s, { from: 1939, to: 1988, x: 540, y: 560, at: '#years', dur: 1.5, size: 140 });
    sfx(s, 'wind', 0, 0.3); sfx(s, 'pop', '#years', 0.3);
    subs(s); pageFrame(s);
  },

  attic(s) {
    const nm = s.time('#names');
    cam(s, [[0, 540, 960, 1.0, 0], ['attic', 540, 900, 1.15, 0.3], ['#names', 540, 1000, 1.05, 0.3]]);
    paperPage(s, { at: 0 });
    stamp(s, '1988', { x: 760, y: 680, at: '1988', size: 120 });
    // the scrapbook: an open spread with photos landing on it
    s.draw({ at: 'attic', enter: 'zoom', dur: 0.3, camera: false, overlap: true, box: { x: 540, y: 1200, w: 900, h: 640 } }, (ctx) => {
      ctx.save(); ctx.translate(540, 1200); ctx.rotate(-0.02);
      ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#5b3a24'; ctx.fillRect(-450, -320, 900, 640); ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#F2E6C9'; ctx.fillRect(-430, -300, 420, 600); ctx.fillRect(10, -300, 420, 600);
      ctx.strokeStyle = 'rgba(43,34,25,0.3)'; ctx.beginPath(); ctx.moveTo(0, -310); ctx.lineTo(0, 310); ctx.stroke(); ctx.restore();
    });
    ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'].forEach((n, i) => photo(s, n, { x: 300 + (i % 3) * 140 + (i > 2 ? 0 : 0) + (i % 3 > 0 ? 0 : 0), y: 1050 + Math.floor(i / 3) * 290, h: 250, at: nm + i * 0.12, rotate: (i % 2 ? 4 : -5) }));
    caption(s, 'His wife finds the scrapbook', { x: 160, y: 380, at: 'attic', size: 40 });
    sfx(s, 'door_creak', 0, 0.35); sfx(s, 'page_turn', 'attic', 0.5); sfx(s, 'camera_shutter', '#names', 0.4);
    subs(s); pageFrame(s);
  },

  studio(s) {
    const rise = s.time('#rise'), grown = s.time('#grown');
    cam(s, [[0, 540, 960, 1.0, 0], ['#ask', 540, 1150, 1.15, 0.3], ['#please', 470, 1250, 1.3, 0.3], ['#rise', 540, 1050, 1.0, 0.4], ['#grown', 540, 1150, 1.12, 0.4]]);
    panel(s, 'assets/panel-studio.png', { at: 0 });
    // the audience: silhouettes rise from behind the seats, each with the child they were
    const rows = [[150, 1080], [330, 1080], [520, 1080], [710, 1080], [900, 1080], [240, 1230], [620, 1230], [820, 1230]];
    const people = ['man1', 'woman', 'man2', 'woman', 'man1', 'man2', 'woman', 'man1'];
    rows.forEach(([x, y], i) => {
      const t0 = rise + i * 0.13, p = s.clamp((s.t - t0) / 0.35, 0, 1);
      prop(s, people[i], { x, y: y + 200 * (1 - s.ease.out(p)), h: 300, at: t0, enter: 'none', opacity: Math.min(1, p * 2) });
    });
    ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'].forEach((n, i) => kid(s, n, { x: rows[i][0], feet: rows[i][1] + 150, h: 220, at: grown + i * 0.1, enter: 'fade', opacity: 0.85 }));
    winton(s, { x: 540, feet: 1640, size: 640, at: 0, heads: [['old', -1, rise + 0.4], ['tears', rise + 0.4, 999]] });
    caption(s, '"Please stand up."', { x: 300, y: 640, at: '#please', out: '#rise', size: 46 });
    s.burst({ x: 540, y: 1000, at: grown, count: 40, colors: ['#F4B6C2', RED, '#FBF6EA'] });
    sfx(s, 'crowd_applause', '#rise', 0.55); sfx(s, 'sparkle', '#grown', 0.5);
    subs(s); pageFrame(s);
  },

  end(s) {
    cam(s, [[0, 540, 1100, 1.1, 0], ['#yes', 540, 960, 1.0, 0.5]]);
    panel(s, 'assets/panel-studio.png', { at: -1 });
    petals(s, { at: 0, count: 26 });
    winton(s, { x: 540, feet: 1640, size: 640, at: -1, heads: [['tears', -1, 999]], arms: (t) => ({ lu: 60 + 8 * Math.sin(t * 6), ru: -60 - 8 * Math.sin(t * 6) }) });
    ['k1', 'k6', 'k3', 'k4'].forEach((n, i) => kid(s, n, { x: [180, 330, 750, 900][i], feet: 1640, h: 360, at: i * 0.1, hop: 1.2 }));
    titleCard(s, 'ONE MAN', 'SAID YES', 'THOUSANDS ARE ALIVE TODAY', { y: 620, at: 'yes' });
    sfx(s, 'sparkle', 'yes', 0.45);
    subs(s); pageFrame(s);
  },
};
