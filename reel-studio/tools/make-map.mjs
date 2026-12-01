// Builds a map asset: country outlines + named points, projected (Mercator) into a W x H box.
// usage: node make-map.mjs <out.json> <W> <H> <iso-numeric ids comma> "<name:lon,lat;...>" [minAreaPx]
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoMercator, geoPath, geoArea } from "d3-geo";
import { feature } from "topojson-client";
const require = createRequire(import.meta.url);
const [out, W, H, ids, pts, minArea = "40"] = process.argv.slice(2);
const topo = JSON.parse(readFileSync(require.resolve("world-atlas/countries-50m.json"), "utf8"));
const all = feature(topo, topo.objects.countries).features;
const want = ids.split(",");
const feats = all.filter((f) => want.includes(String(f.id)));
const fc = { type: "FeatureCollection", features: feats };
const proj = geoMercator().fitSize([+W, +H], fc);
const path = geoPath(proj);
// split multipolygons, drop tiny islands
const polys = [];
for (const f of feats) {
  const g = f.geometry, list = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
  for (const c of list) {
    const p = { type: "Polygon", coordinates: c };
    if (path.area(p) >= +minArea) polys.push(path(p));
  }
}
const points = Object.fromEntries((pts || "").split(";").filter(Boolean).map((s) => {
  const [n, ll] = s.split(":"); const [lon, lat] = ll.split(",").map(Number); return [n, proj([lon, lat])];
}));
writeFileSync(out, JSON.stringify({ w: +W, h: +H, paths: polys, points }));
console.log(out, "polygons:", polys.length, "points:", JSON.stringify(points));
