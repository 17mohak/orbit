// Phase 0 — A3: deterministic proof of the ECEF -> Three.js coordinate mapping.
// Proves (a) axis placement (north pole -> +Y) and (b) NO chirality/mirror error.
//
// Mapping under test:  three = (ecef.x, ecef.z, -ecef.y)
// This is a proper rotation (det +1). The naive (ecef.x, ecef.z, +ecef.y) is a
// mirror (det -1) and would make prograde orbits run backwards / flip east-west.

const D2R = Math.PI / 180;

// candidate mappings
const correct = (e) => ({ x: e.x, y: e.z, z: -e.y });
const mirrored = (e) => ({ x: e.x, y: e.z, z: e.y });

// geocentric unit position for a lat/lon
function unit(latDeg, lonDeg) {
  const f = latDeg * D2R, l = lonDeg * D2R;
  return { x: Math.cos(f) * Math.cos(l), y: Math.cos(f) * Math.sin(l), z: Math.sin(f) };
}
// local East/North/Up basis in ECEF (right-handed: E x N = U)
function enu(latDeg, lonDeg) {
  const f = latDeg * D2R, l = lonDeg * D2R;
  return {
    up: { x: Math.cos(f) * Math.cos(l), y: Math.cos(f) * Math.sin(l), z: Math.sin(f) },
    east: { x: -Math.sin(l), y: Math.cos(l), z: 0 },
    north: { x: -Math.sin(f) * Math.cos(l), y: -Math.sin(f) * Math.sin(l), z: Math.cos(f) },
  };
}
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const dom = (v) => {
  const ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z);
  if (ax >= ay && ax >= az) return v.x > 0 ? '+X' : '-X';
  if (ay >= ax && ay >= az) return v.y > 0 ? '+Y' : '-Y';
  return v.z > 0 ? '+Z' : '-Z';
};

console.log('=== Axis placement (correct mapping) ===');
const refs = [
  ['North pole   (90, 0)', 90, 0, '+Y'],
  ['South pole  (-90, 0)', -90, 0, '-Y'],
  ['Equator/Greenwich (0,0)', 0, 0, '+X'],
  ['Equator 90E (0, 90)', 0, 90, '-Z'],
  ['Equator 90W (0,-90)', 0, -90, '+Z'],
  ['Equator 180 (0,180)', 0, 180, '-X'],
];
let axisOk = true;
for (const [label, lat, lon, expect] of refs) {
  const got = dom(correct(unit(lat, lon)));
  const ok = got === expect;
  axisOk &&= ok;
  console.log(`  ${label.padEnd(24)} -> ${got}  expect ${expect}  ${ok ? 'OK' : 'FAIL'}`);
}

console.log('\n=== Handedness / mirror test ((E x N) . U) ===');
const testPts = [[0, 0], [45, 30], [-30, -120], [51.6, 75]];
let handOk = true;
for (const [lat, lon] of testPts) {
  const b = enu(lat, lon);
  // map basis vectors through each candidate, recompute (E x N) . U
  const cE = correct(b.east), cN = correct(b.north), cU = correct(b.up);
  const mE = mirrored(b.east), mN = mirrored(b.north), mU = mirrored(b.up);
  const cVal = dot(cross(cE, cN), cU);
  const mVal = dot(cross(mE, mN), mU);
  handOk &&= cVal > 0.99;
  console.log(
    `  (${lat},${lon})`.padEnd(16) +
    `correct=${cVal.toFixed(3)} (${cVal > 0 ? 'right-handed' : 'MIRROR'})  ` +
    `naive=${mVal.toFixed(3)} (${mVal > 0 ? 'right-handed' : 'MIRROR'})`
  );
}

console.log('\n=== A3 mapping verdict ===');
console.log('Axis placement correct: ', axisOk);
console.log('No mirror (right-handed):', handOk);
console.log('Naive mapping is a mirror (demonstrates the bug A3 catches): confirmed above');
console.log('A3 MAPPING PASS:', axisOk && handOk);
