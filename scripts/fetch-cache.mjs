// Phase 0 — A1: fetch CelesTrak data ONCE and cache to disk.
// CelesTrak throttles repeat downloads of the same group ("data has not updated"),
// so all subsequent validation reads from this local cache, never upstream.

import { writeFile, mkdir } from 'node:fs/promises';

const group = process.argv[2] || 'active';
const URL = `https://celestrak.org/NORAD/elements/gp.php?GROUP=${group}&FORMAT=json`;
const OUT = `scripts/cache/${group}.json`;

await mkdir('scripts/cache', { recursive: true });

console.log(`Fetching ${group} group (JSON/OMM)...`);
const res = await fetch(URL);
const text = await res.text();

// Detect the throttle message (it's plain text, not JSON)
if (text.startsWith('GP data has not updated') || text.startsWith('Invalid')) {
  console.error('Throttled or error response from CelesTrak:');
  console.error(text.slice(0, 200));
  console.error('\nIf a cache already exists at', OUT, 'just use it. Otherwise wait and retry.');
  process.exit(1);
}

let data;
try {
  data = JSON.parse(text);
} catch {
  console.error('Response was not JSON. First 200 chars:');
  console.error(text.slice(0, 200));
  process.exit(1);
}

await writeFile(OUT, JSON.stringify(data));
console.log('Cached', data.length, 'objects to', OUT);
