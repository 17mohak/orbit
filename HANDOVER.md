# Orbit — Project Handover

> This document is the single source of truth for the Orbit project. Every decision documented here is final. Do not revisit, renegotiate, or replace these decisions unless a new explicit review session occurs.

---

## Executive Summary

**Orbit** is a real-time, browser-based 3D visualization of every tracked human-made object in Earth orbit. It renders ~25,000 objects — active satellites, rocket bodies, and debris — using real TLE data and SGP4 orbital propagation.

**Purpose:** A flagship portfolio project designed to demonstrate mastery of WebGL rendering, real-time data systems, orbital mechanics, and interaction design. The goal is to create a project that makes engineers and recruiters ask: "How did a student build this?"

**Audience:** Technical recruiters, software engineers, designers, space enthusiasts, and curious generalists who encounter Orbit through social sharing. The product is optimized for desktop browsers.

**Portfolio goal:** When a recruiter or engineer sees a screenshot of Orbit, they should stop scrolling. When they visit the live site, they should spend at least 3 minutes exploring. When they read the technical README, they should understand the depth of the engineering.

---

## Core Product Thesis

Orbit is not a satellite tracker. Orbit is a visualization of humanity's orbital footprint — the artificial shell of machines, spent stages, and fragments that humanity has constructed around its own planet. Most people have no idea this shell exists. Orbit makes it visible, immediate, and emotionally resonant. The product asks a simple question through data: what have we done to the space around our planet? It does not answer with alarm or advocacy. It answers with beauty, scale, and honesty. The data is the argument.

---

## Project Goals

### Must Achieve
- Render 25,000+ tracked orbital objects at stable 60fps using real TLE data
- Create a cinematic first-load experience that is unlike any existing satellite visualization
- Establish a unique, immediately recognizable visual identity (the ECLIPSE aesthetic)
- Deliver a live, deployed application on a custom domain
- Tell the orbital-footprint story through data without any explanatory text
- Perform well enough that engineers opening DevTools are impressed, not concerned

### Nice To Have
- Negative Mode (white/inverted aesthetic)
- Strata Mode (altitude layer exploration)
- Density Mode (cocoon-influence density field)
- Orbit trail for selected object
- Starlink isolation highlight
- Statistics narrative panel
- Time scrubber (propagate at arbitrary epoch)
- Performance metrics overlay (toggled by keyboard shortcut for demos)

### Explicit Non-Goals
- Building a business, product, or service
- Mobile optimization (desktop-first; add a "best viewed on desktop" notice for mobile)
- User accounts, preferences, or persistence of any kind
- Real-time collision prediction or conjunction analysis
- Historical replay as a headline feature
- Country/operator filtering
- Launch history integration
- Any backend service beyond a static TLE cache

---

## Final Creative Direction

### Primary Identity — ECLIPSE

The default experience is built around the ECLIPSE visual concept.

**Earth:** A matte black sphere. Not glossy. Not reflective. Not photorealistic. Earth is primarily a silhouette — a dark form defined by what surrounds it, not by its own surface. Continental outlines exist as barely-perceptible embossed relief, visible only at close zoom when the corona light grazes the surface at shallow angles. At default zoom, Earth is a black circle.

**Corona:** The atmospheric edge is the visual anchor of Orbit. A thin, asymmetric band of light wraps Earth's silhouette:
- Inner edge: `#FFFDF0` (near-white with warmth)
- Mid band: `#F5A623` (amber)
- Outer edge: `#8B5E14` (deep bronze, fading to transparent)
- Width: approximately 3% of Earth's apparent radius
- Slightly brighter on the "sun side" (top-right in default view) for natural asymmetry
- One light source: the sun, positioned permanently behind Earth. Earth is always backlit.

The corona is Orbit's logo. If someone sees a black circle with a thin golden ring, they recognize Orbit.

**The Orbital Shell:** The orbital shell is the subject, not Earth. At full zoom-out, the additive blending of 25,000 point lights creates a luminous halo — denser at LEO, sparse at MEO, a distinct precise ring at GEO. As the user zooms in, the halo resolves into individual objects. This transition — from collective glow to individual data — is the core visual experience.

**Emotional register:** Reverent awe. Like standing at a spacecraft window in a darkened cabin, looking out at the orbital environment without augmentation. Not excitement. Not fear. Reverence for something vast and slightly beyond comprehension.

---

### Opening Experience — SWARM

The application does not immediately reveal Earth.

**The sequence:**

1. **Loading (0–3s):** Dark screen. A thin amber arc (270°, 1.5px stroke, `#F5A623`) rotates slowly at viewport center. Below it: `Loading 24,847 objects` — the number ticking up in batches as data parses. This is the first emotional beat: most people have no idea there are that many objects.

2. **Pause (3–3.5s):** The arc completes to 360° and dissolves. One beat of darkness. Half a second of nothing.

3. **Swarm emerges (3.5–5s):** Points of light appear and move through darkness. They orbit an invisible center. There is no Earth. 25,000 objects tracing curved paths around nothing. The camera drifts slowly closer. Users are briefly confused — "what am I looking at?"

4. **Text appears (5s):** Bottom-left, weight 600, 28px:
   > Every object in orbit
   
   One line. Then 500ms later:
   > Right now

5. **Earth materializes (7s):** The dark sphere fades in over 2 seconds. It appears first as an occlusion (lights behind it disappear), then the corona ignites. The swarm becomes contextualised. The ECLIPSE identity is established.

6. **Controls appear (10s):** The hero text dims to 60% opacity. Four icons fade in bottom-right: Search, Filter, Layers, Mode. Cursor changes to grab. No instructions. The cursor change is the instruction.

**Why this matters:** Every other satellite tracker opens with Earth surrounded by dots. Orbit opens with the dots and makes the user realize Earth is missing. The absence of Earth is a stronger statement about Earth than any rendering.

---

### Alternate Perspective — NEGATIVE MODE

Negative Mode is a fully designed alternate viewing mode — not a dark/light theme switch. It is a transformation between two emotional registers.

**Purpose:** To reframe the same data as clinical evidence rather than cinematic art. Eclipse feels like looking out a spacecraft window. Negative feels like examining an X-ray.

**What changes:**
- Background: `#08080C` → `#F2F0EB` (warm archival paper white)
- Earth: black sphere → `#D4D0C8` (unglazed porcelain gray); continental outlines become visible as `#B8B4AC` pencil-mark lines
- Corona: golden glow → dark shadow edge (the penumbra defines the sphere against the bright background)
- Objects: bright points on dark → dark marks `#2C2926` on light background; no glow, hard-edged, like ink dots on paper or cloud-chamber photographs
- Dense regions (LEO): warm luminous band → dark smudge, like graphite rubbing or soot

**Category colors in Negative Mode:**
- Active satellites: `#6B5A1E` (dark sepia-amber)
- Debris: `#7A3328` (dark terracotta)
- Rocket bodies: `#4A3D6B` (dark violet)
- Starlink: `#2D6B6E` (dark teal)
- ISS: `#1A1918` (near-black)

**What stays the same:** All layout, all positions, all interaction, all data. The spatial structure is preserved exactly. Only color values change.

**The transition:** 1.2 seconds. Background cross-fades. Earth cross-fades. Corona dissolves as shadow-edge forms. Objects invert. At 600ms — the midpoint — everything is medium gray. This ambiguous moment is intentional. It suggests two ways of seeing the same reality, with uncertainty between them. The transition is not cosmetic. It is meaningful.

**Trigger:** Mode toggle in bottom-right control cluster. Half-filled circle icon (half dark, half light).

---

### Educational Layer — STRATA MODE

Strata Mode is a secondary exploration mode, not the primary visual identity. Activated by `L` or the Layers icon.

**What activates:**
1. Three transparent altitude shells materialize (8–12% opacity):
   - LEO ceiling at 2,000 km — amber tint
   - MEO ceiling at 35,000 km — violet tint
   - GEO band at ~35,786 km ± 200 km — cyan, narrow and bright
2. Focused band (LEO by default) renders at full brightness; others dim to 25%
3. A horizontal panel slides up from the bottom edge (100% width, 120px tall) with three labeled sections: **LEO · 160–2,000 km**, **MEO · 2,000–35,000 km**, **GEO · ~35,786 km** — each showing object count and a minimal density bar

**Interaction:** Clicking a section focuses that altitude band. Camera adjusts to best show the selected band's structure:
- LEO: oblique angle showing the band's depth and density gradient
- MEO: pulled back, showing the vast empty space and scattered GPS constellation
- GEO: equatorial view showing the precise ring, then overhead view showing even spacing

**Design principle:** No charts, no graphs, no explanatory text. Orbital structure is visible through direct observation. The panel provides numbers. The 3D visualization provides understanding.

---

### Density Visualization — COCOON INFLUENCE

Density is both passive (always present) and active (toggleable enhancement).

**Passive density:** The natural result of additive blending of 25,000 point lights. Dense regions accumulate into brighter, continuous bands without any special effect. This is honest rendering, not a separate visualization layer.

**Active density (`D` key or heat icon):** A density field layer renders behind individual objects. Pre-computed from object spatial distribution. Color ramp:
- Low density: transparent
- Medium density: `#F5A623` at 10% opacity
- High density: `#F5A623` at 30% opacity
- Very high density: `#FFFDF0` at 40% opacity (approaching white-hot)

The field wraps Earth as a volumetric shell with depth — not a projected texture. The Starlink shell at ~550 km appears as a distinct bright layer within LEO.

**In Negative Mode:** Density renders as dark fog against the white background. Dense regions become darker, more opaque smudges — smoke, or accumulated soot. The emotional register shifts from "luminous cocoon" to "visible contamination."

**The thesis made visual:** With density mode active, Earth appears to have a second atmosphere. Not gas — metal. Orbit's core argument becomes literal.

---

## User Experience Vision

### First 5 Seconds
The user sees the SWARM: thousands of lights orbiting an invisible center in darkness. They are confused. They do not know what they're looking at. Then the text arrives: "Every object in orbit. Right now." Then Earth materializes at the center. Three emotions arrive in fast succession: curiosity, understanding, and the beginning of awe.

### First 30 Seconds
The user grabs the globe and rotates it. They feel the inertia — the scene has mass. They zoom in. The luminous halo resolves into individual points. They hover over one and see a name. They click it and see an info panel slide in. They have discovered that each light is a real, named object. The abstraction has become data.

### First 5 Minutes
The user finds the filter panel. They toggle debris off and watch 16,000 objects fade simultaneously. They isolate Starlink. They find the ISS. They try Negative Mode and watch the transition. They activate Strata Mode and see the GEO ring from an equatorial view for the first time. Each discovery is unguided. There is no tutorial. The interface reveals itself through interaction.

### Intended Emotional Journey
1. **Awe** — The visual is immediately striking before anything is understood
2. **Curiosity** — "What am I looking at?" drives the first interaction
3. **Realization** — Individual objects are real machines with names and histories
4. **Discomfort** — The scale of the debris field, the Starlink percentage, the density of the shell — the data implies something the product never states explicitly

---

## Visual Design System

### Earth
Matte black sphere. One directional backlight (sun behind Earth, fixed position). Corona: thin, asymmetric, amber-to-white gradient at the limb. Faint continental relief visible only at close zoom. No textures, no imagery, no color beyond the corona.

### Corona
Defines Orbit's visual identity. Narrow (3% of sphere radius). Asymmetric (brighter on sun-side). Color: `#FFFDF0` → `#F5A623` → `#8B5E14` → transparent. Sharp inner edge, soft outer fade.

### Orbital Objects
Point lights only. No geometry. No 3D models. Bright core (1–2px) with small soft falloff. Self-emitting glow independent of scene lighting.

**Category colors (Eclipse Mode):**
| Category | Color | Hex |
|---|---|---|
| Active satellites | Warm amber | `#F5A623` |
| Debris | Muted terracotta | `#C4553A` |
| Rocket bodies | Dusty violet | `#7E6BB0` |
| Starlink | Desaturated cyan | `#6EC5CC` |
| ISS / special | Pure white | `#FFFFFF` |

These colors are final. Not user-adjustable. Color consistency is identity.

### Color Palette
| Role | Value |
|---|---|
| Background | `#08080C` |
| Earth surface | `#050508` (slightly lighter than background) |
| Corona inner | `#FFFDF0` |
| Corona mid | `#F5A623` |
| Corona outer | `#8B5E14` |
| Primary text | `#E4E4E7` |
| Secondary text | `#A1A1AA` |
| Tertiary / labels | `#71717A` |
| UI panel bg | `#08080C` at 80% opacity |
| UI panel border | `#1C1C22` |
| Stars | `#FFFFFF` at 8–15% opacity |

**Why amber, not blue:** Blue is NASA, government, Google Earth, enterprise software. Amber is sunlit spacecraft foil, eclipse corona, warm precision. It signals designed intention rather than defaulted convention.

### Typography
**One typeface: Inter.** No display face. No secondary face. No monospace face.

- Data values: Inter with `font-variant-numeric: tabular-nums`, weight 500
- Hero statement: 28px, weight 600, letter-spacing -0.02em
- Panel headings: 15px, weight 500
- Panel body: 13px, weight 400
- Data labels: 11px, weight 400, `#71717A`
- Data values: 13px, weight 500, `#E4E4E7`

No weight above 600. Typography whispers. The scene speaks.

### UI Philosophy
- All UI lives at viewport edges. The center belongs to the scene.
- Panels: `#08080C` at 80% opacity, `backdrop-filter: blur(16px)`, 1px border `#1C1C22`. Frosted glass. The scene bleeds through.
- No top navigation bar. No persistent header. No logo in the corner. No product name visible in the application during normal use.
- Transition curve: `cubic-bezier(0.16, 1, 0.3, 1)` — fast-out, slow-in. Every transition.
- Panel open: 250ms. Panel close: 200ms. Mode transitions: 1.2s. Camera focus: 800ms.

### Camera Philosophy
- The camera orbits a fixed sphere centered on Earth. It never "flies through" space.
- FOV: 35–40°. Moderate perspective — closest to natural human perception of scale.
- Logarithmic zoom: each scroll tick moves a percentage of current distance, not a fixed amount.
- Damped inertia: releasing a drag decelerates over 1.5 seconds. The scene has weight.
- Logarithmic depth buffer: required to prevent z-fighting between LEO and GEO objects.
- Earth positioned at 42% from left edge (not centered). Asymmetric composition signals design intent, not a demo.

---

## Key Signature Moments

These are the moments Orbit must deliver. They are not optional polish — they are the product.

1. **The Counter:** `Loading 24,847 objects` before anything is visible. The first emotional beat is a number, not a visual.
2. **The Swarm Without Earth:** Objects orbiting an invisible center. 3 seconds of beautiful confusion.
3. **Earth Appearing:** The dark sphere materializes. The corona ignites. The swarm becomes the orbital shell.
4. **The First Hover:** A name appears over a point of light. The abstract becomes specific.
5. **Debris Toggle:** 16,000 objects fade simultaneously. The shell visibly thins. The scale of debris becomes visceral.
6. **Starlink Isolation:** One company's constellation alone fills the orbital environment.
7. **The GEO Ring:** From an equatorial view, a perfect circle of evenly spaced points floats far from Earth. Order within chaos.
8. **Mode Transition:** Eclipse to Negative. 1.2 seconds. The midpoint ambiguity — everything gray — is the moment.
9. **Density Mode Activation:** The shell transforms from discrete points to a continuous luminous membrane. Earth gains a second atmosphere.
10. **Strata GEO Focus:** The GEO ring, isolated and viewed from above. Every geostationary satellite at exactly 35,786 km, evenly spaced. The intentionality of the orbit made visible.

---

## Technical Constraints

### Frontend Stack
- **Framework:** Next.js (App Router) + TypeScript
- **3D:** React Three Fiber (`@react-three/fiber`) + Three.js
- **Utilities:** `@react-three/drei` (OrbitControls, Html, etc.)
- **Post-processing:** `@react-three/postprocessing` (bloom pass for corona, max 2 passes)
- **Orbital mechanics:** `satellite.js` (do not write custom SGP4)
- **Styling:** Tailwind CSS + CSS variables for theme values
- **Deployment:** Vercel (free tier sufficient)

### Rendering Architecture
- **Satellites:** `THREE.InstancedMesh` — one draw call for all objects. Non-negotiable.
- **Earth:** Custom sphere mesh with Fresnel-based corona shader. Matte material for surface.
- **Orbit trails:** `THREE.BufferGeometry` line for selected object only (not global).
- **Background stars:** `THREE.Points` with a static buffer, rendered once.
- **Depth:** `<Canvas gl={{ logarithmicDepthBuffer: true }}>` — required.
- **Blending:** Additive for orbital objects (density accumulation is a rendering consequence, not a separate effect).

### Orbital Mechanics
- **Library:** `satellite.js` — Vallado C++ port, standard SGP4/SDP4 implementation
- **Coordinate output:** TEME (True Equator Mean Equinox) from propagation
- **Required transform:** TEME → ECEF using `satellite.js gstime()` and `eciToEcf()` for correct geographic positioning
- **Update rate:** 1Hz (propagate once per second in Web Worker, not every frame)
- **Rendering rate:** 60fps via linear interpolation using velocity vectors between propagation ticks
- **Earth rotation:** Match real GMST rotation so satellites appear over correct geography

### Web Worker Architecture
- Single dedicated Worker handles all propagation
- Worker receives: all satrec objects (parsed TLEs) + current timestamp
- Worker writes: position and velocity Float32Arrays per object
- Transfer method: `SharedArrayBuffer` (preferred, zero-copy) or `Transferable` postMessage fallback
- **Required headers for SharedArrayBuffer:**
  ```
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  ```
  Configure in `next.config.js` and `vercel.json`.
- Main thread reads position buffer each frame and writes to `InstancedMesh.instanceMatrix`
- Interpolates positions between 1Hz ticks using velocity × deltaTime

### Data Sources
- **Primary:** CelesTrak JSON API (`https://celestrak.org/NORAD/elements/GP.php?GROUP=active&FORMAT=json` and full catalog equivalent)
- **Full catalog:** Space-Track.org (requires free account; use server-side fetch only)
- **Metadata enrichment:** UCS Satellite Database (spreadsheet, updated quarterly, ~7,000 active satellites with operator/purpose data)
- **Update strategy:** Static JSON cache served from `/public/` or Next.js API route, refreshed every 6–12 hours via Vercel cron. Client fetches the cache, not the upstream API.
- **TLE staleness:** TLEs older than 7 days are noticeably inaccurate. Cache refresh cadence is non-optional for accuracy.

### Performance Goals
| Scale | Target FPS | Primary bottleneck |
|---|---|---|
| 1,000 objects | 60 fps | None |
| 10,000 objects | 60 fps | Worker propagation |
| 25,000 objects | 45–60 fps | Worker propagation + interpolation |

- Propagation must be off main thread. Main thread renders only.
- At 25,000 objects: chunk propagation across 4 frames (6,250 objects per tick) to spread CPU cost.
- Memory budget: ~50 MB for 25,000 satrec objects. Acceptable on desktop.

### Browser Targets
- Chrome 120+, Firefox 120+, Safari 17+, Edge 120+
- Desktop only. No mobile optimization in MVP.
- WebGL 2.0 required.
- SharedArrayBuffer requires HTTPS and COOP/COEP headers.

---

## MVP Definition

The MVP is the smallest version that still feels magical. Magic requires the opening experience, the visual identity, and real data. Everything else is optional.

### MVP Must Include
1. Full-viewport 3D canvas, edge-to-edge, no application chrome
2. SWARM opening sequence (Earth hidden, objects first)
3. ECLIPSE visual identity (matte black Earth, amber corona, categorized object colors)
4. Real TLE data from CelesTrak, propagated via satellite.js in a Web Worker
5. 25,000+ objects at stable frame rate using InstancedMesh
6. First-load cinematic sequence (counter, swarm, text reveal, Earth appearance)
7. Click-to-select with info panel (name, altitude, velocity, inclination, period, NORAD ID, operator)
8. Category coloring (amber/terracotta/violet/cyan/white per type)
9. Object count display (live, bottom-left)
10. Deployed to Vercel on a custom domain with OG meta tags and a screenshot preview image

### MVP Must Not Include
- Negative Mode
- Strata Mode
- Density Mode (the passive density from additive blending is sufficient)
- Search
- Filters
- Orbit trails
- Statistics panel
- Starlink highlight
- Any keyboard shortcuts
- Any backend services
- Mobile optimization

**The MVP test:** Does the deployed application produce a screenshot that makes someone stop scrolling? If yes, ship it. If no, fix the rendering before adding any feature.

---

## Future Features

### Phase 2 (Post-MVP Polish)
- Search by name or NORAD ID (`/` or `Cmd+K`)
- Category filter toggles with fade transitions
- Orbit trail for selected object (amber line, ±45 minutes)
- Starlink isolation mode
- ISS persistent label (always visible)
- Keyboard shortcut: `F` for filters
- Performance overlay toggle (for demos and interviews)

### Phase 3 (Modes)
- Negative Mode (complete specification above)
- Strata Mode (complete specification above)
- Density Mode (complete specification above)
- Statistics narrative panel (typographic statements, not charts)

### Phase 4 (Advanced)
- Sun illumination mode (which objects are in Earth's shadow — requires computing shadow geometry)
- Starlink shell visualization (orbital planes as transparent rings)
- Time scrubber (propagate at arbitrary epoch)
- Kessler visualization (theoretical debris cascade animation — clearly labeled as theoretical)

---

## Rejected Ideas

These were explicitly considered and rejected. Do not revisit them without a new review session.

| Rejected Idea | Reason |
|---|---|
| Photorealistic Earth (blue marble, satellite imagery, cloud layers) | Makes Orbit look like Google Earth. Earth is not the subject. Competes with the orbital shell for visual dominance. |
| 3D satellite models (accurate geometries, solar panels, antennas) | Makes Orbit a satellite tracker. Objects are light, not shapes. Models at this scale are imperceptible and add rendering cost with no visual benefit. |
| Dashboard UI (charts, graphs, tables, toolbars, sidebars) | Enterprise aesthetic. Wrong emotional register. Orbit is a visualization, not a monitoring tool. |
| NASA/government aesthetic (blue, white, institutional design language) | Generic. Unrecognizable. Every competing product uses this palette. Orbit must be distinct. |
| Top navigation bar or persistent header | Frames the 3D scene as a "widget" rather than the product. Reduces the scene to a component inside an application shell. |
| Product wordmark visible in the application UI | Redundant. The experience is the brand. |
| Collision prediction or conjunction analysis | Requires covariance data unavailable in public TLEs. Naive distance calculation produces false positives. Not visually interesting even if implemented. |
| Country/operator borders or geographic annotation on Earth | Collapses Earth from "physical body" to "political map." Approaches Google Earth territory. |
| Multiple light sources or ambient Earth illumination | Reduces the dramatic contrast of single-source backlighting. The ECLIPSE aesthetic depends on one light, one corona. |
| Colorful nebula skybox or Milky Way background | Planetarium aesthetic. Stars are ambient texture in Orbit, not content. |
| Mobile optimization as a priority | Objects are too small to interact with on mobile. Performance is unacceptable on low-end mobile GPUs. Not the portfolio audience. |
| User accounts, preferences, or persistence | It is a portfolio piece, not a product. |
| Wide-angle FOV (60°+) camera | Fisheye distortion reads as "WebGL demo," not designed product. |
| Gravity Well concept (spacetime curvature visualization) | Too niche. Requires physics knowledge to appreciate. Collapses to a globe app from certain angles. |
| Topography concept (flat Mercator projection + altitude Z-axis) | Disorienting to navigate. Loses the visceral impact of the sphere. Reads as a chart. |
| "How it works" section in the product UI | Belongs in README or portfolio site, not the product. Signals insecurity. |

---

## Development Priorities

### Phase 0 — Research & Validation (3–5 days)
**Goals:** Validate the full technical pipeline before committing to the visual build.

**Deliverables:**
- Fetch active.txt and a full catalog sample from CelesTrak JSON API; confirm format
- Parse 10 TLEs with satellite.js; propagate positions; print lat/lon to console
- Verify TEME → ECEF transform produces correct geographic positions
- Prototype a Three.js scene with a dark sphere, Fresnel corona shader, and 1,000 instanced points
- Confirm SharedArrayBuffer works in local Next.js dev with COOP/COEP headers
- Confirm Vercel deployment supports the required headers

**Success criteria:** You can propagate a satellite and see it appear over the correct country. The corona shader looks correct on a dark sphere. SharedArrayBuffer works in dev.

**Risks:** Coordinate transform confusion (TEME vs ECI vs ECEF). COOP/COEP header configuration on Vercel. Solve both before moving forward.

---

### Phase 1 — Proof of Concept (7–14 days)
**Goals:** A working scene that looks like Orbit. Not yet at full scale. Not yet interactive.

**Deliverables:**
- Next.js project with R3F, deployed to Vercel
- ECLIPSE visual: matte black Earth, corona shader, dark space background, stars
- 1,000–5,000 active satellites loaded, propagated, rendered as instanced amber points
- Camera: orbit controls with damping and logarithmic depth buffer
- Auto-rotation on load
- FPS counter (dev only)
- GMST rotation applied to Earth so satellites appear over correct geography
- Off-center Earth composition (42% from left edge)

**Success criteria:** A screenshot of the scene that looks like Orbit — dark sphere, corona, luminous amber dots. If this screenshot could be mistaken for Google Earth at a glance, Phase 1 has failed. Fix the rendering before Phase 2.

**Risks:** Corona shader quality. The corona is the visual identity — a bad corona shader undermines the entire product. Spend time here. Reference: Fresnel-based rim lighting with additive blending over the sphere surface.

---

### Phase 2 — MVP (14–21 days)
**Goals:** Full scale, full opening experience, deployed and shareable.

**Deliverables:**
- Full catalog (25,000+ objects) loaded and rendered
- Web Worker propagation pipeline (1Hz update, main-thread interpolation)
- SWARM opening sequence (complete, polished, as specified)
- Category coloring (amber/terracotta/violet/cyan/white)
- Click-to-select with info panel (slide-in, frosted glass, full metadata)
- Object count display (live, bottom-left)
- Hero text ("Every object in orbit. / Right now.")
- Custom domain deployment with HTTPS
- OG meta tags with static screenshot preview image
- README with architecture diagram and technical highlights section

**Success criteria:** The deployed live URL is something you would send to a hiring manager. The opening sequence is flawless. Performance is stable at 25K objects. The screenshot (dark sphere, corona, luminous shell) stops scrolling.

**Risks:** SharedArrayBuffer headers on Vercel require explicit `vercel.json` configuration. Performance regression when adding React state for the info panel — use `React.memo` aggressively on all non-3D components.

---

### Phase 3 — Polish & Modes (7–14 days)
**Goals:** Add the secondary modes and visual polish. Optimize for screenshots and demos.

**Deliverables:**
- Negative Mode (complete specification)
- Search (`/` or `Cmd+K`)
- Category filters (filter panel with fade transitions)
- Orbit trail for selected object
- Starlink isolation highlight
- Statistics narrative panel
- ISS persistent label
- Performance overlay toggle (keyboard shortcut)
- Mode transition polished to specification (1.2s, midpoint ambiguity)

**Success criteria:** Orbit is portfolio-ready. Every mode works. Every transition is polished. An interviewer visiting the live site can trigger all the signature moments within 5 minutes without instruction.

---

### Phase 4 — Advanced Features (ongoing, optional)
Pick at most one. Each is a self-contained interview story.

- **Sun illumination mode** (strongest technical story: Earth shadow geometry, per-object umbra/penumbra calculation)
- **Strata Mode** (strongest educational story: orbital structure made visible)
- **Density Mode** (strongest visual story: the second atmosphere)

---

## Architectural Guidance

### What Must Be Optimized First
Rendering throughput — specifically, the draw call count. Without InstancedMesh, you cannot reach even 2,000 objects at 60fps. This is not an optimization for later. It is the foundational architectural decision. Build with InstancedMesh from the first day.

### Likely Bottlenecks (in order of encounter)
1. **Draw calls** (solved by InstancedMesh — one draw call for all objects)
2. **Main-thread propagation** (solved by Web Worker — move SGP4 off the render thread)
3. **Worker propagation time at full scale** (solved by chunked updates — update 1/4 of objects per tick, cycling through all every 4 seconds; imperceptible at visualization scale)
4. **React re-renders competing with render loop** (solved by React.memo on all panel components, and by keeping scene state out of React state — use refs and direct Three.js mutations for per-frame updates)
5. **Corona shader cost** (solved by keeping it simple — Fresnel + additive blend, no volumetric passes)

### Rendering Philosophy
- The scene is a real-time data visualization, not a game. The priority order is: correctness → stability → visual quality → feature count.
- Never sacrifice frame rate for a visual effect. If an effect costs more than 5ms per frame, it is too expensive.
- Every visual element that can be pre-computed should be pre-computed. The Worker handles propagation. The main thread renders results.
- Additive blending for all orbital objects. This is what creates the density effect at full zoom-out without any separate pass.

### Worker Philosophy
- One Worker. Not multiple. The coordination overhead of multiple workers exceeds the throughput benefit at this scale.
- Worker owns: TLE parsing (once, on init), SGP4 propagation (chunked, on tick), velocity computation (for interpolation on main thread).
- Main thread owns: InstancedMesh matrix writes, camera, UI, React state, all user interaction.
- Data contract: the Worker writes to a Float32Array buffer (x, y, z, vx, vy, vz per object, times object count). The main thread reads it. No object-by-object messaging.

---

## Final North Star

**Orbit is a portrait of humanity's orbital footprint.**

It is not:
- A satellite tracker
- A scientific instrument
- An educational tool
- A space-industry dashboard
- A Google Earth alternative
- A Three.js demo

It is a visual experience that makes the invisible visible. There are 25,000 objects circling your planet right now. Most people have never seen them. Orbit shows them — not as data in a table or dots on a map, but as a luminous shell surrounding a dark world, rendered in real time, grounded in real physics.

**What must never be compromised:**

1. **The opening sequence.** The SWARM reveal, the text, the Earth emergence — this is the experience. It cannot be shortened, simplified, or replaced with an immediate globe view. If someone arrives and immediately sees a labeled satellite tracker, Orbit has failed.

2. **The visual identity.** Dark Earth. Golden corona. Amber orbital shell. This palette and these design decisions are the brand. Adding a photorealistic Earth texture, using blue as the accent color, or centering the globe are not stylistic preferences — they are the difference between Orbit and every other satellite visualization.

3. **Performance.** A jank demo of an ambitious idea is worse than a polished demo of a simple idea. 45fps minimum. 60fps target. If a feature cannot be added without dropping below 45fps, the feature does not ship.

4. **The orbital shell as subject.** Every design decision — the dark Earth, the off-center composition, the SWARM reveal, the statistics written as narrative — exists to make the user pay attention to the shell, not to Earth. Earth is the reference. The shell is the story.

**The single question that resolves every decision:**

*Does this make the orbital shell feel more real?*

If yes: build it. If no: cut it.

---

## Experience Guardrails

> These are non-negotiable product principles. They are not design suggestions. They are the criteria by which every future implementation decision must be evaluated. When in doubt, return to this section before writing a line of code or making a design choice.

---

### 1. Orbit Is An Experience First

Orbit is not a dashboard. It is not a satellite tracker. It is not a data visualization tool. It is an experience powered by orbital mechanics.

Technical correctness is required but not sufficient. The emotional experience is equally important as the engineering. The goal is not merely to inform users — it is to make them feel something. A technically flawless implementation that leaves the user feeling nothing has failed.

Before building any feature, ask: **how will the user feel when they encounter this?** If the answer is "neutral" or "fine," the feature is not ready to build. If the answer is "surprised," "awed," or "unsettled," it is.

---

### 2. Motion Is A Product Feature

Animations are not polish. Animations are not decoration. Animations are part of the product specification, held to the same standard as data accuracy and rendering performance.

Every transition in Orbit must do at least one of these things:
- Guide attention toward what matters next
- Communicate spatial or structural relationships
- Reveal information that a static state cannot
- Create or sustain an emotional tone
- Establish the scale of what the user is looking at

If a transition does none of these things, it does not belong in the product. Generic UI animation — elements sliding in because "that's what panels do" — is not acceptable. The filter fade (16,000 objects dimming simultaneously) is a product feature. The mode transition midpoint (everything gray for one frame) is a product feature. The camera deceleration on release is a product feature.

**Motion communicates. If it isn't communicating, remove it.**

---

### 3. Transform, Never Replace

States in Orbit do not switch. They transform.

Earth does not appear — it emerges from the swarm. The orbital shell does not load — it resolves from an aggregate glow into individual objects. Eclipse does not become Negative — it transitions through ambiguity. Strata does not replace the unified shell — it separates layers from within it.

This principle applies at every scale: camera transitions, panel appearances, filter changes, mode switches, object selection. Wherever two states exist, there must be a designed transformation between them. The user should never experience a cut. They should always witness change.

Abrupt state transitions break immersion. In a product built to create sustained presence, immersion is the asset. Protect it.

---

### 4. Curiosity Before Explanation

Orbit should not immediately explain everything. Information arrives after curiosity has been established.

The SWARM phase demonstrates this at the product level: the user sees the objects before they understand what the objects are. The text arrives after the visual. Earth arrives after the text. Information is layered, and each layer is earned by the previous one.

This principle applies to every feature. When the user hovers an object, a name appears — not a data panel. The data panel arrives only after deliberate selection. When the user opens the filter panel, the counts reveal themselves — not as an upfront data dump, but as labels on interactive elements. When the user activates Strata Mode, the structure of orbital space becomes visible before any annotation explains it.

**The user should progressively understand:**
1. There is a structure surrounding Earth
2. The structure is made of individual objects
3. The objects have identities, histories, and owners
4. The identities tell a larger story about humanity's relationship with the space around its planet

This sequence must not be collapsed. Each layer of understanding creates the appetite for the next.

---

### 5. Every Feature Must Create A Memorable Moment

Every major feature must have a clearly definable moment — a specific instant that is screenshot-worthy, shareable as a GIF, or describable in one sentence to someone who hasn't seen it.

Before implementing any feature, answer these questions:
- What is the screenshot from this feature?
- What is the 5-second screen recording?
- How would a user describe this to a friend who hasn't seen Orbit?

**Examples of features with clear memorable moments:**
- Debris toggle: "16,000 objects faded at once and I could finally see the real satellites"
- Starlink isolation: "One company's satellites filled the entire orbital shell"
- Negative mode switch: "The whole scene inverted — from a black sky to a white one — and for a second it went gray"
- Density mode: "Earth suddenly looked like it had a second atmosphere"

**Features without a clear memorable moment should not be built.** If the answer to "what's the moment?" is "well, you can now see more data," the feature is a tool. Orbit does not add tools. It adds experiences.

---

### 6. Avoid Familiar Patterns

Whenever a design decision produces something that resembles Google Earth, Cesium, a NASA dashboard, an enterprise monitoring tool, or a generic Three.js globe demo — stop and challenge the decision.

Familiarity is the enemy of memorability. If a user can place Orbit in an existing mental category within the first 5 seconds, the opening experience has failed.

**Specific patterns to actively avoid:**
- Blue as the primary or accent color (reads as "space app" default)
- White points on a dark globe (reads as "every other satellite tracker")
- Persistent labeled UI surrounding a globe viewport (reads as "enterprise dashboard")
- Data tables or structured grids in any panel (reads as "monitoring tool")
- Any visual that could appear in a NASA press conference background (reads as "institutional")
- Camera behavior that feels like a map application (reads as "geographic tool")

When a familiar pattern appears in a design, the response is not to improve the execution of that pattern. The response is to find the direction that is genuinely Orbit's own.

---

### 7. The Shell Is Always The Hero

The orbital shell is the protagonist of every screen, every mode, every state.

Earth is context. Earth provides scale, orientation, and geographic grounding. But Earth is never the subject. No design decision should increase Earth's visual dominance relative to the orbital shell.

**The shell must be visually dominant at every zoom level:**
- At full zoom-out: the shell is the luminous halo surrounding a dark circle
- At medium zoom: the shell's structure (LEO density, GEO ring, altitude bands) is the primary information
- At close zoom: individual objects in the shell become the subject — specific machines with specific identities

If a design decision draws the eye to Earth — a brighter surface, a more detailed texture, a more prominent corona — question it. The corona's purpose is to define Earth's silhouette so the shell has context. It is not decoration for Earth. It is framing for the shell.

---

### 8. Premium Software Standard

Orbit's interaction quality must be benchmarked against the best software experiences, not against other satellite visualizations.

**Reference products:**
- Apple product pages — restraint, timing, the meaning of silence between elements
- Linear — typographic precision, dark aesthetic, transition quality
- Raycast — the feeling that every interaction was designed, not defaulted
- Arc Browser — willingness to reimagine conventions the rest of the industry accepts
- Stripe — the impression that no detail was neglected
- Vercel — dark, fast, data-forward design that never feels like a dashboard

When an interaction feels merely functional — it works, it's correct, it delivers information — it is not finished. "Functional" is the floor, not the ceiling.

**Practical tests for premium quality:**
- Does the camera deceleration feel weighted, or does it stop abruptly?
- Does the info panel slide in at the right speed, or does it feel like a default CSS transition?
- Does the hover state appear fast enough to feel responsive, and slow enough to not flicker?
- Does the hero text appear with the right timing, or does it feel like a loading state afterthought?
- Would someone who has never heard of Orbit assume it was built by a team, not a single developer?

If an interaction would not survive comparison to the reference products above, it needs more design work before it ships.

---

### 9. The Experience Must Be Alive When The User Does Nothing

Orbit should feel like a living system, not a loaded page.

When the user is idle — not clicking, not hovering, not interacting — the experience should still have presence. Objects move. Earth rotates. The auto-rotation of the camera continues slowly. The corona glows. The scene breathes.

This is not about adding animation for its own sake. It is about the nature of the data: the orbital shell is genuinely moving, genuinely real, genuinely live. The rendering should honor that. A perfectly static scene would be a lie. The motion is the truth.

**No state in Orbit should feel frozen.** Even the info panel, even the filter panel — when these are open, the scene behind them continues to live. The blur and translucency of the frosted glass material ensures the scene bleeds through. The user is never fully removed from the orbital environment.

---

### 10. The Intended Departure Feeling

A user should close the Orbit tab feeling:

> "I knew satellites existed. I did not realize humanity had built an entire artificial layer around the planet."

This is the product's purpose, stated as an emotional outcome. Every decision — visual, technical, interactive — should move toward producing this feeling.

If a design decision moves the product away from this feeling — if it makes Orbit feel more like a tool, more like a tracker, more like a map, more like a demonstration of what someone knows rather than what something means — reconsider it.

The departure feeling is the product's north star. When all other criteria are ambiguous, return to this sentence. Ask whether the decision being made makes it more or less likely that a user will feel this when they close the tab. The answer to that question is the right answer.

---

## Contradiction Review

The following contradictions exist between the original document and the Experience Guardrails above. These are **recommended updates**, not optional revisions.

---

### Contradiction 1 — "Basic metadata panel" in the MVP Definition

**Location:** MVP Must Include, item 6: "basic metadata panel"

**Conflict:** Guardrail 8 (Premium Software Standard) states that "functional" is the floor, not the ceiling. The word "basic" implies the panel only needs to work, not feel premium.

**Recommended update:** Remove the word "basic." Replace with: "Object info panel (slide-in, frosted glass treatment, with metadata presented at premium quality — this panel represents the depth of the product and must be polished at MVP, not deferred)."

The info panel is not a future-polish item. It is a first-impression item. Every user who clicks an object judges the entire product by how this panel looks and feels.

---

### Contradiction 2 — The Debris Toggle Is Deferred But Is A Signature Moment

**Location:** MVP Must Not Include ("Category filters"), versus Key Signature Moments item 5 ("Debris Toggle — 16,000 objects fade simultaneously")

**Conflict:** Guardrail 5 (Every Feature Must Create A Memorable Moment) says features without memorable moments should be questioned. Simultaneously, the debris toggle is listed as one of the 10 defining moments of the product — but filters are excluded from MVP.

A product that lists something as a signature moment and then defers it past MVP is deferring part of its own identity.

**Recommended update:** Split the filter feature into two tiers:

*MVP: Single-toggle debris fade.* Add one control (bottom-right cluster, an icon) that toggles the debris layer on and off. No filter panel. No category filtering. Just the single most impactful interaction: all debris appearing and disappearing. This single interaction costs minimal implementation time and delivers signature moment #5.

*Phase 2: Full filter panel.* All category toggles, the frosted glass panel, the animation system for multiple concurrent fades. This is the feature as fully designed.

The debris-only toggle takes one afternoon to implement. It transforms the MVP from a beautiful static experience into a product with an argument. Keep it.

---

### Contradiction 3 — Phase 3 Is Labeled "Polish & Modes"

**Location:** Development Priorities, Phase 3 heading: "Polish & Modes"

**Conflict:** Guardrail 2 (Motion Is A Product Feature) establishes that polish is not a deferred phase — it is a constant standard applied from the first commit. Labeling an entire phase "Polish" implies that preceding phases can ship without polish, which contradicts the premium standard.

**Recommended update:** Rename Phase 3 to **"Phase 3 — Modes & Depth."** Remove "Polish" from the phase name entirely. Polish is not a phase. It is the standard of work throughout all phases.

Add a standing note under Development Priorities: "No phase ships with intentionally unpolished interactions. If a transition, panel, or animation does not meet the premium standard, it stays in development — it does not ship with a note to polish later."

---

### Contradiction 4 — The Success Criteria For Phase 1 Is Purely Visual

**Location:** Development Priorities, Phase 1 success criteria: "A screenshot of the scene that looks like Orbit"

**Conflict:** Guardrail 3 (Transform, Never Replace) and Guardrail 9 (The Experience Must Be Alive) apply from Phase 1. A success criterion of "a screenshot" omits the requirement that even the Phase 1 proof-of-concept must feel alive — auto-rotation must work, camera inertia must be tuned, the scene must breathe.

**Recommended update:** Amend Phase 1 success criteria to: "A screenshot of the scene that looks like Orbit AND a live demo where the auto-rotation, camera inertia, and corona rendering all feel deliberate and premium. Phase 1 ships when it looks right in motion, not just in a static image."

---

### Summary Of Recommended Edits

| Location | Change |
|---|---|
| MVP Definition, item 6 | Remove "basic" — panel must be polished at MVP |
| MVP Must Not Include | Move single-toggle debris fade into MVP; keep full filter panel in Phase 2 |
| Development Priorities, Phase 3 heading | Rename to "Modes & Depth"; remove "Polish" |
| Development Priorities, add standing note | "Polish is not a phase. It is the constant standard." |
| Development Priorities, Phase 1 success criteria | Add motion and feel requirements alongside screenshot requirement |

---

*Document version: 1.1 — Experience Guardrails and Contradiction Review appended.*
