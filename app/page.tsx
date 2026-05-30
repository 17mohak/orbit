'use client';

// Phase 0 — A3 validation scene (THROWAWAY; not the product look).
// Purpose: visually confirm the ECEF->Three.js mapping. Earth is rendered in the
// Earth-fixed (ECEF) frame and held static; satellites are placed at their ECEF
// positions. Time animates so ISS sweeps its ground track while GEO objects stay
// pinned to their longitude meridians. The matte-black Earth + corona come later.

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import * as satellite from 'satellite.js';
import { ecefToThree, latLonToThree, propagateEcef, type SatRec } from '@/lib/coords';

const TIME_SCALE = 300; // sim seconds per real second -> ISS orbit ~ 18s

type V3 = [number, number, number];
type SimRef = { current: number };

function ClockAdvancer({ sim }: { sim: SimRef }) {
  useFrame((_, delta) => {
    sim.current += delta * 1000 * TIME_SCALE;
  });
  return null;
}

function Graticule() {
  const segs = useMemo(() => {
    const out: V3[][] = [];
    for (let lat = -60; lat <= 60; lat += 30) {
      const pts: V3[] = [];
      for (let lon = -180; lon <= 180; lon += 5) pts.push(latLonToThree(lat, lon, 1.001));
      out.push(pts);
    }
    for (let lon = -180; lon < 180; lon += 30) {
      const pts: V3[] = [];
      for (let lat = -90; lat <= 90; lat += 5) pts.push(latLonToThree(lat, lon, 1.001));
      out.push(pts);
    }
    return out;
  }, []);
  return (
    <>
      {segs.map((pts, i) => (
        <Line key={i} points={pts} color="#1f3b47" lineWidth={1} transparent opacity={0.6} />
      ))}
    </>
  );
}

function Marker({ pos, color }: { pos: V3; color: string }) {
  return (
    <mesh position={pos}>
      <sphereGeometry args={[0.03, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

// Reference points so axis conventions are self-evident in the render.
function AxisMarkers() {
  return (
    <>
      <Marker pos={latLonToThree(90, 0, 1.06)} color="#ffffff" /> {/* North pole = +Y */}
      <Marker pos={latLonToThree(-90, 0, 1.06)} color="#3b82f6" /> {/* South pole */}
      <Marker pos={latLonToThree(0, 0, 1.06)} color="#22c55e" /> {/* (0,0) Greenwich/equator */}
      <Marker pos={latLonToThree(0, 90, 1.06)} color="#ef4444" /> {/* 90E */}
    </>
  );
}

function ISS({ sim }: { sim: SimRef }) {
  const recRef = useRef<SatRec | null>(null);
  const dotRef = useRef<THREE.Mesh>(null);
  const [track, setTrack] = useState<V3[]>([]);

  useEffect(() => {
    fetch('/data/stations.json')
      .then((r) => r.json())
      .then((data: satellite.OMMJsonObjectV3[]) => {
        const iss = data.find((o) => o.NORAD_CAT_ID === 25544);
        if (!iss) return;
        const rec = satellite.json2satrec(iss);
        recRef.current = rec;
        const start = sim.current;
        const pts: V3[] = [];
        for (let m = 0; m <= 93; m += 1) {
          const e = propagateEcef(rec, new Date(start + m * 60_000));
          if (e) pts.push(ecefToThree(e));
        }
        setTrack(pts);
      });
  }, [sim]);

  useFrame(() => {
    if (!recRef.current || !dotRef.current) return;
    const e = propagateEcef(recRef.current, new Date(sim.current));
    if (e) {
      const [x, y, z] = ecefToThree(e);
      dotRef.current.position.set(x, y, z);
    }
  });

  return (
    <>
      {track.length > 1 && (
        <Line points={track} color="#F5A623" lineWidth={1.5} transparent opacity={0.5} />
      )}
      <mesh ref={dotRef}>
        <sphereGeometry args={[0.07, 14, 14]} />
        <meshBasicMaterial color="#ff3df0" />
      </mesh>
    </>
  );
}

function GeoBelt({ sim }: { sim: SimRef }) {
  const [recs, setRecs] = useState<SatRec[]>([]);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    fetch('/data/geo.json')
      .then((r) => r.json())
      .then((data: satellite.OMMJsonObjectV3[]) => {
        const picks = data
          .filter(
            (o) =>
              Number(o.INCLINATION) < 1 &&
              Number(o.MEAN_MOTION) > 0.99 &&
              Number(o.MEAN_MOTION) < 1.01
          )
          .slice(0, 40)
          .map((o) => satellite.json2satrec(o));
        setRecs(picks);
      });
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;
    const d = new Date(sim.current);
    recs.forEach((rec, i) => {
      const child = groupRef.current!.children[i] as THREE.Mesh | undefined;
      if (!child) return;
      const e = propagateEcef(rec, d);
      if (e) {
        const [x, y, z] = ecefToThree(e);
        child.position.set(x, y, z);
      }
    });
  });

  return (
    <group ref={groupRef}>
      {recs.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshBasicMaterial color="#6EC5CC" />
        </mesh>
      ))}
    </group>
  );
}

function Legend() {
  const row = (c: string, label: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: c, display: 'inline-block' }} />
      <span>{label}</span>
    </div>
  );
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        left: 16,
        color: '#A1A1AA',
        font: '12px Inter, system-ui, sans-serif',
        lineHeight: 1.7,
        userSelect: 'none',
      }}
    >
      <div style={{ color: '#E4E4E7', marginBottom: 6 }}>A3 — coordinate mapping validation</div>
      {row('#ffffff', 'North pole (+Y)')}
      {row('#22c55e', '(0°,0°) Greenwich·equator')}
      {row('#ef4444', '90°E')}
      {row('#3b82f6', 'South pole')}
      {row('#ff3df0', 'ISS (live position)')}
      {row('#F5A623', 'ISS one-orbit ground track')}
      {row('#6EC5CC', 'GEO belt (should stay pinned to meridians)')}
    </div>
  );
}

export default function Page() {
  const sim = useRef<number>(Date.now());
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#08080C' }}>
      <Canvas
        camera={{ fov: 38, near: 0.001, far: 1000, position: [8, 4, 8] }}
        gl={{ logarithmicDepthBuffer: true, antialias: true }}
      >
        <color attach="background" args={['#08080C']} />
        <ClockAdvancer sim={sim} />
        <mesh>
          <sphereGeometry args={[1, 64, 64]} />
          <meshStandardMaterial color="#0b0b14" roughness={1} metalness={0} />
        </mesh>
        <directionalLight position={[5, 3, 5]} intensity={1.4} />
        <ambientLight intensity={0.18} />
        <Graticule />
        <AxisMarkers />
        <ISS sim={sim} />
        <GeoBelt sim={sim} />
        <OrbitControls enableDamping dampingFactor={0.08} minDistance={1.3} maxDistance={50} />
      </Canvas>
      <Legend />
    </div>
  );
}
