"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { STORY_MOMENTS, StoryMoment, WEDDING_TIME } from "@/data/weddingData";
import { journeyRuntime } from "@/lib/journeyStore";
import {
  getCarvedStoneTextures,
  getGopuramSculptureTextures,
  getGraniteTileTextures,
  getSoftGlowTexture,
} from "@/lib/proceduralTextures";

function createStoryTexture(moment: StoryMoment): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, moment.palette[0]);
  grad.addColorStop(0.65, moment.palette[1]);
  grad.addColorStop(1, moment.palette[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  ctx.fillStyle = "rgba(255, 245, 224, 0.24)";
  if (moment.motif === "temple") {
    for (let t = 0; t < 5; t++) {
      const w = 190 - t * 28;
      ctx.fillRect(256 - w / 2, 340 - t * 34, w, 30);
    }
  } else if (moment.motif === "coffee") {
    ctx.beginPath();
    ctx.arc(256, 290, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(70, 35, 16, 0.45)";
    ctx.beginPath();
    ctx.arc(256, 290, 62, 0, Math.PI * 2);
    ctx.fill();
  } else if (moment.motif === "sea") {
    ctx.beginPath();
    ctx.arc(256, 220, 75, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(40, 340, 432, 16);
    ctx.fillRect(70, 376, 372, 12);
  } else if (moment.motif === "ring") {
    ctx.strokeStyle = "rgba(255, 232, 172, 0.85)";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(236, 265, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(282, 265, 58, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    for (let l = -2; l <= 2; l++) {
      ctx.beginPath();
      ctx.arc(256 + l * 65, 290 + Math.abs(l) * 14, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = "#f1d38a";
  ctx.lineWidth = 8;
  ctx.strokeRect(22, 22, 468, 596);

  ctx.fillStyle = "#2b1610";
  ctx.fillRect(26, 468, 460, 146);

  ctx.textAlign = "center";
  ctx.fillStyle = "#e6c373";
  ctx.font = "600 20px Georgia, serif";
  ctx.fillText(moment.year.toUpperCase(), 256, 514);

  ctx.fillStyle = "#fbf2e2";
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillText(moment.title, 256, 560);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMedallionTexture(
  label: string,
  main: string,
  sub: string,
  revealed: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 330;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 256, 330);

  // Pointed Mughal/South-Indian temple arch silhouette
  ctx.beginPath();
  ctx.moveTo(128, 12);
  ctx.quadraticCurveTo(234, 65, 240, 118);
  ctx.lineTo(240, 314);
  ctx.lineTo(16, 314);
  ctx.lineTo(16, 118);
  ctx.quadraticCurveTo(22, 65, 128, 12);
  ctx.closePath();

  ctx.fillStyle = revealed ? "#701a28" : "#28181f";
  ctx.fill();

  ctx.strokeStyle = revealed ? "#f2d384" : "#6c5942";
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.textAlign = "center";
  if (revealed) {
    // Lotus mark
    ctx.fillStyle = "#f2d384";
    ctx.beginPath();
    ctx.arc(128, 58, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e8c46e";
    ctx.font = "600 18px Georgia, serif";
    ctx.fillText(label, 128, 102);

    ctx.fillStyle = "#fdf4e4";
    ctx.font = "bold 66px Georgia, serif";
    ctx.fillText(main, 128, 194);

    ctx.fillStyle = "#edd39b";
    ctx.font = "italic 23px Georgia, serif";
    ctx.fillText(sub, 128, 254);
  } else {
    ctx.fillStyle = "#967e5d";
    ctx.font = "italic 22px Georgia, serif";
    ctx.fillText("Light wick", 128, 168);
    ctx.fillText("to reveal", 128, 198);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface Props {
  reducedMotion: boolean;
  litWicks: boolean[];
  onLightWick: (index: number) => void;
  onOpenGallery: (momentIndex: number) => void;
  customImages?: Record<string, string>;
}

export function CourtyardStoryAndMuhurtham({
  reducedMotion,
  litWicks,
  onLightWick,
  onOpenGallery,
  customImages = {},
}: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const frameRefs = useRef<(THREE.Group | null)[]>([]);
  const swayState = useRef(STORY_MOMENTS.map(() => ({ angle: 0, vel: 0 })));
  const wickFlameRefs = useRef<(THREE.Group | null)[]>([]);

  const graniteTile = useMemo(() => getGraniteTileTextures(), []);
  const carvedStone = useMemo(() => getCarvedStoneTextures(), []);
  const gopuramSculpt = useMemo(() => getGopuramSculptureTextures(), []);
  const softGlow = useMemo(() => getSoftGlowTexture(), []);

  const storyTextures = useMemo(
    () => STORY_MOMENTS.map((m) => createStoryTexture(m)),
    []
  );

  const [customStoryTex, setCustomStoryTex] = useState<Record<number, THREE.Texture>>({});

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const loaded: THREE.Texture[] = [];

    STORY_MOMENTS.forEach((_, idx) => {
      const url = customImages[`story-${idx + 1}`];
      if (!url) return;
      loader.load(url, (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        loaded.push(tex);
        setCustomStoryTex((prev) => ({ ...prev, [idx]: tex }));
      });
    });

    return () => {
      cancelled = true;
      loaded.forEach((t) => t.dispose());
    };
  }, [customImages]);

  const medallionTextures = useMemo(
    () =>
      WEDDING_TIME.medallions.map((m, idx) =>
        createMedallionTexture(m.label, m.main, m.sub, litWicks[idx])
      ),
    [litWicks]
  );

  useEffect(() => {
    return () => {
      storyTextures.forEach((t) => t.dispose());
    };
  }, [storyTextures]);

  useEffect(() => {
    return () => {
      medallionTextures.forEach((t) => t.dispose());
    };
  }, [medallionTextures]);

  const wickPositions = useMemo<[number, number, number][]>(
    () =>
      [0, 1, 2, 3, 4].map((i) => {
        const a = -Math.PI * 0.78 + (i / 4) * Math.PI * 1.56;
        return [Math.sin(a) * 0.4, 1.42, Math.cos(a) * 0.4];
      }),
    []
  );

  const medallionPositions = useMemo<[number, number, number][]>(
    () => [
      [-1.75, 3.6, -45.6],
      [0, 3.82, -45.6],
      [1.75, 3.6, -45.6],
      [-0.92, 2.38, -45.6],
      [0.92, 2.38, -45.6],
    ],
    []
  );

  const colonnadeZs = useMemo(() => {
    const arr: number[] = [];
    for (let z = -22; z >= -124; z -= 6) arr.push(z);
    return arr;
  }, []);

  const autoLitTriggered = useRef(false);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.06);
    const p = journeyRuntime.progress;

    if (groupRef.current) {
      groupRef.current.visible = p >= 3.2;
    }

    const t = clock.getElapsedTime();
    STORY_MOMENTS.forEach((_, idx) => {
      const s = swayState.current[idx];
      s.vel += (-14 * s.angle - 2.6 * s.vel) * delta;
      s.angle += s.vel * delta;
      const grp = frameRefs.current[idx];
      if (grp) {
        const gentle = reducedMotion ? 0 : Math.sin(t * 1.1 + idx) * 0.025;
        grp.rotation.z = s.angle + gentle;
      }
    });

    if (p > 5.65 && p < 6.3 && !autoLitTriggered.current) {
      const targetLit = Math.min(5, Math.floor((p - 5.45) * 10));
      for (let i = 0; i < targetLit; i++) {
        if (!litWicks[i]) onLightWick(i);
      }
      if (targetLit >= 5) autoLitTriggered.current = true;
    }

    wickFlameRefs.current.forEach((flame, idx) => {
      if (flame && litWicks[idx]) {
        const flicker = reducedMotion ? 1 : 0.9 + Math.sin(t * 12 + idx * 1.7) * 0.14;
        flame.scale.set(1, flicker, 1);
      }
    });
  });

  const litCount = litWicks.filter(Boolean).length;

  return (
    <group ref={groupRef}>
      {/* Textured Granite Courtyard Paving (z = -20 to -136) */}
      <mesh position={[0, -0.02, -78]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 118]} />
        <meshStandardMaterial
          map={graniteTile.map}
          bumpMap={graniteTile.bump}
          bumpScale={0.045}
          roughness={0.78}
        />
      </mesh>

      {/* Sculpted Colonnade Mandapam Perimeter */}
      {colonnadeZs.map((cz) => (
        <group key={cz}>
          {[-11, 11].map((cx) => (
            <group key={`${cx}-${cz}`} position={[cx, 0, cz]}>
              <mesh position={[0, 0.35, 0]}>
                <boxGeometry args={[1.05, 0.7, 1.05]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.04}
                  roughness={0.86}
                />
              </mesh>
              <mesh position={[0, 2.25, 0]}>
                <boxGeometry args={[0.72, 3.2, 0.72]} />
                <meshStandardMaterial
                  map={carvedStone.map}
                  bumpMap={carvedStone.bump}
                  bumpScale={0.05}
                  roughness={0.85}
                />
              </mesh>
              <mesh position={[0, 4.1, 0]}>
                <boxGeometry args={[1.18, 0.52, 0.9]} />
                <meshStandardMaterial color="#4e443b" roughness={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <mesh position={[-11.8, 4.55, -75]}>
        <boxGeometry args={[2.3, 0.55, 114]} />
        <meshStandardMaterial color="#312b27" roughness={0.9} />
      </mesh>
      <mesh position={[11.8, 4.55, -75]}>
        <boxGeometry args={[2.3, 0.55, 114]} />
        <meshStandardMaterial color="#312b27" roughness={0.9} />
      </mesh>

      {/* Monumental Distant North Gopuram on the Horizon */}
      <group position={[0, 0, -134]} scale={1.15}>
        {[0, 1, 2, 3, 4, 5].map((t) => (
          <mesh key={t} position={[0, 3.2 + t * 1.45, 0]}>
            <boxGeometry args={[9.2 - t * 1.05, 1.4, 4.2 - t * 0.45]} />
            <meshStandardMaterial
              map={gopuramSculpt.map}
              bumpMap={gopuramSculpt.bump}
              bumpScale={0.06}
              color={t % 2 === 0 ? "#487f7c" : "#8f445d"}
              roughness={0.8}
            />
          </mesh>
        ))}
      </group>

      {/* === CHAPTER 6: OUR STORY (Hanging Garland & Brass Photo Frames) === */}
      <group position={[0, 0, -29.5]}>
        <mesh position={[0, 4.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 12.6, 10]} />
          <meshStandardMaterial color="#e88a24" roughness={0.72} />
        </mesh>

        {STORY_MOMENTS.map((m, idx) => {
          const x = (idx - 2) * 2.25;
          return (
            <group
              key={m.id}
              ref={(el) => {
                frameRefs.current[idx] = el;
              }}
              position={[x, 3.05, 0]}
              onPointerEnter={() => {
                swayState.current[idx].vel += 1.9;
              }}
              onPointerDown={() => {
                swayState.current[idx].vel -= 2.4;
              }}
              onClick={(e) => {
                e.stopPropagation();
                onOpenGallery(idx);
              }}
            >
              <mesh position={[0, 0.95, 0]}>
                <cylinderGeometry args={[0.016, 0.016, 0.9, 6]} />
                <meshStandardMaterial color="#d8ab4c" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0, -0.03]}>
                <boxGeometry args={[1.58, 1.94, 0.07]} />
                <meshStandardMaterial color="#d9a440" metalness={0.82} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0, 0.02]}>
                <planeGeometry args={[1.38, 1.72]} />
                <meshStandardMaterial
                  map={customStoryTex[idx] ?? storyTextures[idx]}
                  roughness={0.55}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* === CHAPTER 7: MUHURTHAM (5-Wick Kuthuvilakku & Date Medallions) === */}
      <group position={[0, 0, -45.5]}>
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.15, 1.48, 36]} />
          <meshBasicMaterial color="#ecc46d" transparent opacity={0.55} />
        </mesh>

        {/* Tiered Brass Kuthuvilakku Pedestal */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.56, 0.68, 0.16, 20]} />
          <meshStandardMaterial color="#d69f3c" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.34, 0.5, 0.16, 20]} />
          <meshStandardMaterial color="#e0aa45" metalness={0.86} roughness={0.2} />
        </mesh>
        {/* Turned Stem */}
        <mesh position={[0, 0.78, 0]}>
          <cylinderGeometry args={[0.085, 0.15, 0.96, 14]} />
          <meshStandardMaterial color="#e2ae48" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <sphereGeometry args={[0.15, 12, 12]} />
          <meshStandardMaterial color="#e9ba56" metalness={0.88} roughness={0.18} />
        </mesh>
        {/* Deep Brass Oil Bowl */}
        <mesh position={[0, 1.32, 0]}>
          <cylinderGeometry args={[0.48, 0.18, 0.22, 20]} />
          <meshStandardMaterial color="#e5b34c" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Kalasam Crest */}
        <mesh position={[0, 1.72, 0]}>
          <coneGeometry args={[0.13, 0.55, 12]} />
          <meshStandardMaterial color="#eed072" metalness={0.88} roughness={0.18} />
        </mesh>

        {wickPositions.map((pos, idx) => (
          <group
            key={idx}
            position={pos}
            onPointerEnter={() => onLightWick(idx)}
            onClick={(e) => {
              e.stopPropagation();
              onLightWick(idx);
            }}
          >
            <mesh>
              <sphereGeometry args={[0.18, 8, 8]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <cylinderGeometry args={[0.025, 0.03, 0.08, 6]} />
              <meshStandardMaterial color="#423225" />
            </mesh>
            {litWicks[idx] && (
              <group
                ref={(el) => {
                  wickFlameRefs.current[idx] = el;
                }}
                position={[0, 0.11, 0]}
              >
                <mesh>
                  <coneGeometry args={[0.06, 0.24, 8]} />
                  <meshBasicMaterial color="#ffe085" />
                </mesh>
                <mesh>
                  <planeGeometry args={[0.75, 0.75]} />
                  <meshBasicMaterial
                    map={softGlow}
                    transparent
                    opacity={0.75}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                  />
                </mesh>
              </group>
            )}
          </group>
        ))}

        <pointLight
          position={[0, 1.95, 0.6]}
          intensity={1.5 + litCount * 2.4}
          distance={16}
          color="#ffbd5e"
        />

        {medallionPositions.map((pos, idx) => (
          <mesh
            key={idx}
            position={[pos[0], pos[1], pos[2] + 45.5]}
            onClick={(e) => {
              e.stopPropagation();
              onLightWick(idx);
            }}
          >
            <planeGeometry args={[1.28, 1.65]} />
            <meshStandardMaterial
              map={medallionTextures[idx]}
              transparent
              alphaTest={0.2}
              roughness={0.42}
              emissive={litWicks[idx] ? "#571b16" : "#000000"}
              emissiveIntensity={0.4}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
