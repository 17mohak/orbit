// Phase 0 — A3 validated coordinate utilities.
// Mapping proven in scripts/validate-mapping.mjs: three = (ecef.x, ecef.z, -ecef.y)
// is a proper rotation (det +1) placing the north pole at +Y with no mirror.

import * as satellite from 'satellite.js';

export type SatRec = ReturnType<typeof satellite.json2satrec>;

export const EARTH_RADIUS_KM = 6371;
export const DEFAULT_SCALE = 1 / EARTH_RADIUS_KM; // km -> scene units (Earth radius = 1)

type Vec3 = [number, number, number];
interface Ecef {
  x: number;
  y: number;
  z: number;
}

// ECEF (km) -> Three.js position (scene units), north pole at +Y.
export function ecefToThree(e: Ecef, scale = DEFAULT_SCALE): Vec3 {
  return [e.x * scale, e.z * scale, -e.y * scale];
}

// Geodetic-ish spherical point (unit sphere scaled by r) -> Three.js, for reference grids.
export function latLonToThree(latDeg: number, lonDeg: number, r = 1): Vec3 {
  const f = (latDeg * Math.PI) / 180;
  const l = (lonDeg * Math.PI) / 180;
  const ecef = {
    x: r * Math.cos(f) * Math.cos(l),
    y: r * Math.cos(f) * Math.sin(l),
    z: r * Math.sin(f),
  };
  return ecefToThree(ecef, 1);
}

// Propagate an OMM/satrec to a date, returning the Earth-fixed ECEF position (km).
export function propagateEcef(satrec: SatRec, date: Date): Ecef | null {
  const pv = satellite.propagate(satrec, date);
  if (!pv || !pv.position || typeof pv.position === 'boolean') return null;
  const gmst = satellite.gstime(date);
  return satellite.eciToEcf(pv.position, gmst);
}
