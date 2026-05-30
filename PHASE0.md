# Phase 0 — Execution & Findings

> Living document for Phase 0 (technical pipeline validation). Records validated facts
> and task status. The HANDOVER.md remains the product source of truth; this tracks
> execution reality against the plan.

## Objective
Prove the complete technical pipeline before writing product code. Each task is a
decision gate. No Phase 1 work begins until all gates pass.

---

## Validated Facts

### From A1 — CelesTrak Data Ingestion (VALIDATED)
1. **CelesTrak GP JSON returns OMM data, not `TLE_LINE1`/`TLE_LINE2`.** The
   `FORMAT=json` endpoint returns Orbit Mean-Elements Message format — numeric orbital
   elements (`MEAN_MOTION`, `ECCENTRICITY`, `INCLINATION`, `EPOCH`, `BSTAR`, etc.).
2. **`satellite.js json2satrec()` is the canonical ingestion path.** It consumes the OMM
   JSON object directly and produces a valid satrec (`error: 0`). No TLE-line
   reconstruction needed. This is cleaner than `twoline2satrec` (no 69-char string parsing).
3. **CelesTrak applies per-group throttling.** After a successful download of a group, it
   returns a "GP data has not updated since your last successful download" message (~2h
   window). Development requires a **cache-first workflow**: fetch once to disk, develop
   against the local cache. Production requires a server-side cache (already mandated by
   HANDOVER). Never let the client hit CelesTrak directly.
4. **GP JSON does not provide `OBJECT_TYPE`.** No payload/rocket-body/debris
   classification in this feed. Category coloring needs another source. **Deferred to MVP.**
5. **The `active` catalog is ~15.5K payloads, not the full orbital population.** The
   HANDOVER's "25,000+ including debris" requires Space-Track or specific debris groups.
   15.5K is sufficient for Phase 0 and the feeling prototype. **Full catalog deferred to MVP.**
6. **satellite.js v6 uses named exports** (`import * as satellite from 'satellite.js'`);
   there is no default export.

---

## Deferred to MVP (not Phase 0 blockers)
- **Object type sourcing** for category colors (SATCAT join or Space-Track).
- **Full 25K+ catalog** including debris (Space-Track account, server-side fetch).

---

## Task Status

| Task | Description | Status |
|---|---|---|
| A1 | CelesTrak API format verification | PASSED |
| A2 | satellite.js geographic correctness | PASSED |
| A3 | ECEF → Three.js coordinate mapping | pending |
| B1 | COOP/COEP headers in Next.js dev | pending |
| B2 | SharedArrayBuffer Worker smoke test | pending |
| B3 | Vercel header verification | pending |
| C1 | R3F scene baseline | pending |
| C2 | InstancedMesh performance baseline | pending |
| C3 | Fresnel corona shader — first pass | pending |
| C4 | Corona shader tuning | pending |
| C5 | Combined feeling prototype | pending |

## Corrected approach (supersedes original checklist)
- **A2/A3 ingestion:** use `json2satrec(ommObject)` — not `twoline2satrec`.
- **Dev data:** read from `scripts/cache/*.json`, never re-fetch live during iteration.

---

## Dev Cache
- `scripts/cache/stations.json` — 25 objects (includes ISS, NORAD 25544)
- `scripts/cache/geo.json` — 574 geostationary objects
- (`active` group throttled until ~18:43 UTC 2026-05-30; re-fetch when needed)
