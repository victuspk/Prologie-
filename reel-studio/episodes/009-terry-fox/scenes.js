// Terry Fox — Paper History (80 s). v3 look: parallax sky, endless road, glowing map, living crowds.
import P from './assets/parts.js';
import { INK, RED, FULL, twos, img, sfx, pageFrame, caption, titleCard, stamp, counter, rain, cam, printedMap, mp, subs } from './poster.js';
import { skyLayer, rays, loopStrip, snow, glowRoute, glowPin, slapIn, vignette } from './fx.js';

const FEET = 1772;           // where feet land on the asphalt
const GOLD = '#F2C14E', BLUE = '#2F7FD8';

// ---------- Terry rig (sheet pins; torso centre = feet - 700) ----------
// mode: 'stand' | 'run' (hop-step); heads: [[name, from, to]] smile | pain | cry | peace
function terry(s, { x, feet = FEET, k = 0.66, heads = [['smile', -1, 999]], mode = 'stand', arms = null, at = -1, out, enter = 'none', speed = 1, twoLegs = false, legOut }) {
  const T = P.tf, o = { at, out }, t = s.t * speed;
  const run = mode === 'run';
  const ph = t * 6.5;
  const legA = run ? Math.sin(ph) * 26 : 0, prosA = run ? -Math.sin(ph) * 22 : 0;
  const bob = run ? -Math.abs(Math.sin(ph)) * 34 - Math.max(0, Math.sin(ph * 2)) * 10 : Math.sin(s.t * 2) * 3;
  const swing = run ? Math.sin(ph) * 34 : Math.sin(s.t * 1.6 + x) * 3;
  const a = arms ? arms(s.t) : { l: swing, r: -swing };
  const cy = -700;
  s.group({ x, y: feet + bob * k, scale: k, at, out, enter }, () => s.group({ x: 0, y: 0, rotate: run ? 4 : Math.sin(s.t * 1.3 + x) * 1.5, at, out }, () => {
    s.group({ x: 80, y: cy + 175, rotate: legA, ...o }, () => img(s, T.leg, -12, 242, o));
    s.group({ x: -85, y: cy + 175, rotate: prosA, ...o }, () => {
      if (twoLegs) img(s, T.leg, -12, 242, { at, out: legOut ?? out, exit: 'fade' });
      img(s, T.pros, 71, 240.5, { at: twoLegs ? (legOut ?? 999) : at, out, enter: twoLegs ? 'fade' : 'none' });
    });
    s.group({ x: 138, y: cy - 180.5, rotate: a.r, ...o }, () => img(s, T.ra, 36.5, 178.5, o));
    img(s, T.body, 0, cy, o);
    s.group({ x: -137, y: cy - 181.5, rotate: a.l, ...o }, () => img(s, T.la, 30.5, 191.5, o));
    s.group({ x: 0, y: cy - 235, rotate: Math.sin(s.t * 1.7 + x) * 3 + (run ? Math.sin(ph) * 2 : 0), ...o }, () => {
      for (const [nm, from, to] of heads) img(s, T[nm], 0, -115, { at: from, out: to, exit: 'none' });
    });
  }));
}
function piece(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity, bob = 0, rock = 0 }) {
  const p = P.props[name];
  return s.image(p.src, { x, y: y - Math.abs(Math.sin(twos(s.t) * 6 + x)) * bob, w: p.w * h / p.h, h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate: rotate + Math.sin(s.t * 1.6 + x) * (1 + rock), opacity });
}
function ground(s, y0, { at = -1, out, color = ['#7A9A4A', '#4E6B2E'] } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: { x: 540, y: (y0 + 2100) / 2, w: 1600, h: 2100 - y0 } }, (ctx) => {
    const g = ctx.createLinearGradient(0, y0, 0, 2100); g.addColorStop(0, color[0]); g.addColorStop(1, color[1]);
    ctx.fillStyle = g; ctx.fillRect(-300, y0, 1680, 2100 - y0);
  });
}
// far: sky (fixed, before cam). near: forest (slow) + ground + road (fast) => parallax
function roadFront(s, { at = -1, out, speed = 420, forest = true } = {}) {
  if (forest) loopStrip(s, P.props.forest, { y: 1650, w: 1800, at, out, speed: speed * 0.35 });
  ground(s, 1790, { at, out });
  loopStrip(s, P.props.road, { y: 1800, w: 1700, at, out, speed });
}
// a red pulse (pain) around a point
function pulse(s, x, y, at, { out, color = '255,60,40', r = 90 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: { x, y, w: r * 5, h: r * 5 } }, (ctx, life) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) {
      const p = ((life.local + k * 0.45) % 0.9) / 0.9, rr = r * (0.4 + 1.6 * p);
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${color},${0.55 * (1 - p)})`); g.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
}
function along(pts, q) {
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(l); tot += l; }
  let left = tot * q; for (let i = 1; i < pts.length; i++) { if (left <= seg[i - 1]) { const f = left / seg[i - 1]; return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f }; } left -= seg[i - 1]; }
  return pts[pts.length - 1];
}
const LABELS = [['CANADA', 430, 880, 46], ['USA', 420, 1330, 38]];
const SEAS = [['Atlantic', 990, 1330], ['Pacific', 120, 1300]];
const PTS = (n) => n.map(mp);
const RUN = ['stjohns', 'halifax', 'quebec', 'montreal', 'ottawa', 'toronto', 'sault', 'thunder'];
const PLAN = ['thunder', 'winnipeg', 'calgary', 'vancouver'];
// cheering townsfolk who stream past on the roadside (they move with the road)
function townsfolk(s, at, { names = ['old', 'woman', 'boy', 'cop', 'lady', 'man', 'kid', 'girl'], speed = 420, gap = 260, x0 = 1250, h = 430, y = 1655 } = {}) {
  const t0 = typeof at === 'number' ? at : s.time(at);
  names.forEach((n, i) => {
    const x = x0 + i * gap - (s.t - t0) * speed;
    if (x > -200 && x < 1400) piece(s, n, { x, y: y - h / 2, h: n === 'kid' || n === 'girl' ? h * 0.78 : h, at: t0, enter: 'none', bob: 16, rock: 2 });
  });
}

export default {
  hook(s) {
    const sc = s.time('#secret');
    skyLayer(s, 'assets/bg-sky.png', { zoom0: 1.05, zoom1: 1.18, dur: 9 });
    rays(s, { x: 540, y: 1250, alpha: 0.1 });
    cam(s, [[0, 540, 1250, 1.05, 0], ['#run', 540, 1300, 1.18, 0.4], ['#every', 620, 1350, 1.3, 0.4], ['#secret', 560, 1450, 1.55, 0.7]]);
    roadFront(s);
    terry(s, { x: 520, mode: 'run', heads: [['smile', -1, sc], ['pain', sc, 999]] });
    pulse(s, 455, 1420, sc + 0.2, { r: 80 });
    titleCard(s, 'ONE LEG', 'ONE COUNTRY', 'A TRUE STORY · CANADA 1980', { y: 620, at: -1, out: '#every' });
    stamp(s, '42 KM A DAY', { x: 540, y: 680, at: '#every', out: sc, size: 110 });
    sfx(s, 'steps', 0, 0.35); sfx(s, 'whoosh_fast', '#run', 0.35); sfx(s, 'heartbeat', '#secret', 0.6);
    vignette(s); subs(s); pageFrame(s);
  },

  cancer(s) {
    const bl = s.time('#ball'), kn = s.time('#knee'), bn = s.time('#bone'), lg = s.time('#leg');
    const V = mp('vancouver');
    cam(s, [[0, 540, 1100, 1.0, 0], ['#map', 300, 1080, 1.5, 0.6], ['#ball', 540, 1300, 1.12, 0.01], ['#knee', 470, 1400, 1.45, 0.4], ['#bone', 540, 1250, 1.1, 0.3], ['#leg', 500, 1350, 1.25, 0.4]]);
    slapIn(s, { at: 0 }, () => printedMap(s, { at: 0, out: bl, labels: LABELS, seas: SEAS }));
    glowPin(s, V.x + 20, V.y, 0.5, { label: 'Port Coquitlam', labelDx: 30 });
    stamp(s, '1977', { x: 760, y: 700, at: 0.3, out: bl, size: 130 });
    // the gym: warm wall, a basketball bouncing
    s.draw({ at: bl, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, s.full.h); g.addColorStop(0, '#E9B872'); g.addColorStop(0.75, '#C98A4B'); g.addColorStop(0.75, '#A8693A'); g.addColorStop(1, '#7E4C26');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h);
      ctx.strokeStyle = 'rgba(80,40,10,0.25)'; ctx.lineWidth = 4; for (let x = -40; x < 1120; x += 90) { ctx.beginPath(); ctx.moveTo(x, 1440); ctx.lineTo(x - 60, 1920); ctx.stroke(); }
    });
    rays(s, { x: 540, y: 300, at: bl, alpha: 0.08, color: '255,240,200' });
    terry(s, { x: 470, feet: 1800, k: 0.7, at: bl, twoLegs: true, legOut: lg, heads: [['smile', -1, kn], ['pain', kn, lg], ['cry', lg, 999]], arms: (t) => ({ l: t < kn ? -60 + Math.sin(t * 9) * 25 : 5, r: t < kn ? -10 : -15 }) });
    const bt = s.t - bl, by = 1500 - Math.abs(Math.sin(bt * 4.5)) * 360;
    piece(s, 'ball', { x: 300 - (s.t > kn ? (s.t - kn) * 250 : 0), y: s.t < kn ? by : 1720, h: 130, at: bl, enter: 'none', rotate: bt * 200 });
    pulse(s, 410, 1480, kn, { out: lg, r: 90 });
    stamp(s, 'BONE CANCER', { x: 540, y: 680, at: bn, out: lg, size: 120, color: RED });
    s.short.flash(lg, { color: '#FFFFFF', alpha: 0.7 });
    stamp(s, 'AGE 18', { x: 540, y: 680, at: lg + 0.3, size: 120 });
    sfx(s, 'paper_slap', 0, 0.4); sfx(s, 'pop', 0.5, 0.35); sfx(s, 'heartbeat', '#knee', 0.5); sfx(s, 'paper_rip', '#leg', 0.6);
    vignette(s); subs(s); pageFrame(s);
  },

  night(s) {
    const kd = s.time('#kids'), nt = s.time('#night'), rn = s.time('#runner'), id = s.time('#idea');
    skyLayer(s, 'assets/bg-ward.png', { zoom0: 1.02, zoom1: 1.22, dur: 10, drift: 20 });
    cam(s, [[0, 540, 960, 1.0, 0], ['#kids', 700, 900, 1.35, 0.8], ['#night', 380, 1100, 1.2, 0.6], ['#runner', 540, 1000, 1.05, 0.4], ['#idea', 320, 900, 1.45, 0.7]]);
    // moonlight breathing over the beds
    s.draw({ at: 0, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(380, 300, 20, 380, 300, 700); g.addColorStop(0, `rgba(170,200,255,${0.16 + 0.05 * Math.sin(s.t * 1.5)})`); g.addColorStop(1, 'rgba(170,200,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h); ctx.restore();
    });
    s.draw({ at: nt, enter: 'fade', dur: 0.8, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = 'rgba(8,14,40,0.35)'; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    caption(s, 'the night before surgery', { x: 220, y: 760, at: nt + 0.2, out: rn, size: 44 });
    piece(s, 'paper', { x: 560, y: 1150, h: 420, at: rn, out: id + 1.2, enter: 'drop', rotate: -6 });
    caption(s, 'ran a marathon on an artificial leg', { x: 110, y: 780, at: rn + 0.6, out: id, size: 42 });
    rays(s, { x: 330, y: 760, at: id, alpha: 0.13 });
    s.burst({ x: 330, y: 760, at: id + 0.1, count: 30, colors: [GOLD, '#FBF6EA'] });
    sfx(s, 'heartbeat', 0, 0.3); sfx(s, 'paper_slap', '#runner', 0.45); sfx(s, 'sparkle', '#idea', 0.5);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  start(s) {
    const gl = s.time('#goal'), dl = s.time('#dollar');
    const S0 = mp('stjohns'), V = mp('vancouver');
    skyLayer(s, 'assets/bg-sky.png', { at: -1, out: gl, zoom0: 1.1, zoom1: 1.2 });
    cam(s, [[0, 540, 1350, 1.1, 0], ['#ocean', 560, 1450, 1.3, 1.6], ['#goal', 560, 1120, 1.0, 0.01], ['plan', 560, 1120, 1.08, 0.5], ['#dollar', 540, 1000, 1.05, 0.4]]);
    ground(s, 1500, { out: gl, color: ['#8C7A5B', '#5E5038'] });
    loopStrip(s, P.props.waves, { y: 1700, w: 1800, out: gl, speed: -60, bob: 18, bobSpeed: 1.4 });
    terry(s, { x: 640, feet: 1690, k: 0.62, out: gl, heads: [['peace', -1, 1.6], ['smile', 1.6, 999]], arms: (t) => ({ l: -120 + Math.sin(t * 5) * 10, r: -20 }) });
    loopStrip(s, P.props.waves, { y: 1900, w: 1900, out: gl, speed: 80, bob: 24, bobSpeed: 1.1, phase: 2 });
    caption(s, "St. John's · April 12, 1980", { x: 160, y: 760, at: 0.3, out: gl, size: 42 });
    // the map: the whole planned road
    slapIn(s, { at: gl }, () => printedMap(s, { at: gl, labels: LABELS, seas: SEAS }));
    glowPin(s, S0.x - 10, S0.y, gl + 0.1, { label: 'Atlantic', labelDx: -230, color: BLUE });
    glowRoute(s, PTS([...RUN, ...PLAN.slice(1)]), { at: gl + 0.3, dur: 2.0, color: RED });
    glowPin(s, V.x, V.y, gl + 2.2, { label: 'Pacific', labelDx: 20, color: BLUE });
    piece(s, 'coin', { x: 540, y: 1500, h: 230, at: dl, enter: 'pop', rotate: Math.sin(s.t * 4) * 8 });
    counter(s, { from: 0, to: 24000000, x: 540, y: 700, at: dl + 0.3, dur: 1.2, size: 110, pre: '$', comma: true });
    caption(s, 'one dollar from every Canadian', { x: 170, y: 800, at: dl + 0.6, size: 42 });
    sfx(s, 'wavecrash', 0, 0.45); sfx(s, 'splash', 1.2, 0.5); sfx(s, 'paper_slap', '#goal', 0.45); sfx(s, 'whoosh_fast', gl + 0.3, 0.4); sfx(s, 'sparkle', '#dollar', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },

  road(s) {
    const bd = s.time('#blood'), sn = s.time('#snow'), nb = s.time('#nobody'), tw = s.time('#town'), ct = s.time('#cities');
    skyLayer(s, 'assets/bg-sky.png', { out: sn, zoom0: 1.08, zoom1: 1.16 });
    skyLayer(s, 'assets/bg-dusk.png', { at: sn, out: tw, zoom0: 1.1, zoom1: 1.18 });
    skyLayer(s, 'assets/bg-sky.png', { at: tw, zoom0: 1.12, zoom1: 1.2 });
    rays(s, { x: 540, y: 1250, at: tw, alpha: 0.12 });
    cam(s, [[0, 540, 1300, 1.15, 0], ['#blood', 460, 1500, 1.55, 0.4], ['#snow', 540, 1300, 1.15, 0.3], ['#nobody', 600, 1300, 1.05, 0.5], ['#town', 700, 1300, 1.12, 0.4], ['#cities', 540, 1250, 1.0, 0.5]]);
    roadFront(s, { speed: 480 });
    townsfolk(s, tw, { names: ['old', 'woman', 'cop'], speed: 480, gap: 300 });
    townsfolk(s, ct, { names: ['boy', 'lady', 'man', 'kid', 'girl', 'woman', 'old'], speed: 480, gap: 170, x0: 1180 });
    terry(s, { x: 500, mode: 'run', speed: 1.05, heads: [['smile', -1, bd], ['pain', bd, tw], ['smile', tw, 999]] });
    // a few drops of blood from the stump
    s.draw({ at: bd, out: sn + 0.6, camera: false, overlap: true, box: { x: 440, y: 1600, w: 200, h: 400 } }, (ctx, life) => {
      ctx.fillStyle = '#B3231B'; for (let i = 0; i < 6; i++) { const p = ((life.local * 1.4 + i / 6) % 1); ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.ellipse(445 + (i % 3) * 10 - p * 120, 1460 + p * 300, 7, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    });
    snow(s, { at: sn, out: nb + 0.6, count: 110, wind: -260 });
    rain(s, { at: sn + 0.6, out: tw });
    caption(s, 'hop-step, hop-step', { x: 260, y: 760, at: 0.2, out: bd, size: 44 });
    stamp(s, 'ALMOST NOBODY', { x: 540, y: 680, at: nb, out: tw, size: 105 });
    s.burst({ x: 540, y: 1100, at: ct + 0.2, count: 50, colors: [RED, '#FBF6EA', GOLD] });
    sfx(s, 'steps', 0, 0.4); sfx(s, 'heartbeat', '#blood', 0.45); sfx(s, 'wind', '#snow', 0.45); sfx(s, 'storm', sn + 0.6, 0.35); sfx(s, 'crowd_applause', '#town', 0.5); sfx(s, 'cheer', '#cities', 0.55);
    vignette(s); subs(s); pageFrame(s);
  },

  stop(s) {
    const km = s.time('#km'), th = s.time('#thunder'), cg = s.time('#cough'), lu = s.time('#lungs');
    const R = PTS(RUN), TB = mp('thunder');
    cam(s, [[0, 760, 1150, 1.25, 0], ['#km', 640, 1140, 1.15, 0.6], ['#thunder', TB.x, TB.y - 300, 1.7, 0.5], ['#cough', 540, 1350, 1.2, 0.01], ['#lungs', 520, 1250, 1.45, 0.4]]);
    printedMap(s, { at: 0, out: cg, labels: LABELS, seas: SEAS });
    s.draw({ at: 0, out: cg, camera: false, overlap: true, box: FULL(s) }, (ctx) => {   // the rest of the road, still to run, faint
      ctx.setLineDash([10, 14]); ctx.strokeStyle = 'rgba(43,34,25,0.35)'; ctx.lineWidth = 5; ctx.beginPath();
      PTS(PLAN).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.setLineDash([]);
    });
    const rq = s.ease.inOut(s.clamp(s.t / (th - 0.2), 0, 1)), vp = along(R, rq);
    glowRoute(s, R, { at: 0, dur: th - 0.2, color: RED });
    piece(s, 'van', { x: vp.x, y: vp.y - 55, h: 110, at: 0, out: cg, enter: 'pop', rock: 1 });
    counter(s, { from: 0, to: 143, x: 540, y: 700, at: 0.2, out: km, dur: 2.5, size: 130, suf: ' days' });
    counter(s, { from: 0, to: 5373, x: 540, y: 700, at: km, out: th + 0.8, dur: 1.0, size: 130, suf: ' km', comma: true });
    glowPin(s, TB.x, TB.y, th, { label: 'Thunder Bay', labelDx: -290, color: GOLD });
    // the road again, under a darkening sky; he stops
    skyLayer(s, 'assets/bg-dusk.png', { at: cg, zoom0: 1.15, zoom1: 1.25, dur: 4 });
    const slow = s.clamp(1 - (s.t - cg) / 1.0, 0, 1);
    roadFront(s, { at: cg, speed: 420 * slow });
    terry(s, { x: 520, at: cg, mode: s.t < cg + 0.7 ? 'run' : 'stand', heads: [['pain', -1, 999]], arms: s.t < cg + 0.7 ? null : (t) => ({ l: -70 + Math.sin(t * 14) * 6 * (t < lu ? 1 : 0), r: -10 }) });
    pulse(s, 520, 1180, lu, { r: 140 });
    stamp(s, 'CANCER IN HIS LUNGS', { x: 540, y: 680, at: lu + 0.3, size: 80, color: RED });
    sfx(s, 'whoosh_fast', 0, 0.35); sfx(s, 'pop', '#thunder', 0.4); sfx(s, 'wind', '#cough', 0.4); sfx(s, 'heartbeat', '#lungs', 0.6); sfx(s, 'thunder', lu + 0.3, 0.4);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  promise(s) {
    const cr = s.time('#cry'), qt = s.time('#quote');
    skyLayer(s, 'assets/bg-dusk.png', { zoom0: 1.2, zoom1: 1.32, dur: 6 });
    cam(s, [[0, 600, 1350, 1.1, 0], ['#cry', 430, 1050, 1.55, 0.8], ['#quote', 520, 1200, 1.25, 0.6]]);
    roadFront(s, { speed: 0 });
    piece(s, 'van', { x: 790, y: 1540, h: 470, at: -1, enter: 'none', rock: 0.3 });
    terry(s, { x: 430, heads: [['pain', -1, cr], ['cry', cr, qt + 1.4], ['smile', qt + 1.4, 999]], arms: (t) => ({ l: t > cr ? -100 : -5, r: -10 }) });
    rain(s, { at: 0 });
    caption(s, '"...finish it, I will."', { x: 300, y: 1480, at: qt + 1.2, size: 44 });
    sfx(s, 'storm', 0, 0.35); sfx(s, 'heartbeat', '#cry', 0.45);
    vignette(s, { alpha: 0.6 }); subs(s); pageFrame(s);
  },

  end1(s) {
    const dd = s.time('#died'), ag = s.time('#age');
    skyLayer(s, 'assets/bg-dusk.png', { zoom0: 1.3, zoom1: 1.4, dur: 6 });
    s.draw({ at: 0, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = 'rgba(10,8,30,0.45)'; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    cam(s, [[0, 540, 1400, 1.1, 0], ['#died', 600, 1600, 1.6, 2.4], ['#age', 600, 1500, 1.35, 0.6]]);
    roadFront(s, { speed: 0 });
    piece(s, 'shoe', { x: 600, y: 1700, h: 170, at: 0.2, enter: 'fade' });
    piece(s, 'leaf', { x: 300 + (s.t * 60) % 900, y: 600 + s.t * 170, h: 110, at: 0, enter: 'none', rotate: s.t * 90 });
    caption(s, 'June 28, 1981', { x: 300, y: 760, at: dd, out: ag, size: 48 });
    stamp(s, 'AGE 22', { x: 540, y: 690, at: ag, size: 140, color: RED });
    sfx(s, 'wind', 0, 0.4); sfx(s, 'heartbeat', 0.2, 0.35);
    vignette(s, { alpha: 0.7 }); subs(s); pageFrame(s);
  },

  twist(s) {
    const gm = s.time('#goalmet'), m24 = s.time('#24m'), td = s.time('#today'), ml = s.time('#millions'), b8 = s.time('#850');
    s.draw({ at: 0, out: td, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, s.full.h); g.addColorStop(0, '#F3E3BF'); g.addColorStop(1, '#D8BF8C'); ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h);
    });
    cam(s, [[0, 540, 960, 1.0, 0], ['#goalmet', 540, 1250, 1.2, 0.5], ['#24m', 540, 1150, 1.05, 0.4], ['#today', 540, 1300, 1.1, 0.01], ['#millions', 560, 1300, 1.0, 0.6], ['#850', 540, 1200, 1.08, 0.5]]);
    titleCard(s, 'THE PART', 'NOBODY KNOWS', 'AFTER TERRY', { y: 640, at: 0, out: gm });
    piece(s, 'jar', { x: 540, y: 1350, h: 520, at: gm, out: td, enter: 'pop', rock: 1 });
    for (let i = 0; i < 10; i++) piece(s, i % 3 ? 'coin' : 'bill', { x: 200 + s.rand(i) * 680, y: Math.min(1250, 300 + (s.t - gm - i * 0.12) * 1300), h: i % 3 ? 90 : 120, at: gm + i * 0.12, out: td, enter: 'none', rotate: s.t * 160 + i * 40 });
    counter(s, { from: 0, to: 24170000, x: 540, y: 700, at: m24, out: td, dur: 1.3, size: 105, pre: '$', comma: true });
    // every year since: runners everywhere
    skyLayer(s, 'assets/bg-sky.png', { at: td, zoom0: 1.05, zoom1: 1.15, dur: 6 });
    rays(s, { x: 540, y: 1250, at: td, alpha: 0.14 });
    roadFront(s, { at: td, speed: 460 });
    const R = [['man', 160], ['kid', 300], ['lady', 820], ['girl', 960], ['old', 430], ['boy', 700]];
    R.forEach(([n, x], i) => piece(s, n, { x, y: 1700 - (n === 'kid' || n === 'girl' ? 170 : 215), h: n === 'kid' || n === 'girl' ? 340 : 430, at: (i < 4 ? td : ml) + i * 0.08, enter: 'drop', bob: 26, rock: 3 }));
    terry(s, { x: 560, k: 0.62, at: td, mode: 'run', heads: [['smile', -1, 999]] });
    stamp(s, 'EVERY YEAR', { x: 540, y: 690, at: td + 0.3, out: b8, size: 110 });
    counter(s, { from: 0, to: 850000000, x: 540, y: 700, at: b8, dur: 1.4, size: 95, pre: '$', comma: true });
    caption(s, 'for cancer research', { x: 290, y: 800, at: b8 + 0.8, size: 42 });
    s.burst({ x: 540, y: 1000, at: b8 + 1.2, count: 60, colors: [RED, '#FBF6EA', GOLD] });
    sfx(s, 'heartbeat', 0, 0.4); sfx(s, 'sparkle', '#goalmet', 0.4); sfx(s, 'pop', '#24m', 0.4); sfx(s, 'cheer', '#today', 0.45); sfx(s, 'crowd_applause', '#850', 0.5);
    vignette(s); subs(s); pageFrame(s);
  },

  end(s) {
    const nv = s.time('#never');
    skyLayer(s, 'assets/bg-sky.png', { zoom0: 1.1, zoom1: 1.2, dur: 5 });
    rays(s, { x: 540, y: 1250, alpha: 0.16 });
    cam(s, [[0, 540, 1350, 1.3, 0], ['#never', 540, 1200, 1.0, 0.8]]);
    roadFront(s, { speed: 440 });
    terry(s, { x: 540, mode: 'run', heads: [['peace', -1, nv], ['smile', nv, 999]] });
    townsfolk(s, nv, { names: ['man', 'lady', 'boy', 'kid', 'old', 'girl'], speed: 0, gap: 175, x0: 110, h: 400 });
    titleCard(s, 'HE STOPPED', 'THE WORLD DIDN\'T', 'TERRY FOX · 1958–1981', { y: 640, at: nv });
    piece(s, 'leaf', { x: 900, y: 1000 + Math.sin(s.t) * 30, h: 120, at: nv, rotate: s.t * 40 });
    s.burst({ x: 540, y: 1000, at: nv, count: 40, colors: [RED, '#FBF6EA', GOLD] });
    sfx(s, 'sparkle', '#never', 0.45); sfx(s, 'cheer', nv + 0.2, 0.4);
    vignette(s); subs(s); pageFrame(s);
  },
};
