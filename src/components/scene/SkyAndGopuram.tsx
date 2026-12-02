"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { journeyRuntime } from "@/lib/journeyStore";
import {
  getCarvedStoneTextures,
  getGopuramSculptureTextures,
  getGraniteTileTextures,
  getSoftGlowTexture,
} from "@/lib/proceduralTextures";

const LANTERN_COUNT = 42;
const PETAL_COUNT = 95;
const DUST_COUNT = 140;

function DetailedPalmTree({
  position,
  scale = 1,
  lean = 0.08,
}: {
  position: [number, number, number];
  scale?: number;
  lean?: number;
}) {
  const fronds = useMemo(() => [0, 1, 2, 3, 4, 5, 6, 7, 8], []);
  const trunkSegs = useMemo(() => [0, 1, 2, 3, 4, 5], []);

  return (
    <group position={position} scale={scale}>
      {/* Gently curving ringed palm trunk */}
      {trunkSegs.map((s) => {
        const y = s * 1.15 + 0.55;
        const xOff = Math.pow(s / 5, 1.6) * lean * 6.5;
        const tilt = (s / 5) * lean * 1.4;
        return (
          <mesh key={s} position={[xOff, y, 0]} rotation={[0, 0, -tilt]}>
            <cylinderGeometry args={[0.17 - s * 0.015, 0.21 - s * 0.015, 1.24, 9]} />
            <meshStandardMaterial color="#684c39" roughness={0.92} />
          </mesh>
        );
      })}

      {/* Crown, coconuts & layered fronds */}
      <group position={[lean * 6.5, 6.8, 0]}>
        {[0, 1, 2, 3].map((c) => {
          const a = (c / 4) * Math.PI * 2;
          return (
            <mesh key={c} position={[Math.cos(a) * 0.22, -0.22, Math.sin(a) * 0.22]}>
              <sphereGeometry args={[0.16, 8, 8]} />
              <meshStandardMaterial color="#7d6124" roughness={0.75} />
            </mesh>
          );
        })}

        {fronds.map((idx) => {
          const angle = (idx / fronds.length) * Math.PI * 2 + (idx % 2) * 0.15;
          const droop = idx % 2 === 0 ? -0.35 : -0.62;
          return (
            <group key={idx} rotation={[0, angle, 0]}>
              <mesh position={[1.25, 0.2, 0]} rotation={[0, 0, droop]}>
                <coneGeometry args={[0.38, 2.75, 4]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#2d6437" : "#3a7843"}
                  roughness={0.78}
                />
              </mesh>
              <mesh position={[2.2, -0.32, 0]} rotation={[0, 0, droop - 0.35]}>
                <coneGeometry args={[0.24, 1.5, 4]} />
                <meshStandardMaterial color="#25542e" roughness={0.82} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function KalasamFinial({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.14, 0.17, 0.16, 10]} />
        <meshStandardMaterial color="#ecc45d" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#f2cf6c" metalness={0.88} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <coneGeometry args={[0.09, 0.45, 10]} />
        <meshStandardMaterial
          color="#f7dc84"
          metalness={0.88}
          roughness={0.18}
          emissive="#7a5110"
          emissiveIntensity={0.22}
        />
      </mesh>
    </group>
  );
}

export function SkyAndGopuram({ reducedMotion }: { reducedMotion: boolean }) {
  const lanternMeshRef = useRef<THREE.InstancedMesh>(null);
  const haloMeshRef = useRef<THREE.InstancedMesh>(null);
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const dustMeshRef = useRef<THREE.InstancedMesh>(null);
  const gopuramGroupRef = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const graniteTile = useMemo(() => getGraniteTileTextures(), []);
  const carvedStone = useMemo(() => getCarvedStoneTextures(), []);
  const gopuramSculpt = useMemo(() => getGopuramSculptureTextures(), []);
  const softGlow = useMemo(() => getSoftGlowTexture(), []);

  const lanternSeeds = useMemo(
    () =>
      Array.from({ length: LANTERN_COUNT }, (_, i) => ({
        x: ((i * 19.7) % 36) - 18,
        yBase: 20 + ((i * 7.3) % 21),
        z: 9 + ((i * 11.1) % 25),
        speed: 0.35 + (i % 5) * 0.12,
        phase: i * 0.9,
        scale: 0.72 + (i % 4) * 0.16,
      })),
    []
  );

  const cloudPositions = useMemo<[number, number, number, number][]>(
    () => [
      [-16, 25, 14, 4.4],
      [-5, 22.5, 10, 5.0],
      [9, 25.5, 12, 4.6],
      [18, 23, 17, 4.1],
      [-12, 30, 7, 5.4],
      [13, 30.5, 8, 5.2],
      [0, 21, 6, 5.8],
      [-22, 20, 4, 4.8],
      [22, 21, 5, 4.8],
    ],
    []
  );

  const petalSeeds = useMemo(
    () =>
      Array.from({ length: PETAL_COUNT }, (_, i) => ({
        x: ((i * 13.7) % 26) - 13,
        y: 2 + ((i * 5.3) % 15),
        z: 13 + ((i * 8.9) % 23),
        speed: 0.52 + (i % 4) * 0.18,
        sway: i * 1.3,
      })),
    []
  );

  const dustSeeds = useMemo(
    () =>
      Array.from({ length: DUST_COUNT }, (_, i) => ({
        x: ((i * 17.1) % 28) - 14,
        y: 1.5 + ((i * 6.7) % 18),
        z: 10 + ((i * 10.3) % 28),
        phase: i * 0.7,
      })),
    []
  );

  const starPositions = useMemo(() => {
    const arr = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      arr[i * 3] = ((i * 47.3) % 180) - 90;
      arr[i * 3 + 1] = 26 + ((i * 23.1) % 52);
      arr[i * 3 + 2] = ((i * 61.7) % 200) - 140;
    }
    return arr;
  }, []);

  // 9 Architectural Gopuram Tiers
  const gopuramTiers = useMemo(
    () => [
      { y: 5.5, w: 10.6, h: 1.55, d: 5.4, tint: "#3b8783" },
      { y: 7.0, w: 9.7, h: 1.48, d: 4.9, tint: "#a84461" },
      { y: 8.42, w: 8.85, h: 1.4, d: 4.45, tint: "#437da1" },
      { y: 9.75, w: 8.0, h: 1.32, d: 4.0, tint: "#488b61" },
      { y: 11.0, w: 7.15, h: 1.24, d: 3.58, tint: "#b85c43" },
      { y: 12.18, w: 6.32, h: 1.16, d: 3.18, tint: "#48749e" },
      { y: 13.28, w: 5.5, h: 1.08, d: 2.78, tint: "#9c4767" },
      { y: 14.3, w: 4.72, h: 0.98, d: 2.4, tint: "#3f877f" },
      { y: 15.22, w: 3.96, h: 0.9, d: 2.04, tint: "#c47d3b" },
    ],
    []
  );

  const wallStripes = useMemo(() => {
    const items: { x: number; red: boolean }[] = [];
    for (let i = -32; i <= 32; i++) {
      if (Math.abs(i) <= 4) continue;
      items.push({ x: i * 1.15, red: i % 2 === 0 });
    }
    return items;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = journeyRuntime.progress;

    // Sky lanterns + glowing bloom halos
    if (lanternMeshRef.current && haloMeshRef.current && p < 2.2) {
      lanternMeshRef.current.visible = true;
      haloMeshRef.current.visible = true;
      for (let i = 0; i < LANTERN_COUNT; i++) {
        const s = lanternSeeds[i];
        const rise = reducedMotion ? 0 : (t * s.speed + s.phase) % 19;
        const lx = s.x + (reducedMotion ? 0 : Math.sin(t * 0.5 + s.phase) * 0.65);
        const ly = s.yBase + rise;
        dummy.position.set(lx, ly, s.z);
        dummy.rotation.set(0, t * 0.2 + s.phase, Math.sin(t * 0.6 + s.phase) * 0.05);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        lanternMeshRef.current.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s.scale * 2.5);
        dummy.updateMatrix();
        haloMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      lanternMeshRef.current.instanceMatrix.needsUpdate = true;
      haloMeshRef.current.instanceMatrix.needsUpdate = true;
    } else if (lanternMeshRef.current && haloMeshRef.current) {
      lanternMeshRef.current.visible = false;
      haloMeshRef.current.visible = false;
    }

    // Drifting celebration petals
    if (petalMeshRef.current && p < 3.0) {
      petalMeshRef.current.visible = true;
      for (let i = 0; i < PETAL_COUNT; i++) {
        const s = petalSeeds[i];
        const fall = reducedMotion ? s.y : 15 - ((t * s.speed + s.sway) % 14);
        dummy.position.set(
          s.x + Math.sin(t * 0.8 + s.sway) * 0.9,
          Math.max(0.18, fall),
          s.z
        );
        dummy.rotation.set(t * 1.4 + s.sway, t * 0.9, s.sway);
        dummy.scale.set(0.13, 0.025, 0.085);
        dummy.updateMatrix();
        petalMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      petalMeshRef.current.instanceMatrix.needsUpdate = true;
    } else if (petalMeshRef.current) {
      petalMeshRef.current.visible = false;
    }

    // Golden floating dust motes
    if (dustMeshRef.current && p < 3.2) {
      dustMeshRef.current.visible = true;
      for (let i = 0; i < DUST_COUNT; i++) {
        const d = dustSeeds[i];
        dummy.position.set(
          d.x + Math.sin(t * 0.4 + d.phase) * 0.4,
          d.y + Math.cos(t * 0.35 + d.phase) * 0.35,
          d.z
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.06);
        dummy.updateMatrix();
        dustMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      dustMeshRef.current.instanceMatrix.needsUpdate = true;
    } else if (dustMeshRef.current) {
      dustMeshRef.current.visible = false;
    }

    if (gopuramGroupRef.current) {
      gopuramGroupRef.current.visible = p < 4.5;
    }
  });

  return (
    <group>
      {/* Stars */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.24} color="#fff7df" transparent opacity={0.88} />
      </points>

      {/* Instanced glowing paper lanterns + bloom halos */}
      <instancedMesh
        ref={lanternMeshRef}
        frustumCulled={false}
        args={[undefined, undefined, LANTERN_COUNT]}
      >
        <cylinderGeometry args={[0.46, 0.28, 0.88, 12]} />
        <meshStandardMaterial
          color="#ffc26b"
          emissive="#ff8b24"
          emissiveIntensity={1.85}
          roughness={0.42}
        />
      </instancedMesh>
      <instancedMesh
        ref={haloMeshRef}
        frustumCulled={false}
        args={[undefined, undefined, LANTERN_COUNT]}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={softGlow}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>

      {/* Volumetric-feel Sky Clouds */}
      <group>
        {cloudPositions.map(([x, y, z, s], idx) => (
          <group key={idx} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.72, 12, 12]} />
              <meshStandardMaterial color="#f6f2eb" roughness={1} transparent opacity={0.82} />
            </mesh>
            <mesh position={[0.62, -0.08, 0.12]}>
              <sphereGeometry args={[0.56, 12, 12]} />
              <meshStandardMaterial color="#efeae1" roughness={1} transparent opacity={0.76} />
            </mesh>
            <mesh position={[-0.58, -0.1, -0.08]}>
              <sphereGeometry args={[0.54, 12, 12]} />
              <meshStandardMaterial color="#efeae1" roughness={1} transparent opacity={0.76} />
            </mesh>
            <mesh position={[0.15, 0.28, -0.1]}>
              <sphereGeometry args={[0.48, 10, 10]} />
              <meshStandardMaterial color="#fbf8f2" roughness={1} transparent opacity={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === ULTRA-DETAILED GOPURAM & FORECOURT === */}
      <group ref={gopuramGroupRef}>
        {/* Sandy red forecourt earth */}
        <mesh position={[0, -0.06, 25]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[105, 44]} />
          <meshStandardMaterial color="#8f6140" roughness={0.96} />
        </mesh>

        {/* Textured Granite Stone Walkway */}
        <mesh position={[0, 0.01, 24.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.8, 35]} />
          <meshStandardMaterial
            map={graniteTile.map}
            bumpMap={graniteTile.bump}
            bumpScale={0.04}
            roughness={0.82}
          />
        </mesh>

        {/* Red & white striped temple compound wall with stone coping */}
        {wallStripes.map((s, idx) => (
          <mesh key={idx} position={[s.x, 1.9, 10.2]}>
            <boxGeometry args={[1.12, 3.8, 0.72]} />
            <meshStandardMaterial
              color={s.red ? "#a32726" : "#f1eadc"}
              roughness={0.82}
            />
          </mesh>
        ))}
        <mesh position={[-22, 3.9, 10.2]}>
          <boxGeometry args={[32, 0.24, 0.92]} />
          <meshStandardMaterial
            map={carvedStone.map}
            bumpMap={carvedStone.bump}
            bumpScale={0.03}
            roughness={0.85}
          />
        </mesh>
        <mesh position={[22, 3.9, 10.2]}>
          <boxGeometry args={[32, 0.24, 0.92]} />
          <meshStandardMaterial
            map={carvedStone.map}
            bumpMap={carvedStone.bump}
            bumpScale={0.03}
            roughness={0.85}
          />
        </mesh>

        {/* Distant Background Secondary Gopurams & Golden Vimana */}
        {[-16.5, 17.5].map((gx, idx) => (
          <group key={idx} position={[gx, 0, 2]} scale={0.62}>
            {[0, 1, 2, 3, 4].map((t) => (
              <mesh key={t} position={[0, 5.5 + t * 1.35, 0]}>
                <boxGeometry args={[7.2 - t * 0.9, 1.3, 3.6 - t * 0.45]} />
                <meshStandardMaterial
                  map={gopuramSculpt.map}
                  color={t % 2 === 0 ? "#7a9fa2" : "#b87a8d"}
                  roughness={0.82}
                />
              </mesh>
            ))}
          </group>
        ))}
        <group position={[7.2, 0, 3]}>
          <mesh position={[0, 4.6, 0]}>
            <cylinderGeometry args={[1.2, 1.5, 2.2, 12]} />
            <meshStandardMaterial color="#837668" roughness={0.8} />
          </mesh>
          <mesh position={[0, 6.1, 0]}>
            <sphereGeometry args={[1.25, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#e0b24e" metalness={0.75} roughness={0.28} />
          </mesh>
          <KalasamFinial position={[0, 7.3, 0]} />
        </group>

        {/* === MAIN SCULPTED GOPURAM AT (0, 0, 10) === */}
        <group position={[0, 0, 10]}>
          {/* Stepped Adhishthana Stone Base + Flanking Dvarapala Bastions */}
          <mesh position={[-3.95, 0.45, 0]}>
            <boxGeometry args={[4.4, 0.9, 6.2]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.05}
              roughness={0.85}
            />
          </mesh>
          <mesh position={[3.95, 0.45, 0]}>
            <boxGeometry args={[4.4, 0.9, 6.2]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.05}
              roughness={0.85}
            />
          </mesh>

          {/* Main Stone Bastions */}
          {[-3.9, 3.9].map((bx, bIdx) => (
            <group key={bIdx} position={[bx, 2.55, 0]}>
              <mesh>
                <boxGeometry args={[4.1, 3.6, 5.7]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.06}
                  roughness={0.84}
                />
              </mesh>
              {/* Carved wall pilasters on front face */}
              {[-1.3, -0.45, 0.45, 1.3].map((px) => (
                <mesh key={px} position={[px, 0, 2.9]}>
                  <boxGeometry args={[0.28, 3.35, 0.2]} />
                  <meshStandardMaterial color="#807466" roughness={0.8} />
                </mesh>
              ))}
              {/* Cornice molding */}
              <mesh position={[0, 1.88, 0]}>
                <boxGeometry args={[4.45, 0.36, 6.05]} />
                <meshStandardMaterial color="#918577" roughness={0.78} />
              </mesh>
            </group>
          ))}

          {/* Central Entrance Lintel & Pediment */}
          <mesh position={[0, 4.15, 0]}>
            <boxGeometry args={[4.0, 1.05, 5.7]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.05}
              roughness={0.84}
            />
          </mesh>

          {/* Marigold & Jasmine Toranam Garland across Gopuram doorway */}
          <mesh position={[0, 3.55, 2.9]}>
            <boxGeometry args={[3.55, 0.32, 0.16]} />
            <meshStandardMaterial color="#e88a1e" roughness={0.68} />
          </mesh>
          {[-1.4, -0.7, 0, 0.7, 1.4].map((tx, idx) => (
            <mesh key={idx} position={[tx, 3.22, 2.92]}>
              <coneGeometry args={[0.14, 0.48, 6]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? "#f2a629" : "#d93c4b"}
                roughness={0.65}
              />
            </mesh>
          ))}

          {/* Entrance Stone Steps & Lion Guardian Pedestals */}
          {[0, 1, 2].map((st) => (
            <mesh key={st} position={[0, 0.14 + st * 0.14, 3.6 - st * 0.35]}>
              <boxGeometry args={[4.2 - st * 0.2, 0.14, 0.45]} />
              <meshStandardMaterial
                map={graniteTile.map}
                bumpMap={graniteTile.bump}
                bumpScale={0.03}
                roughness={0.85}
              />
            </mesh>
          ))}

          {[-2.45, 2.45].map((gx) => (
            <group key={gx} position={[gx, 0, 3.45]}>
              <mesh position={[0, 0.45, 0]}>
                <boxGeometry args={[1.1, 0.9, 1.25]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.04}
                  roughness={0.82}
                />
              </mesh>
              {/* Sculpted Yali/Lion Guardian */}
              <mesh position={[0, 1.22, 0]}>
                <boxGeometry args={[0.62, 0.72, 0.78]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.05}
                  roughness={0.78}
                />
              </mesh>
              <mesh position={[0, 1.72, 0.12]}>
                <sphereGeometry args={[0.28, 10, 10]} />
                <meshStandardMaterial color="#877a6b" roughness={0.78} />
              </mesh>
            </group>
          ))}

          {/* 9 Sculpted Polychrome Tiers (Talas) */}
          {gopuramTiers.map((tier, idx) => (
            <group key={idx} position={[0, tier.y, 0]}>
              {/* Main sculpted core */}
              <mesh>
                <boxGeometry args={[tier.w, tier.h, tier.d]} />
                <meshStandardMaterial
                  map={gopuramSculpt.map}
                  bumpMap={gopuramSculpt.bump}
                  bumpScale={0.08}
                  color={tier.tint}
                  roughness={0.74}
                />
              </mesh>

              {/* Central Bhadra Projection with Gopura-Dvara Window */}
              <mesh position={[0, 0.04, tier.d * 0.5 + 0.12]}>
                <boxGeometry args={[tier.w * 0.24, tier.h * 0.86, 0.36]} />
                <meshStandardMaterial
                  map={gopuramSculpt.map}
                  bumpMap={gopuramSculpt.bump}
                  bumpScale={0.06}
                  roughness={0.7}
                />
              </mesh>
              <mesh position={[0, 0.02, tier.d * 0.5 + 0.31]}>
                <boxGeometry args={[tier.w * 0.11, tier.h * 0.52, 0.08]} />
                <meshStandardMaterial color="#1f1715" roughness={0.9} />
              </mesh>
              <mesh position={[0, tier.h * 0.34, tier.d * 0.5 + 0.32]}>
                <coneGeometry args={[tier.w * 0.09, tier.h * 0.25, 4]} />
                <meshStandardMaterial color="#dfb053" metalness={0.4} roughness={0.5} />
              </mesh>

              {/* Flanking Karnakuta corner mini-shrines */}
              {[-0.43, 0.43].map((frac, kIdx) => (
                <group
                  key={kIdx}
                  position={[frac * tier.w, 0.08, tier.d * 0.5 + 0.06]}
                >
                  <mesh>
                    <boxGeometry args={[tier.w * 0.14, tier.h * 0.72, 0.28]} />
                    <meshStandardMaterial color="#d8c8ae" roughness={0.75} />
                  </mesh>
                  <mesh position={[0, tier.h * 0.44, 0]}>
                    <coneGeometry args={[tier.w * 0.09, tier.h * 0.3, 4]} />
                    <meshStandardMaterial color={tier.tint} roughness={0.72} />
                  </mesh>
                </group>
              ))}

              {/* Overhanging Kapota Cornice */}
              <mesh position={[0, -tier.h * 0.46, 0]}>
                <boxGeometry args={[tier.w + 0.42, 0.18, tier.d + 0.42]} />
                <meshStandardMaterial color="#e4d6be" roughness={0.78} />
              </mesh>
            </group>
          ))}

          {/* Curved Sala Shikhara Barrel Roof + Gable Nasikas */}
          <group position={[0, 16.05, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.92, 0.92, 4.05, 16]} />
              <meshStandardMaterial color="#9e3943" roughness={0.62} />
            </mesh>
            <mesh position={[0, -0.42, 0]}>
              <boxGeometry args={[4.2, 0.28, 2.05]} />
              <meshStandardMaterial color="#dfd0b8" roughness={0.75} />
            </mesh>
            {/* Left & Right Arched Kudu Gable Plates */}
            {[-2.04, 2.04].map((gx) => (
              <mesh key={gx} position={[gx, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
                <circleGeometry args={[1.05, 16]} />
                <meshStandardMaterial color="#e3b659" metalness={0.5} roughness={0.4} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>

          {/* 9 Golden Kalasams on the Crest */}
          {[-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6].map((kx, kIdx) => (
            <KalasamFinial key={kIdx} position={[kx, 17.0, 0]} />
          ))}
        </group>

        {/* Detailed Coconut Palms & Tropical Foliage */}
        <DetailedPalmTree position={[-11.5, 0, 18.5]} scale={1.15} lean={0.08} />
        <DetailedPalmTree position={[-15.5, 0, 27]} scale={1.32} lean={0.12} />
        <DetailedPalmTree position={[-9.5, 0, 12.2]} scale={1.02} lean={0.05} />
        <DetailedPalmTree position={[11.8, 0, 18.5]} scale={1.18} lean={-0.08} />
        <DetailedPalmTree position={[15.8, 0, 27.5]} scale={1.34} lean={-0.11} />
        <DetailedPalmTree position={[9.6, 0, 12.2]} scale={1.04} lean={-0.06} />

        {/* Lush Tropical Canopy behind walls */}
        {[-20, -14, 14, 20].map((tx, idx) => (
          <group key={idx} position={[tx, 3.8, 8.2]}>
            <mesh>
              <dodecahedronGeometry args={[2.6, 1]} />
              <meshStandardMaterial color="#2a5730" roughness={0.9} />
            </mesh>
            <mesh position={[1.3, -0.5, 0.4]}>
              <dodecahedronGeometry args={[1.9, 1]} />
              <meshStandardMaterial color="#346839" roughness={0.88} />
            </mesh>
          </group>
        ))}

        {/* Flowering Frangipani / Bougainvillea Bushes along Pathway */}
        {[-3.6, 3.6].map((bx) =>
          [16, 20.5, 25, 29.5].map((bz) => (
            <group key={`${bx}-${bz}`} position={[bx, 0.65, bz]}>
              <mesh>
                <dodecahedronGeometry args={[0.85, 1]} />
                <meshStandardMaterial color="#2e5e32" roughness={0.88} />
              </mesh>
              <mesh position={[0.25, 0.42, 0.2]}>
                <sphereGeometry args={[0.16, 7, 7]} />
                <meshStandardMaterial color="#e85c84" roughness={0.58} />
              </mesh>
              <mesh position={[-0.24, 0.35, -0.1]}>
                <sphereGeometry args={[0.14, 7, 7]} />
                <meshStandardMaterial color="#f58ba9" roughness={0.58} />
              </mesh>
              <mesh position={[0.05, 0.52, -0.22]}>
                <sphereGeometry args={[0.13, 7, 7]} />
                <meshStandardMaterial color="#ef6f94" roughness={0.58} />
              </mesh>
            </group>
          ))
        )}

        {/* Instanced Drifting Petals & Golden Dust Motes */}
        <instancedMesh
          ref={petalMeshRef}
          frustumCulled={false}
          args={[undefined, undefined, PETAL_COUNT]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#f08724" roughness={0.55} />
        </instancedMesh>
        <instancedMesh
          ref={dustMeshRef}
          frustumCulled={false}
          args={[undefined, undefined, DUST_COUNT]}
        >
          <sphereGeometry args={[1, 6, 6]} />
          <meshBasicMaterial color="#ffe5a3" transparent opacity={0.65} />
        </instancedMesh>
      </group>
    </group>
  );
}
