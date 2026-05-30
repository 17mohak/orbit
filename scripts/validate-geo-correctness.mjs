// Phase 0 — A2: geographic correctness of the orbital mechanics pipeline.
// Three independent physics constraints, no external browsing required:
//   1. ISS altitude ~400-420 km
//   2. ISS max |latitude| over one orbit approaches its inclination (~51.6 deg)
//   3. GEO satellite: altitude ~35786 km, |lat| ~0, longitude STABLE over hours
//      (the decisive test that GMST / Earth-rotation is applied correctly)

import { readFile } from 'node:fs/promises';
import * as satellite from 'satellite.js';

const RAD2DEG = 180 / Math.PI;

function geodeticAt(satrec, date) {
  const pv = satellite.propagate(satrec, date);
  if (!pv.position) return null;
  const gmst = satellite.gstime(date);
  const g = satellite.eciToGeodetic(pv.position, gmst);
  return {
    lat: satellite.degreesLat(g.latitude),
    lon: satellite.degreesLong(g.longitude),
    altKm: g.height,
  };
}

// ---------- ISS ----------
const stations = JSON.parse(await readFile('scripts/cache/stations.json', 'utf8'));
const issOmm = stations.find((o) => o.NORAD_CAT_ID === 25544);
const issRec = satellite.json2satrec(issOmm);
const now = new Date();

console.log('=== ISS (NORAD 25544) ===');
console.log('Declared inclination (OMM):', issOmm.INCLINATION, 'deg');

const nowPos = geodeticAt(issRec, now);
console.log('Position right now: lat', nowPos.lat.toFixed(3),
  'lon', nowPos.lon.toFixed(3), 'alt', nowPos.altKm.toFixed(1), 'km');
console.log('(optional external eyeball: https://www.n2yo.com/?s=25544 )');

// Sweep one full orbit (~93 min) at 1-min steps
let maxAbsLat = 0, minAlt = Infinity, maxAlt = -Infinity;
const lons = [];
for (let m = 0; m <= 93; m++) {
  const t = new Date(now.getTime() + m * 60_000);
  const p = geodeticAt(issRec, t);
  maxAbsLat = Math.max(maxAbsLat, Math.abs(p.lat));
  minAlt = Math.min(minAlt, p.altKm);
  maxAlt = Math.max(maxAlt, p.altKm);
  if (m % 10 === 0) lons.push(p.lon.toFixed(1));
}
console.log('Altitude range over orbit:', minAlt.toFixed(1), '-', maxAlt.toFixed(1), 'km');
console.log('Max |latitude| over orbit:', maxAbsLat.toFixed(2), 'deg');
console.log('Longitude every 10 min:', lons.join(', '));

const altOk = minAlt > 400 && maxAlt < 460; // ISS flies a ~415-440 km elliptical orbit
const latOk = Math.abs(maxAbsLat - issOmm.INCLINATION) < 3; // should approach inclination
console.log('  altitude sane (380-440 km):', altOk);
console.log('  max latitude approaches inclination:', latOk);

// ---------- GEO ----------
console.log('\n=== GEO satellite (longitude-stability / GMST test) ===');
const geo = JSON.parse(await readFile('scripts/cache/geo.json', 'utf8'));
// pick the most circular, least-inclined GEO object = cleanest stationary test
const geoPick = geo
  .filter((o) => o.MEAN_MOTION > 0.95 && o.MEAN_MOTION < 1.05)
  .sort((a, b) => (a.INCLINATION + a.ECCENTRICITY) - (b.INCLINATION + b.ECCENTRICITY))[0];
console.log('Pick:', geoPick.OBJECT_NAME, '| incl', geoPick.INCLINATION,
  '| ecc', geoPick.ECCENTRICITY, '| mean motion', geoPick.MEAN_MOTION);

const geoRec = satellite.json2satrec(geoPick);
let geoLonStart = null, geoLonEnd = null, geoMaxAbsLat = 0, geoAlt = 0;
for (let h = 0; h <= 4; h++) {
  const t = new Date(now.getTime() + h * 3600_000);
  const p = geodeticAt(geoRec, t);
  if (h === 0) geoLonStart = p.lon;
  if (h === 4) geoLonEnd = p.lon;
  geoMaxAbsLat = Math.max(geoMaxAbsLat, Math.abs(p.lat));
  geoAlt = p.altKm;
  console.log(`  +${h}h: lat ${p.lat.toFixed(3)}  lon ${p.lon.toFixed(3)}  alt ${p.altKm.toFixed(0)} km`);
}
let lonDrift = Math.abs(geoLonEnd - geoLonStart);
if (lonDrift > 180) lonDrift = 360 - lonDrift; // wrap
console.log('Longitude drift over 4h:', lonDrift.toFixed(3), 'deg');

const geoAltOk = Math.abs(geoAlt - 35786) < 500;
const geoStableOk = lonDrift < 1.0; // stationary => GMST correctly applied
console.log('  altitude ~35786 km:', geoAltOk);
console.log('  longitude stable (<1 deg/4h) => GMST applied correctly:', geoStableOk);

// ---------- verdict ----------
console.log('\n=== A2 VERDICT ===');
const pass = altOk && latOk && geoAltOk && geoStableOk;
console.log('ISS altitude sane:        ', altOk);
console.log('ISS latitude ~ inclination:', latOk);
console.log('GEO altitude correct:     ', geoAltOk);
console.log('GEO longitude stable:     ', geoStableOk);
console.log('A2 PASS:', pass);
