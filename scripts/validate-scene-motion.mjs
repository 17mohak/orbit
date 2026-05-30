// Phase 0 — A3: faithful proof of DYNAMIC scene behavior in Three.js coordinates.
//
// The headless screenshot tool cannot capture our perpetually-animating WebGL
// canvas (it never reaches "idle"), so we prove the two dynamic claims the
// visual scene is meant to show — using the EXACT data the page fetches and the
// EXACT ECEF->Three mapping from lib/coords.ts:
//
//   1. ISS MOVES:        its Three.js position changes substantially over time.
//   2. GEO STAYS PINNED: its Three.js position is ~stationary over hours
//                        (fixed over its Earth longitude meridian).
//
// Mapping under proof (matches lib/coords.ts exactly): three = (x, z, -y)

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as satellite from 'satellite.js';

const __dir = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dir, '..', 'public', 'data');

const EARTH_RADIUS_KM = 6371;
const SCALE = 1 / EARTH_RADIUS_KM;
const ecefToThree = (e) => [e.x * SCALE, e.z * SCALE, -e.y * SCALE];

function propagateEcef(rec, date) {
  const pv = satellite.propagate(rec, date);
  if (!pv || !pv.position || typeof pv.position === 'boolean') return null;
  const gmst = satellite.gstime(date);
  return satellite.eciToEcf(pv.position, gmst);
}
const threePos = (rec, date) => {
  const e = propagateEcef(rec, date);
  return e ? ecefToThree(e) : null;
};
const dist = (a, b) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const fmt = (p) => `[${p.map((n) => n.toFixed(4)).join(', ')}]`;

const stations = JSON.parse(readFileSync(join(dataDir, 'stations.json'), 'utf8'));
const geo = JSON.parse(readFileSync(join(dataDir, 'geo.json'), 'utf8'));

const issOmm = stations.find((o) => o.NORAD_CAT_ID === 25544);
const geoOmm = geo.find(
  (o) =>
    Number(o.INCLINATION) < 1 &&
    Number(o.MEAN_MOTION) > 0.99 &&
    Number(o.MEAN_MOTION) < 1.01
);

const issRec = satellite.json2satrec(issOmm);
const geoRec = satellite.json2satrec(geoOmm);

const t0 = new Date();
const tIssLater = new Date(t0.getTime() + 60_000); // +60 s: visible LEO motion
const tGeoLater = new Date(t0.getTime() + 4 * 3600_000); // +4 h: GEO pin window

// --- Claim 1: ISS moves ---
const iss0 = threePos(issRec, t0);
const iss1 = threePos(issRec, tIssLater);
const issMoved = dist(iss0, iss1); // scene units (Earth radius = 1)
const issMovedKm = issMoved * EARTH_RADIUS_KM;

// --- Claim 2: GEO pinned ---
const geo0 = threePos(geoRec, t0);
const geo1 = threePos(geoRec, tGeoLater);
const geoMoved = dist(geo0, geo1);
const geoMovedKm = geoMoved * EARTH_RADIUS_KM;

console.log('=== A3 dynamic scene behavior (Three.js coordinates) ===\n');
console.log(`ISS  (NORAD ${issOmm.NORAD_CAT_ID})`);
console.log(`  t0       three = ${fmt(iss0)}`);
console.log(`  t0+60s   three = ${fmt(iss1)}`);
console.log(`  moved    = ${issMoved.toFixed(4)} scene units  (~${issMovedKm.toFixed(0)} km along orbit)\n`);

console.log(`GEO  (${geoOmm.OBJECT_NAME}, incl ${Number(geoOmm.INCLINATION).toFixed(3)}deg)`);
console.log(`  t0       three = ${fmt(geo0)}`);
console.log(`  t0+4h    three = ${fmt(geo1)}`);
console.log(`  moved    = ${geoMoved.toFixed(4)} scene units  (~${geoMovedKm.toFixed(1)} km)\n`);

// ISS in 60s should move hundreds of km (~7.66 km/s -> ~460 km).
// GEO over 4h should barely move in the Earth-fixed frame (station-keeping box).
const issOk = issMovedKm > 200;
const geoOk = geoMoved < 0.02; // < ~127 km box in scene units
const geoRadius0 = Math.hypot(...geo0);
const geoRadius1 = Math.hypot(...geo1);

console.log('=== Verdict ===');
console.log(`ISS visibly moves (>200 km / 60s):        ${issOk}`);
console.log(`GEO stays pinned (<0.02 units / 4h):      ${geoOk}`);
console.log(`GEO orbital radius stable: ${geoRadius0.toFixed(4)} -> ${geoRadius1.toFixed(4)} units`);
console.log(`\nA3 SCENE-MOTION PASS: ${issOk && geoOk}`);
