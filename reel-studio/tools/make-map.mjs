// Builds a map asset: country outlines + named points, projected (Mercator) into a W x H box.
// usage: node make-map.mjs <out.json> <W> <H> <iso-numeric ids comma> "<name:lon,lat;...>" [minAreaPx] [bbox lon0,lat0,lon1,lat1]
// With a bbox, the map is fitted to that box and polygons whose centre lies outside it are dropped (e.g. overseas territories).
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoMercator, geoPath, geoCentroid } from "d3-geo";
import { feature } from "topojson-client";
const require = createRequire(import.meta.url);
const [out, W, H, ids, pts, minArea = "40", bbox] = process.argv.slice(2);
const topo = JSON.parse(readFileSync(require.resolve("world-atlas/countries-50m.json"), "utf8"));
const all = feature(topo, topo.objects.countries).features;
const want = ids.split(",");
const feats = all.filter((f) => want.includes(String(f.id)));
const fc = { type: "FeatureCollection", features: feats };
let bb = null;
if (bbox) { const [a, b, c, d] = bbox.split(",").map(Number); bb = { a, b, c, d }; }
const inBox = (g) => { if (!bb) return true; const [lon, lat] = geoCentroid(g); return lon >= bb.a && lon <= bb.c && lat >= bb.b && lat <= bb.d; };
const fitTo = bb ? { type: "Polygon", coordinates: [[[bb.a, bb.b], [bb.a, bb.d], [bb.c, bb.d], [bb.c, bb.b], [bb.a, bb.b]]] } : fc;
const proj = geoMercator().fitSize([+W, +H], fitTo);
const path = geoPath(proj);
// split multipolygons, drop tiny islands
const polys = [];
for (const f of feats) {
  const g = f.geometry, list = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
  for (const c of list) {
    const p = { type: "Polygon", coordinates: c };
    if (inBox(p) && path.area(p) >= +minArea) polys.push(path(p));
  }
}
const points = Object.fromEntries((pts || "").split(";").filter(Boolean).map((s) => {
  const [n, ll] = s.split(":"); const [lon, lat] = ll.split(",").map(Number); return [n, proj([lon, lat])];
}));
writeFileSync(out, JSON.stringify({ w: +W, h: +H, paths: polys, points }));
console.log(out, "polygons:", polys.length, "points:", JSON.stringify(points));
