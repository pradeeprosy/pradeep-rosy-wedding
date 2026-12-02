"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FEAST_MENU } from "@/data/weddingData";
import { journeyRuntime } from "@/lib/journeyStore";
import { PublicLamp } from "@/app/api/blessings/route";
import {
  getBananaLeafTexture,
  getCarvedStoneTextures,
  getCoupleShrineTexture,
  getGopuramSculptureTextures,
  getSoftGlowTexture,
  getTeakWoodTextures,
  getWaterRippleBump,
} from "@/lib/proceduralTextures";

const COURTYARD_LAMP_COUNT = 640;
const PARTICLE_POOL = 95;

function createBananaLeafShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-1.62, -0.25);
  shape.quadraticCurveTo(-1.18, 0.72, 0.1, 0.7);
  shape.lineTo(1.58, 0.66);
  shape.lineTo(1.58, -0.68);
  shape.lineTo(-0.2, -0.7);
  shape.quadraticCurveTo(-1.28, -0.66, -1.62, -0.25);
  return shape;
}

interface Props {
  reducedMotion: boolean;
  venueRotationTarget: number;
  onVenueDragDelta: (deltaRad: number) => void;
  servedDishesCount: number;
  onServeNextDish: () => void;
  blessingLamps: PublicLamp[];
  petalBurstTick: number;
  onShowerGesture: () => void;
  finaleWaveStartedAt: number | null;
  onStartFinaleWave: () => void;
  onFinaleComplete: () => void;
  customImages?: Record<string, string>;
}

export function VenueFeastTankFinale({
  reducedMotion,
  venueRotationTarget,
  onVenueDragDelta,
  servedDishesCount,
  onServeNextDish,
  blessingLamps,
  petalBurstTick,
  onShowerGesture,
  finaleWaveStartedAt,
  onStartFinaleWave,
  onFinaleComplete,
  customImages = {},
}: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const dioramaRef = useRef<THREE.Group>(null);
  const dragState = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });

  const teakWood = useMemo(() => getTeakWoodTextures(), []);
  const carvedStone = useMemo(() => getCarvedStoneTextures(), []);
  const gopuramSculpt = useMemo(() => getGopuramSculptureTextures(), []);
  const bananaLeafTex = useMemo(() => getBananaLeafTexture(), []);
  const waterBump = useMemo(() => getWaterRippleBump(), []);
  const softGlow = useMemo(() => getSoftGlowTexture(), []);
  const coupleShrineTex = useMemo(() => getCoupleShrineTexture(), []);
  const [customCoupleTex, setCustomCoupleTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const url = customImages.couple;
    if (!url) {
      setCustomCoupleTex(null);
      return;
    }
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    let loaded: THREE.Texture | null = null;
    loader.load(url, (tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      loaded = tex;
      setCustomCoupleTex(tex);
    });
    return () => {
      cancelled = true;
      loaded?.dispose();
    };
  }, [customImages.couple]);
  const bananaLeafShape = useMemo(() => createBananaLeafShape(), []);

  const particleMeshRef = useRef<THREE.InstancedMesh>(null);
  const particles = useRef(
    Array.from({ length: PARTICLE_POOL }, () => ({
      active: false,
      x: 0,
      y: 0,
      z: -106,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
    }))
  );
  const lastBurstTick = useRef(0);

  const agalBodyRef = useRef<THREE.InstancedMesh>(null);
  const agalFlameRef = useRef<THREE.InstancedMesh>(null);
  const agalHaloRef = useRef<THREE.InstancedMesh>(null);
  const finaleGlowLightRef = useRef<THREE.PointLight>(null);
  const gopuramWashLightRef = useRef<THREE.PointLight>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const waveCompletedSent = useRef(false);
  const agalInitialized = useRef(false);
  const finaleEntryTimeRef = useRef<number | null>(null);

  const courtyardLampCoords = useMemo(() => {
    const coords: { x: number; y: number; z: number; dist: number }[] = [];
    const firstX = 0;
    const firstZ = -115.0;

    // 1. Concentric sacred mandala rings radiating from the foreground agal deepam
    for (let ring = 1; ring <= 8; ring++) {
      const r = ring * 0.95;
      const countInRing = Math.floor(ring * 8);
      for (let k = 0; k < countInRing; k++) {
        if (coords.length >= COURTYARD_LAMP_COUNT) break;
        const a = (k / countInRing) * Math.PI * 2;
        const x = Math.cos(a) * r * 1.18;
        const z = -121.5 + Math.sin(a) * r * 0.85;
        if (Math.abs(x) <= 9.6 && z <= -115.6 && z >= -131.5) {
          coords.push({
            x,
            y: 0.05,
            z,
            dist: Math.hypot(x - firstX, z - firstZ),
          });
        }
      }
    }

    // 2. Dense grid rows filling the rest of the grand temple courtyard toward the North Gopuram
    for (let row = 0; row < 18; row++) {
      for (let col = -11; col <= 11; col++) {
        if (coords.length >= COURTYARD_LAMP_COUNT) break;
        const x = col * 0.86 + (row % 2 === 0 ? 0.22 : -0.22);
        const z = -115.8 - row * 0.92;
        // Skip overlaps with the inner mandala
        const tooClose = coords.some((c) => Math.hypot(c.x - x, c.z - z) < 0.55);
        if (!tooClose) {
          coords.push({
            x,
            y: 0.05,
            z,
            dist: Math.hypot(x - firstX, z - firstZ),
          });
        }
      }
    }

    // 3. Elevated lamps lining the left & right colonnade plinths
    for (let z = -115; z >= -132; z -= 1.1) {
      if (coords.length >= COURTYARD_LAMP_COUNT) break;
      coords.push({
        x: -10.1,
        y: 0.72,
        z,
        dist: Math.hypot(-10.1 - firstX, z - firstZ),
      });
      if (coords.length >= COURTYARD_LAMP_COUNT) break;
      coords.push({
        x: 10.1,
        y: 0.72,
        z,
        dist: Math.hypot(10.1 - firstX, z - firstZ),
      });
    }

    return coords;
  }, []);

  if (petalBurstTick !== lastBurstTick.current) {
    lastBurstTick.current = petalBurstTick;
    let spawned = 0;
    for (let i = 0; i < PARTICLE_POOL && spawned < 26; i++) {
      const pt = particles.current[i];
      if (!pt.active || pt.life <= 0) {
        pt.active = true;
        pt.x = journeyRuntime.pointerNdcX * 3.5 + (Math.random() - 0.5) * 1.4;
        pt.y = 3.4 + Math.random() * 0.9;
        pt.z = -104 - Math.random() * 4.5;
        pt.vx = (Math.random() - 0.5) * 1.7;
        pt.vy = 0.8 + Math.random() * 1.3;
        pt.vz = (Math.random() - 0.5) * 1.7;
        pt.life = 2.7;
        spawned++;
      }
    }
  }

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.06);
    const t = clock.getElapsedTime();
    const p = journeyRuntime.progress;

    if (groupRef.current) {
      groupRef.current.visible = p >= 6.2;
    }

    if (dioramaRef.current) {
      const damp = reducedMotion ? 1 : 1 - Math.exp(-8 * delta);
      dioramaRef.current.rotation.y = THREE.MathUtils.lerp(
        dioramaRef.current.rotation.y,
        venueRotationTarget,
        damp
      );
    }

    if (particleMeshRef.current && p >= 9.5 && p <= 11.8) {
      particleMeshRef.current.visible = true;
      for (let i = 0; i < PARTICLE_POOL; i++) {
        const pt = particles.current[i];
        if (!pt.active || pt.life <= 0) {
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          particleMeshRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        pt.vy -= 2.8 * delta;
        pt.x += pt.vx * delta;
        pt.y += pt.vy * delta;
        pt.z += pt.vz * delta;
        pt.life -= delta;
        if (pt.y < 0.05) {
          pt.y = 0.05;
          pt.vx *= 0.6;
          pt.vz *= 0.6;
        }
        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.rotation.set(t * 2 + i, t + i, i);
        dummy.scale.set(0.085, 0.025, 0.065);
        dummy.updateMatrix();
        particleMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      particleMeshRef.current.instanceMatrix.needsUpdate = true;
    } else if (particleMeshRef.current) {
      particleMeshRef.current.visible = false;
    }

    if (
      agalBodyRef.current &&
      agalFlameRef.current &&
      agalHaloRef.current &&
      p >= 10.2
    ) {
      if (!agalInitialized.current) {
        for (let idx = 0; idx < COURTYARD_LAMP_COUNT; idx++) {
          const c = courtyardLampCoords[idx];
          if (c) {
            dummy.position.set(c.x, c.y, c.z);
            dummy.rotation.set(0, idx * 0.4, 0);
            dummy.scale.setScalar(1);
          } else {
            dummy.position.set(0, -10, 0);
            dummy.scale.setScalar(0);
          }
          dummy.updateMatrix();
          agalBodyRef.current!.setMatrixAt(idx, dummy.matrix);
        }
        agalBodyRef.current.instanceMatrix.needsUpdate = true;
        agalInitialized.current = true;
      }

      // Track entry into #finale so wave auto-starts after 1.1s or at p >= 11.35
      if (p >= 10.95 && finaleEntryTimeRef.current === null) {
        finaleEntryTimeRef.current = Date.now();
      }
      if (
        finaleWaveStartedAt === null &&
        ((finaleEntryTimeRef.current !== null &&
          Date.now() - finaleEntryTimeRef.current >= 1100) ||
          p >= 11.35)
      ) {
        onStartFinaleWave();
      }

      const elapsedWave =
        finaleWaveStartedAt !== null ? (Date.now() - finaleWaveStartedAt) / 1000 : -1;
      const scrollWaveTime = p > 11.2 ? (p - 11.2) * 7.5 : 0;
      const waveTime = finaleWaveStartedAt !== null ? Math.max(elapsedWave, scrollWaveTime) : -1;

      let allLit = finaleWaveStartedAt !== null;
      let litCounter = 0;
      const waveSpeed = 5.4;

      for (let idx = 0; idx < COURTYARD_LAMP_COUNT; idx++) {
        const c = courtyardLampCoords[idx];
        if (!c) {
          dummy.position.set(0, -10, 0);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          agalFlameRef.current!.setMatrixAt(idx, dummy.matrix);
          agalHaloRef.current!.setMatrixAt(idx, dummy.matrix);
          continue;
        }

        const ignitionTime = c.dist / waveSpeed;
        const lit = finaleWaveStartedAt !== null && waveTime >= ignitionTime;
        if (!lit) allLit = false;

        if (lit) {
          litCounter++;
          const flicker = reducedMotion ? 1 : 0.88 + Math.sin(t * 11 + idx * 0.7) * 0.16;
          dummy.position.set(c.x, c.y + 0.11, c.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1.05, flicker * 1.15, 1.05);
          dummy.updateMatrix();
          agalFlameRef.current!.setMatrixAt(idx, dummy.matrix);

          // Gently tilt halo plane toward viewer camera so glow is lush from high angle
          dummy.position.set(c.x, c.y + 0.13, c.z);
          dummy.rotation.set(-0.45, 0, 0);
          dummy.scale.setScalar(0.78 * flicker);
          dummy.updateMatrix();
          agalHaloRef.current!.setMatrixAt(idx, dummy.matrix);
        } else {
          dummy.position.set(c.x, -10, c.z);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          agalFlameRef.current!.setMatrixAt(idx, dummy.matrix);
          agalHaloRef.current!.setMatrixAt(idx, dummy.matrix);
        }
      }
      agalFlameRef.current.instanceMatrix.needsUpdate = true;
      agalHaloRef.current.instanceMatrix.needsUpdate = true;

      // Dynamic golden illumination sweeping across the courtyard & North Gopuram
      const litFraction = courtyardLampCoords.length > 0 ? litCounter / courtyardLampCoords.length : 0;
      if (finaleGlowLightRef.current) {
        finaleGlowLightRef.current.intensity = 2.5 + litFraction * 26;
        finaleGlowLightRef.current.position.z = -116 - Math.min(14, Math.max(0, waveTime) * 4.5);
      }
      if (gopuramWashLightRef.current) {
        gopuramWashLightRef.current.intensity = 1 + litFraction * 22;
      }

      if (allLit && !waveCompletedSent.current) {
        waveCompletedSent.current = true;
        onFinaleComplete();
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* === CHAPTER 9: ULTRA-DETAILED VENUE MINIATURE DIORAMA === */}
      <group
        position={[1.35, 0.58, -64.5]}
        onPointerDown={(e) => {
          e.stopPropagation();
          dragState.current = { active: true, lastX: e.clientX };
        }}
        onPointerMove={(e) => {
          if (dragState.current.active) {
            const dx = e.clientX - dragState.current.lastX;
            dragState.current.lastX = e.clientX;
            onVenueDragDelta(dx * 0.012);
          }
        }}
        onPointerUp={() => {
          dragState.current.active = false;
        }}
        onPointerLeave={() => {
          dragState.current.active = false;
        }}
      >
        {/* Turned dark mahogany & brass rim pedestal */}
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[1.45, 1.85, 0.36, 32]} />
          <meshStandardMaterial color="#2c170f" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.55, 0.04, 10, 36]} />
          <meshStandardMaterial color="#dba748" metalness={0.85} roughness={0.25} />
        </mesh>

        <group ref={dioramaRef}>
          {/* Square temple enclosure plinth */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[3.1, 0.16, 3.1]} />
            <meshStandardMaterial color="#877355" roughness={0.78} />
          </mesh>

          {/* Red & white striped miniature perimeter wall */}
          {[-1.45, 1.45].map((wz, wi) =>
            [-1.0, -0.5, 0, 0.5, 1.0].map((wx, idx) => (
              <mesh key={`fb-${wi}-${idx}`} position={[wx, 0.22, wz]}>
                <boxGeometry args={[0.48, 0.3, 0.1]} />
                <meshStandardMaterial color={idx % 2 === 0 ? "#a32929" : "#ede4d3"} />
              </mesh>
            ))
          )}
          {[-1.45, 1.45].map((wx, wi) =>
            [-1.0, -0.5, 0, 0.5, 1.0].map((wz, idx) => (
              <mesh key={`lr-${wi}-${idx}`} position={[wx, 0.22, wz]}>
                <boxGeometry args={[0.1, 0.3, 0.48]} />
                <meshStandardMaterial color={idx % 2 === 0 ? "#a32929" : "#ede4d3"} />
              </mesh>
            ))
          )}

          {/* Detailed 6-Tier Mini Gopuram */}
          <group position={[-0.45, 0.08, -0.55]}>
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[1.05, 0.44, 0.65]} />
              <meshStandardMaterial
                map={carvedStone.map}
                bumpMap={carvedStone.bump}
                bumpScale={0.03}
                roughness={0.8}
              />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((t) => (
              <mesh key={t} position={[0, 0.52 + t * 0.21, 0]}>
                <boxGeometry args={[0.96 - t * 0.1, 0.2, 0.58 - t * 0.06]} />
                <meshStandardMaterial
                  map={gopuramSculpt.map}
                  color={t % 2 === 0 ? "#4a928f" : "#aa4c67"}
                  roughness={0.7}
                />
              </mesh>
            ))}
            {[-0.18, 0, 0.18].map((kx, i) => (
              <mesh key={i} position={[kx, 1.75, 0]}>
                <coneGeometry args={[0.035, 0.14, 6]} />
                <meshStandardMaterial color="#f2cc64" metalness={0.88} roughness={0.2} />
              </mesh>
            ))}
          </group>

          {/* Pillared Mini Mandapam + Red Map Pin */}
          <group position={[0.62, 0.08, -0.25]}>
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.15, 0.14, 0.95]} />
              <meshStandardMaterial color="#8f7d65" roughness={0.8} />
            </mesh>
            {[-0.45, 0.45].map((px) =>
              [-0.35, 0.35].map((pz) => (
                <mesh key={`${px}-${pz}`} position={[px, 0.22, pz]}>
                  <cylinderGeometry args={[0.045, 0.055, 0.4, 8]} />
                  <meshStandardMaterial color="#736554" roughness={0.82} />
                </mesh>
              ))
            )}
            {/* Map Pin Marker */}
            <group position={[0, 0.8, 0]}>
              <mesh position={[0, 0.12, 0]}>
                <sphereGeometry args={[0.1, 12, 12]} />
                <meshStandardMaterial color="#d93b47" emissive="#7a151c" emissiveIntensity={0.4} />
              </mesh>
              <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.075, 0.16, 10]} />
                <meshStandardMaterial color="#d93b47" />
              </mesh>
            </group>
          </group>

          {/* Mini Temple Tank */}
          <mesh position={[0.62, 0.1, 0.72]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.05, 0.72]} />
            <meshStandardMaterial
              color="#1b5975"
              bumpMap={waterBump}
              bumpScale={0.02}
              roughness={0.18}
              metalness={0.45}
            />
          </mesh>
        </group>

        <pointLight position={[0, 2.5, 1.4]} intensity={6.5} distance={9} color="#ffd89c" />
      </group>

      {/* === CHAPTER 10: THE FEAST (Teak Table, Tapered Banana Leaf & Sadya) === */}
      <group
        position={[0, 0.72, -76.2]}
        onClick={(e) => {
          e.stopPropagation();
          onServeNextDish();
        }}
      >
        {/* Polished Burled Teakwood Table */}
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[4.1, 0.18, 2.05]} />
          <meshStandardMaterial map={teakWood.map} roughness={0.48} />
        </mesh>

        {/* Natural Curved Banana Leaf Silhouette */}
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <shapeGeometry args={[bananaLeafShape]} />
          <meshStandardMaterial map={bananaLeafTex} roughness={0.45} />
        </mesh>
        {/* Leaf midrib */}
        <mesh position={[0.04, 0.02, 0]}>
          <boxGeometry args={[3.05, 0.018, 0.032]} />
          <meshStandardMaterial color="#7bb85d" roughness={0.5} />
        </mesh>

        {/* Brass drinking tumbler at top right */}
        <group position={[1.65, 0.14, -0.68]}>
          <mesh>
            <cylinderGeometry args={[0.095, 0.075, 0.26, 16]} />
            <meshStandardMaterial color="#d89d42" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.125, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.015, 14]} />
            <meshStandardMaterial color="#dbe7f0" roughness={0.2} />
          </mesh>
        </group>

        {/* Sequentially Served Sadya Dishes */}
        {FEAST_MENU.slice(0, servedDishesCount).map((dish) => (
          <group
            key={dish.id}
            position={[dish.position[0], 0.035, dish.position[1]]}
          >
            {dish.shape === "cup" || dish.shape === "sweet" ? (
              <group>
                <mesh position={[0, 0.06, 0]}>
                  <cylinderGeometry args={[dish.radius * 0.78, dish.radius * 0.52, 0.14, 16]} />
                  <meshStandardMaterial color="#d49e3c" metalness={0.85} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.132, 0]}>
                  <cylinderGeometry args={[dish.radius * 0.7, dish.radius * 0.7, 0.02, 16]} />
                  <meshStandardMaterial color={dish.color} roughness={0.35} />
                </mesh>
              </group>
            ) : dish.shape === "crisp" ? (
              <mesh position={[0, 0.03, 0]} rotation={[0.08, 0.3, 0]}>
                <cylinderGeometry args={[dish.radius, dish.radius, 0.022, 18]} />
                <meshStandardMaterial color={dish.color} roughness={0.68} />
              </mesh>
            ) : dish.shape === "flat" ? (
              <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[dish.radius * 0.55, dish.radius * 0.28, 12, 20]} />
                <meshStandardMaterial color={dish.color} roughness={0.68} />
              </mesh>
            ) : (
              <group>
                <mesh position={[0, dish.radius * 0.24, 0]} scale={[1, 0.52, 1]}>
                  <sphereGeometry args={[dish.radius, 16, 12]} />
                  <meshStandardMaterial color={dish.color} roughness={0.74} />
                </mesh>
                {/* Golden ghee topping on rice mound */}
                {dish.id === "rice-paruppu" && (
                  <mesh position={[0, dish.radius * 0.44, 0]}>
                    <cylinderGeometry args={[0.14, 0.18, 0.025, 14]} />
                    <meshStandardMaterial color="#ebb834" roughness={0.25} />
                  </mesh>
                )}
              </group>
            )}
          </group>
        ))}

        <pointLight position={[0, 2.3, 0.3]} intensity={8} distance={9} color="#ffe2a8" />
      </group>

      {/* === CHAPTER 11: RSVP SHRINE FRAME & TWIN LAMPS === */}
      <group position={[0, 0, -90]}>
        {[-3.15, 3.15].map((lx) => (
          <group key={lx} position={[lx, 0, 0]}>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.32, 0.42, 0.16, 16]} />
              <meshStandardMaterial color="#d49e3a" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.96, 0]}>
              <cylinderGeometry args={[0.07, 0.2, 1.65, 14]} />
              <meshStandardMaterial color="#dda744" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.82, 0]}>
              <cylinderGeometry args={[0.3, 0.12, 0.14, 16]} />
              <meshStandardMaterial color="#e5b44e" metalness={0.86} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.98, 0]}>
              <coneGeometry args={[0.085, 0.26, 8]} />
              <meshBasicMaterial color="#ffe082" />
            </mesh>
            <mesh position={[0, 2.02, 0]}>
              <planeGeometry args={[0.85, 0.85]} />
              <meshBasicMaterial
                map={softGlow}
                transparent
                opacity={0.75}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <pointLight position={[0, 2.05, 0.4]} intensity={6.5} distance={11} color="#ffbe5c" />
          </group>
        ))}
      </group>

      {/* === CHAPTER 12: SHOWER YOUR BLESSINGS (TEPPAAKULAM & COUPLE SHRINE) === */}
      <group
        position={[0, 0, -106]}
        onClick={(e) => {
          e.stopPropagation();
          onShowerGesture();
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) onShowerGesture();
        }}
      >
        {/* Rippled Emerald-Indigo Temple Tank Water */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[18, 13]} />
          <meshStandardMaterial
            color="#113c4f"
            bumpMap={waterBump}
            bumpScale={0.035}
            roughness={0.12}
            metalness={0.7}
          />
        </mesh>

        {/* Stepped Granite Ghat Borders */}
        {[0, 1, 2].map((step) => (
          <group key={step}>
            <mesh position={[0, 0.12 + step * 0.18, 6.4 + step * 0.45]}>
              <boxGeometry args={[18 + step * 1.2, 0.18, 0.5]} />
              <meshStandardMaterial
                map={carvedStone.map}
                bumpMap={carvedStone.bump}
                bumpScale={0.04}
                roughness={0.86}
              />
            </mesh>
            <mesh position={[0, 0.12 + step * 0.18, -6.4 - step * 0.45]}>
              <boxGeometry args={[18 + step * 1.2, 0.18, 0.5]} />
              <meshStandardMaterial
                map={carvedStone.map}
                bumpMap={carvedStone.bump}
                bumpScale={0.04}
                roughness={0.86}
              />
            </mesh>
          </group>
        ))}

        {/* Granite Shrine Mandapam Standing in Center of Tank */}
        <group position={[0, 0.1, -1.2]}>
          {/* Shrine stepped plinth */}
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[3.4, 0.5, 2.8]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.05}
              roughness={0.82}
            />
          </mesh>
          {/* Back stone sanctuary wall */}
          <mesh position={[0, 1.85, -1.0]}>
            <boxGeometry args={[2.8, 2.7, 0.35]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.05}
              roughness={0.82}
            />
          </mesh>
          {/* Front carved granite columns */}
          {[-1.25, 1.25].map((cx) => (
            <group key={cx} position={[cx, 0.5, 1.05]}>
              <mesh position={[0, 1.25, 0]}>
                <boxGeometry args={[0.42, 2.5, 0.42]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.06}
                  color="#9e8e78"
                  roughness={0.78}
                />
              </mesh>
              <mesh position={[0, 2.58, 0]}>
                <boxGeometry args={[0.72, 0.3, 0.62]} />
                <meshStandardMaterial color="#b3a187" roughness={0.78} />
              </mesh>
            </group>
          ))}
          {/* Shrine Roof Cornice & Dome Stupi */}
          <mesh position={[0, 3.25, 0]}>
            <boxGeometry args={[3.75, 0.34, 3.15]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.04}
              color="#ab997f"
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, 3.65, 0]}>
            <sphereGeometry args={[0.75, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#9e8b71" roughness={0.78} />
          </mesh>
          <mesh position={[0, 4.5, 0]}>
            <coneGeometry args={[0.1, 0.35, 8]} />
            <meshStandardMaterial color="#ebc463" metalness={0.85} roughness={0.22} />
          </mesh>

          {/* Gold-Framed Couple Shrine Portrait */}
          <mesh position={[0, 1.85, -0.78]}>
            <boxGeometry args={[1.66, 2.04, 0.08]} />
            <meshStandardMaterial color="#dfa944" metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.85, -0.72]}>
            <planeGeometry args={[1.48, 1.86]} />
            <meshBasicMaterial map={customCoupleTex ?? coupleShrineTex} />
          </mesh>

          {/* Twin Shrine Oil Lamps */}
          {[-0.9, 0.9].map((lx) => (
            <group key={lx} position={[lx, 0.58, 0.45]}>
              <mesh>
                <cylinderGeometry args={[0.12, 0.08, 0.22, 10]} />
                <meshStandardMaterial color="#b87e3c" roughness={0.65} />
              </mesh>
              <mesh position={[0, 0.2, 0]}>
                <coneGeometry args={[0.045, 0.16, 8]} />
                <meshBasicMaterial color="#ffe088" />
              </mesh>
            </group>
          ))}

          <pointLight position={[0, 2.2, 0.6]} intensity={7} distance={10} color="#ffd594" />
        </group>

        {/* Floating blessing oil lamps on tank water */}
        {blessingLamps.slice(-14).map((lamp, idx) => {
          const lx = ((idx * 3.9) % 13) - 6.5;
          const lz = ((idx * 2.7) % 8) - 4.0;
          // Keep clear of center shrine
          const safeX = Math.abs(lx) < 2.2 && Math.abs(lz + 1.2) < 2.0 ? lx + 3.2 : lx;
          return (
            <group key={lamp.id} position={[safeX, 0.08, lz]}>
              <mesh>
                <cylinderGeometry args={[0.15, 0.08, 0.07, 10]} />
                <meshStandardMaterial color="#b9632c" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <coneGeometry args={[0.05, 0.18, 6]} />
                <meshBasicMaterial color="#ffd97d" />
              </mesh>
            </group>
          );
        })}

        <pointLight position={[0, 3.6, 2.8]} intensity={4.5} distance={18} color="#ffd594" />
      </group>

      {/* Instanced Rice & Petal Shower (frustumCulled=false so particles at z=-106 never cull) */}
      <instancedMesh
        ref={particleMeshRef}
        frustumCulled={false}
        args={[undefined, undefined, PARTICLE_POOL]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#f7bc45" />
      </instancedMesh>

      {/* === CHAPTER 13: A THOUSAND LAMPS === */}
      <group position={[0, 0, 0]}>
        <group
          position={[0, 0.08, -115.0]}
          onClick={(e) => {
            e.stopPropagation();
            onStartFinaleWave();
          }}
        >
          <mesh>
            <cylinderGeometry args={[0.28, 0.16, 0.12, 14]} />
            <meshStandardMaterial color="#b25d2b" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <coneGeometry args={[0.09, 0.3, 8]} />
            <meshBasicMaterial color="#ffe28c" />
          </mesh>
          <mesh position={[0, 0.24, 0]} rotation={[-0.4, 0, 0]}>
            <planeGeometry args={[1.25, 1.25]} />
            <meshBasicMaterial
              map={softGlow}
              transparent
              opacity={0.85}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <pointLight
            position={[0, 0.65, 0]}
            intensity={finaleWaveStartedAt ? 9.5 : 4.2}
            distance={16}
            color="#ffc260"
          />
        </group>

        {/* Sweeping wave illumination across courtyard & distant North Gopuram */}
        <pointLight
          ref={finaleGlowLightRef}
          position={[0, 3.2, -118]}
          intensity={2.5}
          distance={28}
          color="#ffb74d"
        />
        <pointLight
          ref={gopuramWashLightRef}
          position={[0, 6.5, -130]}
          intensity={1}
          distance={32}
          color="#ffd080"
        />

        <instancedMesh
          ref={agalBodyRef}
          frustumCulled={false}
          args={[undefined, undefined, COURTYARD_LAMP_COUNT]}
        >
          <cylinderGeometry args={[0.15, 0.09, 0.08, 8]} />
          <meshStandardMaterial color="#a65428" roughness={0.72} />
        </instancedMesh>

        <instancedMesh
          ref={agalFlameRef}
          frustumCulled={false}
          args={[undefined, undefined, COURTYARD_LAMP_COUNT]}
        >
          <coneGeometry args={[0.048, 0.19, 6]} />
          <meshBasicMaterial color="#ffdf7d" />
        </instancedMesh>

        <instancedMesh
          ref={agalHaloRef}
          frustumCulled={false}
          args={[undefined, undefined, COURTYARD_LAMP_COUNT]}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={softGlow}
            transparent
            opacity={0.62}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </instancedMesh>
      </group>
    </group>
  );
}
