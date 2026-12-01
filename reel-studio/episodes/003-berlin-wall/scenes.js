// The Berlin Wall: the city split overnight. History on a map, with faceless silhouettes.
import * as K from './kit.js';
import germany from './assets/map.js';

const BORDER = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8'];
const WIDE = { fx: 500, fy: 470, k: 1.0 };
const CITY = { fx: 738, fy: 345, k: 2.4 };
const GREY = { color: '#151b2c', glow: '#8fa3c9' };

function family(s, { at = -1, out, wave = false, apart = true }) {
  const g = apart ? 1 : 0;
  K.figure(s, 'person', { x: s.cx - 150 - 120 * g, y: s.safe.bottom - 40, size: 340, at, out, wave });
  K.figure(s, 'child', { x: s.cx - 60 - 120 * g, y: s.safe.bottom - 40, size: 300, at, out, wave });
  K.figure(s, 'person', { x: s.cx + 130 + 120 * g, y: s.safe.bottom - 40, size: 340, at, out, flip: true, wave });
}

export default {
  hook(s) {
    s.camera([]);
    K.backdrop(s, { ...GREY, gy: s.safe.y + s.safe.h * 0.8 });
    K.weather(s, { at: -1, kind: 'dust' });
    K.floor(s, { at: -1, style: 'street' });
    K.wall(s, { at: -1, dur: 0.01, height: 520, width: 80 });
    family(s, { at: -1 });
    s.short.hook('A wall *overnight*', { kicker: 'Berlin, 1961', y: s.safe.y + 120, at: -1 });
    s.short.sticker('Families *split*', { x: s.cx, y: s.safe.y + 300, size: 52, at: '#split', overlap: true });
  },

  map(s) {
    s.camera([]);
    K.backdrop(s, { pattern: 'dots' });
    K.weather(s, { at: -1, kind: 'dust' });
    const at = K.map(s, germany, { at: 0, view: WIDE, to: CITY, move: '#berlin', dur: 1.2 });
    s.short.kicker('After World War Two', { x: s.cx, y: s.safe.y + 60, at: '#germany', out: '#berlin' });
    K.mapLine(s, germany, BORDER, { view: WIDE, at: 'split#1', out: '#berlin', dur: 1.0, color: K.RED, width: 9, dashed: true });
    const w = at.xy(...germany.points.west), e = at.xy(...germany.points.east);
    const wW = { x: s.cx + (germany.points.west[0] - WIDE.fx) * WIDE.k, y: s.full.h * 0.5 + (germany.points.west[1] - WIDE.fy) * WIDE.k };
    const eW = { x: s.cx + (germany.points.east[0] - WIDE.fx) * WIDE.k, y: s.full.h * 0.5 + (germany.points.east[1] - WIDE.fy) * WIDE.k };
    s.text('WEST', { x: wW.x, y: wW.y, size: 64, bold: true, color: '#ffffff', at: 'two#2', out: '#berlin' });
    s.text('EAST', { x: eW.x, y: eW.y, size: 64, bold: true, color: '#ffffff', at: 'two#2', out: '#berlin' });
    const b = at('berlin');
    K.pin(s, { x: b.x, y: b.y, at: 'Berlin', label: 'Berlin', color: K.AMBER });
    s.short.kicker('Deep inside the East', { x: s.cx, y: s.safe.y + 60, at: 'East' });
    s.line([[b.x - 20, b.y - 220], [b.x + 15, b.y + 200]], { color: K.RED, width: 10, at: 'split#2' });
  },

  night(s) {
    s.camera([]);
    K.backdrop(s, { color: '#0b0f1c', glow: '#3d4f7a', gy: s.safe.y + s.safe.h * 0.8 });
    K.weather(s, { at: -1, kind: 'dust' });
    K.floor(s, { at: 0, style: 'street' });
    s.short.kicker('Sunday night', { x: s.cx, y: s.safe.y + 60, at: 'Sunday' });
    s.text('*13 August 1961*', { x: s.cx, y: s.safe.y + 180, size: 72, font: 'display', color: '#ffffff', at: '13' });
    K.figure(s, 'soldier', { x: s.cx - 260, y: s.safe.bottom - 40, size: 300, hat: 'cap', at: '1961' });
    K.figure(s, 'soldier', { x: s.cx + 260, y: s.safe.bottom - 40, size: 300, hat: 'cap', flip: true, at: 'and#1' });
    K.wall(s, { at: '#wire', dur: 1.4, height: 420, width: 110, mode: 'wire' });
    s.short.jolt('#streets');
    s.icon('construction', { x: s.cx, y: s.safe.y + 330, size: 120, color: '#ffd27a', at: '#streets' });
  },

  families(s) {
    s.camera([]);
    K.backdrop(s, { ...GREY, gy: s.safe.y + s.safe.h * 0.8 });
    K.weather(s, { at: -1, kind: 'dust' });
    K.floor(s, { at: -1, style: 'street' });
    K.wall(s, { at: -1, dur: 0.01, height: 420, width: 110, mode: 'wire' });
    family(s, { at: '#families', out: '#wave' });
    s.icon('heart-crack', { x: s.cx, y: s.safe.y + 230, size: 130, color: K.RED, at: 'off' });
    family(s, { at: '#wave', wave: true });
    s.short.sticker('Only a *wave*', { x: s.cx, y: s.safe.y + 80, size: 54, at: '#across', overlap: true });
  },

  years(s) {
    s.camera([]);
    K.backdrop(s, { ...GREY, gy: s.safe.y + s.safe.h * 0.8 });
    K.weather(s, { at: -1, kind: 'dust' });
    K.floor(s, { at: -1, style: 'street' });
    K.wall(s, { at: -1, dur: 0.01, height: 420, width: 110, mode: 'wire', out: 'concrete' });
    K.wall(s, { at: '#concrete', dur: 1.0, height: 560, width: 100 });
    family(s, { at: -1 });
    K.counter(s, { from: 1961, to: 1989, y: s.safe.y + 150, at: '#years', dur: 1.2 });
    s.short.kicker('28 years', { x: s.cx, y: s.safe.y + 290, at: 'years' });
  },

  fall(s) {
    s.camera([]);
    K.backdrop(s, { color: '#1c2440', glow: '#ffd27a', gy: s.safe.y + s.safe.h * 0.75 });
    K.weather(s, { at: -1, kind: 'dust' });
    K.floor(s, { at: -1, style: 'street' });
    K.wall(s, { at: -1, dur: 0.01, height: 560, width: 100, out: 'opened' });
    family(s, { at: -1, out: '#hug' });
    s.text('*9 November 1989*', { x: s.cx, y: s.safe.y + 70, size: 68, font: 'display', color: '#ffffff', at: '9', out: '#again' });
    s.burst({ x: s.cx, y: s.safe.bottom - 300, at: 'opened', count: 50, colors: [K.AMBER, '#ffd27a', '#ffffff'] });
    family(s, { at: '#hug', apart: false });
    s.icon('heart', { x: s.cx, y: s.safe.bottom - 470, size: 100, color: K.RED, at: '#hug', float: 6 });
    s.short.payoff({ tone: 'dark', icon: 'heart', title: 'Together again', y: s.safe.y + 170, w: 640, at: '#again' });
  },
};
