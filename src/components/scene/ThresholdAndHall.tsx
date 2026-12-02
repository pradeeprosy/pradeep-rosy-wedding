"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { journeyRuntime, mapRange } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";
import { COUPLE } from "@/data/weddingData";
import {
  getCarvedStoneTextures,
  getGraniteTileTextures,
  getPaintedCeilingTexture,
  getSoftGlowTexture,
  getTeakWoodTextures,
} from "@/lib/proceduralTextures";

function createKolamPoints(): {
  dots: [number, number][];
  strokes: [number, number][][];
} {
  // 5x5 diagonal pulli (dot) grid matching traditional South Indian sikku kolam
  const dots: [number, number][] = [];
  const step = 62;
  for (let gx = -2; gx <= 2; gx++) {
    for (let gy = -2; gy <= 2; gy++) {
      dots.push([256 + gx * step, 256 + gy * step]);
    }
  }

  const strokes: [number, number][][] = [];

  // 1. Outer braided sikku lotus ribbon weaving around the 5x5 dot grid
  const outer: [number, number][] = [];
  const outerSteps = 320;
  for (let i = 0; i <= outerSteps; i++) {
    const t = (i / outerSteps) * Math.PI * 2;
    const r = 166 + 34 * Math.cos(4 * t) + 14 * Math.cos(8 * t);
    outer.push([256 + r * Math.cos(t), 256 + r * Math.sin(t)]);
  }
  strokes.push(outer);

  // 2. Interlaced diagonal figure-8 infinity loops (4-fold symmetry)
  for (let arm = 0; arm < 2; arm++) {
    const angle = (arm * Math.PI) / 2 + Math.PI / 4;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const loop: [number, number][] = [];
    const loopSteps = 140;
    for (let i = 0; i <= loopSteps; i++) {
      const t = (i / loopSteps) * Math.PI * 2;
      const lx = 136 * Math.sin(t);
      const ly = 54 * Math.sin(2 * t);
      loop.push([
        256 + lx * cosA - ly * sinA,
        256 + lx * sinA + ly * cosA,
      ]);
    }
    strokes.push(loop);
  }

  // 3. Inner sacred lotus star enclosing the center dot
  const inner: [number, number][] = [];
  const innerSteps = 160;
  for (let i = 0; i <= innerSteps; i++) {
    const t = (i / innerSteps) * Math.PI * 2;
    const r = 64 + 18 * Math.cos(4 * t + Math.PI);
    inner.push([256 + r * Math.cos(t), 256 + r * Math.sin(t)]);
  }
  strokes.push(inner);

  return { dots, strokes };
}

function createFamilyScrollTexture(side: "groom" | "bride"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 512, 768);
  grad.addColorStop(0, "#631724");
  grad.addColorStop(0.5, "#7b1f30");
  grad.addColorStop(1, "#4a101a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  ctx.strokeStyle = "#e6c36c";
  ctx.lineWidth = 10;
  ctx.strokeRect(26, 26, 460, 716);
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 428, 684);

  const info = side === "groom" ? COUPLE.groomFamily : COUPLE.brideFamily;
  const name = side === "groom" ? COUPLE.groom : COUPLE.bride;

  ctx.textAlign = "center";
  ctx.fillStyle = "#e8cb7d";
  ctx.font = "600 22px Georgia, serif";
  ctx.fillText(info.side.toUpperCase(), 256, 118);

  ctx.fillStyle = "#f9edd4";
  ctx.font = name.length > 10 ? "italic 48px Georgia, serif" : "italic 64px Georgia, serif";
  ctx.fillText(name, 256, 202);

  ctx.strokeStyle = "rgba(232,203,125,0.6)";
  ctx.beginPath();
  ctx.moveTo(130, 240);
  ctx.lineTo(382, 240);
  ctx.stroke();

  ctx.fillStyle = "#e3c57b";
  ctx.font = "22px Georgia, serif";
  ctx.fillText(info.heading, 256, 305);

  ctx.fillStyle = "#fdf4e3";
  ctx.font = "bold 25px Georgia, serif";
  wrapCanvasText(ctx, info.parents, 256, 365, 390, 36);

  if (info.lineage) {
    ctx.fillStyle = "#dec493";
    ctx.font = "italic 20px Georgia, serif";
    wrapCanvasText(ctx, info.lineage, 256, 510, 380, 30);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string | undefined,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  if (!text) return;
  const words = text.split(" ");
  let line = "";
  let currY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, x, currY);
      line = word;
      currY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, currY);
}

function BrassBell({
  bellRef,
  position,
  onRing,
}: {
  bellRef: React.RefObject<THREE.Group | null>;
  position: [number, number, number];
  onRing: () => void;
}) {
  return (
    <group
      ref={bellRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onRing();
      }}
      onPointerEnter={onRing}
    >
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.72, 8]} />
        <meshStandardMaterial color="#b98b34" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.7, 0]}>
        <torusGeometry args={[0.06, 0.02, 8, 12]} />
        <meshStandardMaterial color="#e0ac45" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.84, 0]}>
        <cylinderGeometry args={[0.1, 0.24, 0.28, 16]} />
        <meshStandardMaterial color="#e5b44e" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.99, 0]}>
        <cylinderGeometry args={[0.24, 0.3, 0.09, 16]} />
        <meshStandardMaterial color="#d9a13c" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.03, 0]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#c48a2b" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}

export function ThresholdAndHall({
  reducedMotion,
  onScrollInteraction,
}: {
  reducedMotion: boolean;
  onScrollInteraction?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const leftBellRef = useRef<THREE.Group>(null);
  const rightBellRef = useRef<THREE.Group>(null);
  const grazingLightRef = useRef<THREE.PointLight>(null);
  const palmLeavesRef = useRef<THREE.Group>(null);
  const leftScrollClothRef = useRef<THREE.Mesh>(null);
  const rightScrollClothRef = useRef<THREE.Mesh>(null);

  const bellState = useRef({ leftAngle: 0, leftVel: 0, rightAngle: 0, rightVel: 0 });
  const lastKolamDrawn = useRef(-1);

  const graniteTile = useMemo(() => getGraniteTileTextures(), []);
  const carvedStone = useMemo(() => getCarvedStoneTextures(), []);
  const teakWood = useMemo(() => getTeakWoodTextures(), []);
  const ceilingMural = useMemo(() => getPaintedCeilingTexture(), []);
  const softGlow = useMemo(() => getSoftGlowTexture(), []);

  const kolamData = useMemo(() => createKolamPoints(), []);
  const { kolamCanvas, kolamTexture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const tex = new THREE.CanvasTexture(canvas);
    return { kolamCanvas: canvas, kolamTexture: tex };
  }, []);

  const groomScrollTex = useMemo(() => createFamilyScrollTexture("groom"), []);
  const brideScrollTex = useMemo(() => createFamilyScrollTexture("bride"), []);

  useEffect(() => {
    return () => {
      kolamTexture.dispose();
      groomScrollTex.dispose();
      brideScrollTex.dispose();
    };
  }, [kolamTexture, groomScrollTex, brideScrollTex]);

  const drawKolamProgress = useCallback(
    (amount: number) => {
      const ctx = kolamCanvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, 512, 512);

      // Rice-flour pulli dots
      const dotAlpha = Math.min(1, 0.35 + amount * 0.65);
      ctx.fillStyle = `rgba(252, 247, 236, ${dotAlpha})`;
      for (const [dx, dy] of kolamData.dots) {
        ctx.beginPath();
        ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (amount > 0.01) {
        const totalPoints = kolamData.strokes.reduce((acc, s) => acc + s.length, 0);
        let budget = Math.floor(amount * totalPoints);

        ctx.save();
        ctx.strokeStyle = "rgba(255, 252, 242, 0.96)";
        ctx.shadowColor = "rgba(255, 245, 215, 0.55)";
        ctx.shadowBlur = 5;
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (const stroke of kolamData.strokes) {
          if (budget <= 1) break;
          const drawCount = Math.min(stroke.length, budget);
          ctx.beginPath();
          ctx.moveTo(stroke[0][0], stroke[0][1]);
          for (let i = 1; i < drawCount; i++) {
            ctx.lineTo(stroke[i][0], stroke[i][1]);
          }
          ctx.stroke();
          budget -= drawCount;
        }
        ctx.restore();
      }
      kolamTexture.needsUpdate = true;
    },
    [kolamCanvas, kolamData, kolamTexture]
  );

  useEffect(() => {
    drawKolamProgress(0.15);
  }, [drawKolamProgress]);

  const ringBell = useCallback((side: "left" | "right") => {
    if (side === "left") {
      bellState.current.leftVel += 2.8;
      templeAudio.playBellChime(587.33);
    } else {
      bellState.current.rightVel -= 2.8;
      templeAudio.playBellChime(659.25);
    }
  }, []);

  const pillarZs = useMemo(() => [6, 2, -2, -6, -10, -14, -18], []);
  const lampRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.06);
    const p = journeyRuntime.progress;

    if (groupRef.current) {
      groupRef.current.visible = p >= 0.4 && p < 5.5;
    }

    const scrollReveal = mapRange(p, 1.95, 2.55, 0.15, 1);
    journeyRuntime.scrollKolam = scrollReveal;
    const currentReveal = Math.max(scrollReveal, journeyRuntime.traceKolam);
    if (Math.abs(currentReveal - lastKolamDrawn.current) > 0.015) {
      drawKolamProgress(currentReveal);
      lastKolamDrawn.current = currentReveal;
    }

    const doorOpen = mapRange(p, 2.45, 2.95, 0, Math.PI * 0.48);
    if (leftDoorRef.current) leftDoorRef.current.rotation.y = -doorOpen;
    if (rightDoorRef.current) rightDoorRef.current.rotation.y = doorOpen;

    const bs = bellState.current;
    bs.leftVel += (-18 * bs.leftAngle - 2.3 * bs.leftVel) * delta;
    bs.leftAngle += bs.leftVel * delta;
    bs.rightVel += (-18 * bs.rightAngle - 2.3 * bs.rightVel) * delta;
    bs.rightAngle += bs.rightVel * delta;
    if (leftBellRef.current) leftBellRef.current.rotation.z = bs.leftAngle;
    if (rightBellRef.current) rightBellRef.current.rotation.z = bs.rightAngle;

    if (grazingLightRef.current) {
      const targetX = journeyRuntime.pointerNdcX * 4.0;
      const targetY = 2.6 + journeyRuntime.pointerNdcY * 1.25;
      const hallZ = mapRange(p, 3.0, 4.0, 4, -15);
      grazingLightRef.current.position.set(targetX, targetY, hallZ);
    }

    pillarZs.forEach((pz, idx) => {
      const lightAt = 3.02 + idx * 0.085;
      const lit = p >= lightAt;
      const grp = lampRefs.current[idx];
      if (grp) {
        grp.visible = lit;
        if (lit && !reducedMotion) {
          grp.scale.setScalar(0.92 + Math.sin(clock.getElapsedTime() * 8 + pz) * 0.12);
        }
      }
    });

    const leafSpread = mapRange(p, 3.45, 3.8, 0, 1);
    if (palmLeavesRef.current) {
      palmLeavesRef.current.children.forEach((child, idx) => {
        child.rotation.y = (idx - 2) * 0.19 * leafSpread;
      });
    }

    const baseUnfurl = mapRange(p, 3.55, 3.9, 0.15, 1);
    const totalUnfurl = Math.min(1, Math.max(baseUnfurl, journeyRuntime.scrollGestureBoost));
    if (leftScrollClothRef.current) {
      leftScrollClothRef.current.scale.y = totalUnfurl;
      leftScrollClothRef.current.position.y = 1.45 * (1 - totalUnfurl);
    }
    if (rightScrollClothRef.current) {
      rightScrollClothRef.current.scale.y = totalUnfurl;
      rightScrollClothRef.current.position.y = 1.45 * (1 - totalUnfurl);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Interactive Threshold Kolam cleanly placed on flat granite walkway in front of stone steps */}
      <mesh
        position={[0, 0.035, 15.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={() => {
          if (journeyRuntime.progress >= 1.8 && journeyRuntime.progress <= 2.95) {
            journeyRuntime.traceKolam = Math.min(1, journeyRuntime.traceKolam + 0.03);
          }
        }}
        onClick={() => {
          journeyRuntime.traceKolam = Math.min(1, journeyRuntime.traceKolam + 0.25);
        }}
      >
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial
          map={kolamTexture}
          transparent
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      <BrassBell
        bellRef={leftBellRef}
        position={[-1.25, 3.68, 11.4]}
        onRing={() => ringBell("left")}
      />
      <BrassBell
        bellRef={rightBellRef}
        position={[1.25, 3.68, 11.4]}
        onRing={() => ringBell("right")}
      />

      {/* Studded Teakwood Temple Doors */}
      <group ref={leftDoorRef} position={[-1.6, 1.85, 10.0]}>
        <mesh position={[0.8, 0, 0]}>
          <boxGeometry args={[1.58, 3.7, 0.22]} />
          <meshStandardMaterial map={teakWood.map} roughness={0.62} />
        </mesh>
        {[1.1, 0.35, -0.4, -1.15].map((sy, idx) =>
          [0.35, 0.8, 1.25].map((sx) => (
            <mesh key={`${idx}-${sx}`} position={[sx, sy, 0.13]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#dfa944" metalness={0.85} roughness={0.22} />
            </mesh>
          ))
        )}
      </group>

      <group ref={rightDoorRef} position={[1.6, 1.85, 10.0]}>
        <mesh position={[-0.8, 0, 0]}>
          <boxGeometry args={[1.58, 3.7, 0.22]} />
          <meshStandardMaterial map={teakWood.map} roughness={0.62} />
        </mesh>
        {[1.1, 0.35, -0.4, -1.15].map((sy, idx) =>
          [-0.35, -0.8, -1.25].map((sx) => (
            <mesh key={`${idx}-${sx}`} position={[sx, sy, 0.13]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#dfa944" metalness={0.85} roughness={0.22} />
            </mesh>
          ))
        )}
      </group>

      {/* Mandapam Granite Floor, Painted Ceiling & Carved Walls */}
      <mesh position={[0, 0, -4.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12.5, 30]} />
        <meshStandardMaterial
          map={graniteTile.map}
          bumpMap={graniteTile.bump}
          bumpScale={0.04}
          roughness={0.78}
        />
      </mesh>

      <mesh position={[0, 5.25, -4.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12.5, 30]} />
        <meshStandardMaterial map={ceilingMural} roughness={0.82} />
      </mesh>

      <mesh position={[-6.0, 2.62, -4.5]}>
        <boxGeometry args={[0.5, 5.25, 30]} />
        <meshStandardMaterial
          map={carvedStone.map}
          bumpMap={carvedStone.bump}
          bumpScale={0.05}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[6.0, 2.62, -4.5]}>
        <boxGeometry args={[0.5, 5.25, 30]} />
        <meshStandardMaterial
          map={carvedStone.map}
          bumpMap={carvedStone.bump}
          bumpScale={0.05}
          roughness={0.88}
        />
      </mesh>

      {/* Glowing Jali Lattice Windows & Bas-Relief Wall Panels */}
      {[4, -4, -12].map((wz) => (
        <group key={wz}>
          {/* Left glowing jali window */}
          <mesh position={[-5.7, 3.6, wz]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.1, 1.45]} />
            <meshBasicMaterial color="#fff3cf" />
          </mesh>
          {/* Right glowing jali window */}
          <mesh position={[5.7, 3.6, wz]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.1, 1.45]} />
            <meshBasicMaterial color="#fff3cf" />
          </mesh>
          {/* Bas-relief stone frieze along lower walls */}
          <mesh position={[-5.68, 1.45, wz]}>
            <boxGeometry args={[0.16, 1.55, 2.6]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.07}
              color="#8d99a6"
              roughness={0.75}
            />
          </mesh>
          <mesh position={[5.68, 1.45, wz]}>
            <boxGeometry args={[0.16, 1.55, 2.6]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.07}
              color="#8d99a6"
              roughness={0.75}
            />
          </mesh>
        </group>
      ))}

      {/* Sculpted Chola-Style Granite Pillars + Crossbeams + Aisle Lamps */}
      {pillarZs.map((pz, idx) => (
        <group key={pz}>
          {/* Overhead stone crossbeam */}
          <mesh position={[0, 4.95, pz]}>
            <boxGeometry args={[11.6, 0.45, 0.65]} />
            <meshStandardMaterial
              map={carvedStone.map}
              bumpMap={carvedStone.bump}
              bumpScale={0.04}
              roughness={0.85}
            />
          </mesh>

          {[-3.6, 3.6].map((px) => (
            <group key={`${px}-${pz}`} position={[px, 0, pz]}>
              {/* Stepped Chola Plinth */}
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[1.22, 0.5, 1.22]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.06}
                  roughness={0.84}
                />
              </mesh>
              <mesh position={[0, 0.68, 0]}>
                <boxGeometry args={[0.98, 0.36, 0.98]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.05}
                  roughness={0.84}
                />
              </mesh>
              {/* Lower square carved block */}
              <mesh position={[0, 1.35, 0]}>
                <boxGeometry args={[0.78, 1.0, 0.78]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.06}
                  roughness={0.82}
                />
              </mesh>
              {/* Fluted octagonal mid-shaft */}
              <mesh position={[0, 2.65, 0]}>
                <cylinderGeometry args={[0.34, 0.38, 1.65, 8]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.05}
                  roughness={0.8}
                />
              </mesh>
              {/* Upper square block + lotus necking */}
              <mesh position={[0, 3.85, 0]}>
                <boxGeometry args={[0.76, 0.75, 0.76]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.06}
                  roughness={0.82}
                />
              </mesh>
              {/* Flared Bracket Capital (Potika) */}
              <mesh position={[0, 4.5, 0]}>
                <boxGeometry args={[1.45, 0.48, 0.96]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.05}
                  roughness={0.82}
                />
              </mesh>
            </group>
          ))}

          {/* Floor Brass Oil Lamp with Glow Halo */}
          <group position={[-2.75, 0.04, pz]}>
            <mesh>
              <cylinderGeometry args={[0.16, 0.09, 0.08, 12]} />
              <meshStandardMaterial color="#b96b2e" roughness={0.65} />
            </mesh>
            <group
              ref={(el) => {
                lampRefs.current[idx] = el;
              }}
              position={[0, 0.14, 0]}
            >
              <mesh>
                <coneGeometry args={[0.055, 0.22, 8]} />
                <meshBasicMaterial color="#ffd778" />
              </mesh>
              <mesh>
                <planeGeometry args={[0.65, 0.65]} />
                <meshBasicMaterial
                  map={softGlow}
                  transparent
                  opacity={0.6}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            </group>
          </group>
        </group>
      ))}

      {/* Pointer-driven grazing warm light */}
      <pointLight
        ref={grazingLightRef}
        position={[0, 2.6, 0]}
        intensity={11}
        distance={15}
        color="#ffc970"
      />

      {/* Slanting diagonal light shafts from Jali windows */}
      {[4, -4, -12].map((bz) => (
        <mesh key={bz} position={[-3.2, 2.4, bz]} rotation={[0, 0, -0.58]}>
          <cylinderGeometry args={[0.45, 1.75, 5.8, 12, 1, true]} />
          <meshBasicMaterial
            color="#ffe5b5"
            transparent
            opacity={0.08}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Olai Chuvadi Palm-Leaf Invitation */}
      <group position={[0, 1.25, -14.8]} rotation={[-0.45, 0, 0]}>
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[2.15, 0.09, 0.68]} />
          <meshStandardMaterial map={teakWood.map} roughness={0.65} />
        </mesh>
        <group ref={palmLeavesRef}>
          {[0, 1, 2, 3, 4].map((idx) => (
            <mesh key={idx} position={[0, 0.03 + idx * 0.015, 0]}>
              <boxGeometry args={[1.92, 0.018, 0.44]} />
              <meshStandardMaterial color="#cfb076" roughness={0.75} />
            </mesh>
          ))}
        </group>
        <pointLight position={[0, 0.8, 0.4]} intensity={3} distance={4.5} color="#ffd084" />
      </group>

      {/* Twin Maroon Silk Family Scrolls */}
      <group
        position={[-2.15, 2.35, -16.8]}
        onClick={() => {
          journeyRuntime.scrollGestureBoost = Math.min(
            1,
            journeyRuntime.scrollGestureBoost + 0.35
          );
          onScrollInteraction?.();
        }}
      >
        <mesh position={[0, 1.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, 2.15, 12]} />
          <meshStandardMaterial color="#e0b050" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh ref={leftScrollClothRef}>
          <planeGeometry args={[1.78, 2.88]} />
          <meshStandardMaterial map={groomScrollTex} roughness={0.62} side={THREE.DoubleSide} />
        </mesh>
      </group>

      <group
        position={[2.15, 2.35, -16.8]}
        onClick={() => {
          journeyRuntime.scrollGestureBoost = Math.min(
            1,
            journeyRuntime.scrollGestureBoost + 0.35
          );
          onScrollInteraction?.();
        }}
      >
        <mesh position={[0, 1.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, 2.15, 12]} />
          <meshStandardMaterial color="#e0b050" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh ref={rightScrollClothRef}>
          <planeGeometry args={[1.78, 2.88]} />
          <meshStandardMaterial map={brideScrollTex} roughness={0.62} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
