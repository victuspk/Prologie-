// Paper History — motion FX kit (v3): parallax layers, sky life, glowing maps, waves.
// Rule of thumb: call skyLayer/aurora/stars BEFORE cam() (they ignore the camera = far away),
// and strips/characters AFTER cam() (they move with the camera = near). That difference is the parallax.
import { INK, RED, FULL } from './poster.js';

// A full-frame far background with its own slow Ken Burns (drawn before cam()).
export function skyLayer(s, src, { at = -1, out, zoom0 = 1.06, zoom1 = 1.16, drift = 40, dur = 12, enter = 'none', opacity } = {}) {
  const f = s.clamp((s.t - (typeof at === 'number' ? Math.max(0, at) : s.time(at))) / dur, 0, 1);
  const z = zoom0 + (zoom1 - zoom0) * f;
  s.image(src, { x: s.full.w / 2 + Math.sin(s.t * 0.25) * drift, y: s.full.h / 2, w: s.full.w * z, h: s.full.h * z, fit: 'cover', frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, opacity });
}

// Twinkling stars over the top of the frame.
export function stars(s, { at = -1, out, count = 70, top = 0, bottom = 900 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    for (let i = 0; i < count; i++) {
      const x = s.rand(i) * s.full.w, y = top + s.rand(i + 50) * (bottom - top), a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.t * (1.5 + s.rand(i + 9) * 3) + i));
      ctx.fillStyle = `rgba(255,252,235,${a})`; ctx.beginPath(); ctx.arc(x, y, 1.6 + s.rand(i + 3) * 2.4, 0, Math.PI * 2); ctx.fill();
    }
  });
}

// Living aurora ribbons (additive glow) over a night sky.
export function aurora(s, { at = -1, out, y = 420, colors = ['#5CFFB0', '#7FE7FF', '#C58CFF'], alpha = 0.32 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    colors.forEach((c, k) => {
      const base = y + k * 70, amp = 70 + k * 25, len = 360 + k * 60;
      for (let x = -40; x < s.full.w + 40; x += 14) {
        const yy = base + Math.sin(x * 0.006 + s.t * (0.5 + k * 0.17) + k) * amp + Math.sin(x * 0.017 - s.t * 0.9) * 18;
        const g = ctx.createLinearGradient(0, yy - len, 0, yy);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, c);
        ctx.globalAlpha = alpha * (0.6 + 0.4 * Math.sin(x * 0.02 + s.t * 2 + k));
        ctx.fillStyle = g; ctx.fillRect(x, yy - len, 15, len);
      }
    });
    ctx.restore();
  });
}

// Warm god rays fanning from a point (sunrise, hope moments).
export function rays(s, { x = 540, y = 700, at = -1, out, color = '255,214,150', alpha = 0.16, count = 9 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(s.t * 0.05);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2, w = 0.09 + 0.04 * Math.sin(s.t + i);
      ctx.fillStyle = `rgba(${color},${alpha * (0.6 + 0.4 * Math.sin(s.t * 1.3 + i * 2))})`;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1900, a - w, a + w); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  });
}

// A cut-out strip layer (mountains, ice, waves) that drifts sideways and can bob — draw after cam() for depth.
export function strip(s, part, { y, w = 1500, at = -1, out, x = 540, speed = 0, sway = 0, bob = 0, bobSpeed = 1.2, rotate = 0, enter = 'none', opacity, phase = 0 } = {}) {
  const h = part.h * w / part.w;
  return s.image(part.src, {
    x: x + speed * s.t + Math.sin(s.t * 0.3 + phase) * sway, y: y - h / 2 + Math.sin(s.t * bobSpeed + phase) * bob, w, h,
    rotate: rotate + Math.sin(s.t * bobSpeed * 0.8 + phase) * (bob ? 1.2 : 0),
    frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, opacity,
  });
}

// Drifting snow in three depths (big + fast near, small + slow far).
export function snow(s, { at = -1, out, count = 120, wind = 120, fall = 160 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    for (let i = 0; i < count; i++) {
      const d = 0.4 + (i % 3) * 0.45, W = s.full.w + 200, H = s.full.h + 100;
      const x = ((s.rand(i) * W + s.t * wind * d) % W + W) % W - 100, y = ((s.rand(i + 7) * H + s.t * fall * d) % H) - 50;
      ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.2 * d})`; ctx.beginPath(); ctx.arc(x + Math.sin(s.t * 2 + i) * 6, y, 2 + d * 3.2, 0, Math.PI * 2); ctx.fill();
    }
  });
}

// A glowing route that draws itself, with a bright travelling spark at its head.
export function glowRoute(s, pts, { at, dur = 1.4, color = RED, width = 8, glow = 26, dash = [16, 10], spark = true } = {}) {
  const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(l); total += l; }
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const box = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs) + 80, h: Math.max(...ys) - Math.min(...ys) + 80 };
  s.draw({ at, camera: false, overlap: true, box }, (ctx, life) => {
    const q = s.ease.inOut(s.clamp(life.local / dur, 0, 1));
    let left = total * q, hx = pts[0].x, hy = pts[0].y;
    const trace = () => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); let l = total * q; for (let i = 1; i < pts.length && l > 0; i++) { const f = Math.min(1, l / seg[i - 1]); hx = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f; hy = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f; ctx.lineTo(hx, hy); l -= seg[i - 1]; } };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = glow; ctx.strokeStyle = color; ctx.globalAlpha = 0.35; ctx.lineWidth = width * 2.4; trace(); ctx.stroke();
    ctx.globalAlpha = 1; ctx.shadowBlur = glow * 0.5; ctx.lineWidth = width; ctx.setLineDash(dash); trace(); ctx.stroke(); ctx.setLineDash([]);
    if (spark && q > 0 && q < 1) {
      const r = 14 + 4 * Math.sin(s.t * 20);
      ctx.shadowColor = '#FFF4C2'; ctx.shadowBlur = 40; ctx.fillStyle = '#FFF8E0'; ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    void left;
  });
}

// A pin that drops in and keeps sending out glowing rings.
export function glowPin(s, x, y, at, { color = RED, label, labelDx = 40, size = 1 } = {}) {
  s.draw({ at, camera: false, overlap: true, box: { x, y: y - 50, w: 140 * size, h: 160 * size } }, (ctx, life) => {
    const d = s.ease.outBack(s.clamp(life.local / 0.3, 0, 1)), py = y - 180 * (1 - d);
    for (let k = 0; k < 2; k++) {
      const p = ((life.local + k * 0.6) % 1.2) / 1.2;
      ctx.strokeStyle = color; ctx.globalAlpha = (1 - p) * 0.8; ctx.lineWidth = 5 * size;
      ctx.beginPath(); ctx.ellipse(x, y, 16 * size + p * 70 * size, (16 * size + p * 70 * size) * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 24;
    ctx.strokeStyle = INK; ctx.lineWidth = 6 * size; ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x, py - 70 * size); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, py - 80 * size, 22 * size, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  });
  if (label) labelTag(s, label, { x: x + labelDx, y: y - 30, at: s.time(at) + 0.15 });
}
function labelTag(s, text, { x, y, at }) {
  s.draw({ at, enter: 'pop', dur: 0.2, camera: false, overlap: true, box: { x: x + 110, y, w: 240, h: 60 } }, (ctx) => {
    ctx.font = '38px "Lilita One"'; const w = ctx.measureText(text).width + 34;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#FBF6EA'; ctx.fillRect(x, y - 30, w, 60); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y - 30, w, 60);
    ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, x + 17, y + 2);
  });
}

// Slap a map (or anything) down like a sheet of paper: wraps a draw call in a scaling, rotating group.
export function slapIn(s, { at = 0, dur = 0.45, from = 1.25, rot = -4 } = {}, fn) {
  const t0 = typeof at === 'number' ? at : s.time(at), p = s.ease.outBack(s.clamp((s.t - t0) / dur, 0, 1));
  s.group({ x: s.full.w / 2, y: s.full.h / 2, scale: from + (1 - from) * p, rotate: rot * (1 - p), at }, () => {
    s.group({ x: -s.full.w / 2, y: -s.full.h / 2, at }, fn);
  });
}

// A soft vignette that darkens the edges (draw last, before subs/pageFrame).
export function vignette(s, { at = -1, out, alpha = 0.45 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => s.short.screen(() => {
    const g = ctx.createRadialGradient(s.full.w / 2, s.full.h / 2, s.full.h * 0.28, s.full.w / 2, s.full.h / 2, s.full.h * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,8,20,${alpha})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h);
  }));
}

// An endlessly scrolling strip (road, forest, crowd) for travelling shots: two copies wrap around.
// speed = pixels/second to the left (negative = right). Draw after cam() like strip().
export function loopStrip(s, part, { y, w = 1700, at = -1, out, speed = 300, bob = 0, bobSpeed = 1.2, opacity, phase = 0 } = {}) {
  const h = part.h * w / part.w, t0 = typeof at === 'number' ? Math.max(0, at) : s.time(at);
  const off = (((s.t - t0) * speed) % w + w) % w;
  for (let k = -1; k <= 1; k++) {
    s.image(part.src, { x: 540 + k * (w - 2) - off, y: y - h / 2 + Math.sin(s.t * bobSpeed + phase) * bob, w, h, frame: 'none', shadow: false, radius: 0, at, out, enter: 'none', sfx: false, camera: false, overlap: true, opacity });
  }
}
