// Builds a per-country map for the Comic History "printed map" look, fitted to a frame (default 1080 x 1920).
// usage: node make-print-map.mjs <out.js> "<lon0,lat0,lon1,lat1>" "<id:Name:#color;...>" "<name:lon,lat;...>" [W] [H]
// Writes an ES module: export default { w, h, countries: [{ id, name, color, paths, label: [x, y] }], others: [paths], points }
// Countries not listed but inside the box are drawn as neutral land ("others").
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoMercator, geoPath, geoCentroid } from "d3-geo";
import { feature } from "topojson-client";
const require = createRequire(import.meta.url);
const [out, bbox, spec, pts = "", W = "1080", H = "1920"] = process.argv.slice(2);
const topo = JSON.parse(readFileSync(require.resolve("world-atlas/countries-50m.json"), "utf8"));
const all = feature(topo, topo.objects.countries).features;
const [a, b, c, d] = bbox.split(",").map(Number);
const box = { type: "Polygon", coordinates: [[[a, b], [a, d], [c, d], [c, b], [a, b]]] };
const proj = geoMercator().fitSize([+W, +H], box);
proj.clipExtent([[-60, -60], [+W + 60, +H + 60]]);
const path = geoPath(proj);
const want = Object.fromEntries(spec.split(";").filter(Boolean).map((s) => { const [id, name, color] = s.split(":"); return [id, { name, color }]; }));
const near = (g) => { const [lon, lat] = geoCentroid(g); return lon > a - 12 && lon < c + 12 && lat > b - 10 && lat < d + 10; };
const countries = [], others = [];
for (const f of all) {
  const geo = f.geometry; if (!geo) continue;
  const polys = geo.type === "MultiPolygon" ? geo.coordinates : [geo.coordinates];
  const wanted = !!want[String(f.id)];
  const keep = polys.map((co) => ({ type: "Polygon", coordinates: co })).filter((p) => (wanted || near(p)) && path.area(p) > 20 && path.area(p) < 1e9);
  if (!keep.length) continue;
  const ds = keep.map((p) => path(p));
  const w = want[String(f.id)];
  if (w) {
    const biggest = keep.reduce((m, p) => (path.area(p) > path.area(m) ? p : m), keep[0]);
    countries.push({ id: String(f.id), name: w.name, color: w.color, paths: ds, label: path.centroid(biggest).map((v) => Math.round(v)) });
  } else others.push(...ds);
}
const points = Object.fromEntries(pts.split(";").filter(Boolean).map((s) => { const [n, ll] = s.split(":"); const [lon, lat] = ll.split(",").map(Number); return [n, proj([lon, lat]).map((v) => Math.round(v * 10) / 10)]; }));
writeFileSync(out, "export default " + JSON.stringify({ w: +W, h: +H, countries, others, points }) + ";\n");
console.log(out, "countries:", countries.map((x) => x.name + "@" + x.label).join(", "), "| others:", others.length, "| points:", JSON.stringify(points));
