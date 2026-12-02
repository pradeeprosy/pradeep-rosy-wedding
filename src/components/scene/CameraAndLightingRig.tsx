"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { journeyRuntime, mapRange } from "@/lib/journeyStore";
import { CELEBRATIONS } from "@/data/weddingData";

interface Pose {
  pos: THREE.Vector3;
  look: THREE.Vector3;
}

const KEYFRAMES: { t: number; pos: [number, number, number]; look: [number, number, number] }[] = [
  // -1: High in lantern sky
  { t: -1.0, pos: [0, 32, 34], look: [0, 33.5, 16] },
  // 0.0 -> 1.0: Gopuram arrival (wide framing)
  { t: 0.0, pos: [0, 5.2, 37], look: [0, 9.8, 10] },
  { t: 0.9, pos: [0, 5.8, 32], look: [0, 10.2, 10] },
  // 1.0 -> 2.0: Gopuram ascent upper tiers -> descend toward doorway
  { t: 1.45, pos: [0, 14.8, 24.5], look: [0, 14.5, 10] },
  { t: 1.95, pos: [0, 4.4, 21.5], look: [0, 2.4, 13.5] },
  // 2.0 -> 3.0: Threshold kolam (in front of stone steps) & doorway
  { t: 2.35, pos: [0, 3.6, 19.6], look: [0, 0.2, 15.6] },
  { t: 2.9, pos: [0, 2.7, 12.2], look: [0, 2.2, 2] },
  // 3.0 -> 4.0: Pillar hall, palm leaf & scrolls
  { t: 3.35, pos: [0, 2.6, 2], look: [0, 2.3, -12] },
  { t: 3.85, pos: [0, 2.5, -10.5], look: [0, 2.2, -18] },
  // 4.0 -> 5.0: Our story courtyard
  { t: 4.45, pos: [0, 2.8, -22.5], look: [0, 2.4, -29.5] },
  // 5.0 -> 6.0: Muhurtham dusk lamp
  { t: 5.45, pos: [0, 2.5, -39.5], look: [0, 1.9, -45.5] },
  // 6.0 -> 7.0: Celebrations night courtyard
  { t: 6.45, pos: [0, 3.2, -48], look: [0, 2.2, -58] },
  // 7.0 -> 8.0: Venue diorama
  { t: 7.45, pos: [-0.8, 3.1, -59], look: [1.3, 1.4, -64.5] },
  // 8.0 -> 9.0: Banana leaf feast
  { t: 8.45, pos: [0, 3.45, -73.2], look: [0, 0.85, -76.2] },
  // 9.0 -> 10.0: RSVP shrine
  { t: 9.45, pos: [0, 2.6, -83], look: [0, 2.1, -90] },
  // 10.0 -> 11.0: Shower your blessings temple tank
  { t: 10.45, pos: [0, 3.8, -96.5], look: [0, 0.8, -106] },
  // 11.0 -> 12.0: A thousand lamps finale (sweeping vista across courtyard & North Gopuram)
  { t: 11.2, pos: [0, 3.2, -111.5], look: [0, 0.8, -120] },
  { t: 11.65, pos: [0, 5.4, -111.0], look: [0, 1.4, -124] },
  { t: 12.0, pos: [0, 7.6, -110.5], look: [0, 2.2, -128] },
];

function sampleCameraPose(progress: number, aspect: number): Pose {
  const clamped = Math.max(-1, Math.min(12, progress));
  let a = KEYFRAMES[0];
  let b = KEYFRAMES[KEYFRAMES.length - 1];

  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (clamped >= KEYFRAMES[i].t && clamped <= KEYFRAMES[i + 1].t) {
      a = KEYFRAMES[i];
      b = KEYFRAMES[i + 1];
      break;
    }
  }

  const alpha =
    Math.abs(b.t - a.t) < 1e-5 ? 0 : (clamped - a.t) / (b.t - a.t);
  const eased = alpha * alpha * (3 - 2 * alpha);

  const pos = new THREE.Vector3().lerpVectors(
    new THREE.Vector3(...a.pos),
    new THREE.Vector3(...b.pos),
    eased
  );
  const look = new THREE.Vector3().lerpVectors(
    new THREE.Vector3(...a.look),
    new THREE.Vector3(...b.look),
    eased
  );

  // Portrait offset: pull back gently on narrow screens so towers/tables fit
  if (aspect < 0.95) {
    const portraitFactor = Math.min(1, (0.95 - aspect) / 0.45);
    pos.z += portraitFactor * 3.8;
    pos.y += portraitFactor * 0.6;
  }

  return { pos, look };
}

interface Props {
  activeCelebrationIndex: number;
  reducedMotion: boolean;
  onSceneReady: () => void;
  onDprChange: (dpr: number) => void;
}

export function CameraAndLightingRig({
  activeCelebrationIndex,
  reducedMotion,
  onSceneReady,
  onDprChange,
}: Props) {
  const { camera, size, scene } = useThree();
  const currentLook = useRef(new THREE.Vector3(0, 33.5, 16));
  const initialized = useRef(false);

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);

  // Adaptive DPR monitoring (sustained frame budget)
  const frameAccum = useRef(0);
  const frameCount = useRef(0);
  const currentDpr = useRef(1.5);

  const skyColors = useMemo(
    () => ({
      dawn: new THREE.Color("#29457d"),
      day: new THREE.Color("#4f7fc4"),
      dusk: new THREE.Color("#5a2d54"),
      night: new THREE.Color("#0b1024"),
    }),
    []
  );

  const fogColors = useMemo(
    () => ({
      dawn: new THREE.Color("#637ab0"),
      day: new THREE.Color("#9ab7db"),
      dusk: new THREE.Color("#8a4b5c"),
      night: new THREE.Color("#0e152e"),
    }),
    []
  );

  const tempSky = useMemo(() => new THREE.Color(), []);
  const tempFog = useMemo(() => new THREE.Color(), []);
  const tempTint = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    onSceneReady();
  }, [onSceneReady]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const p = journeyRuntime.progress;
    const aspect = size.width / Math.max(1, size.height);

    // 1. Camera pose + subtle pointer parallax
    const target = sampleCameraPose(p, aspect);
    const parallaxScale = reducedMotion ? 0.08 : 0.35;
    target.pos.x += journeyRuntime.pointerNdcX * parallaxScale;
    target.pos.y += journeyRuntime.pointerNdcY * (parallaxScale * 0.45);

    if (!initialized.current) {
      camera.position.copy(target.pos);
      currentLook.current.copy(target.look);
      initialized.current = true;
    } else {
      const damp = reducedMotion ? 1 : 1 - Math.exp(-5.5 * delta);
      camera.position.lerp(target.pos, damp);
      currentLook.current.lerp(target.look, damp);
    }
    camera.lookAt(currentLook.current);

    // 2. Progressive dawn -> daylight -> dusk -> night sky & fog lighting
    let ambientIntensity = 0.7;
    let sunIntensity = 1.6;
    let sunPos: [number, number, number] = [18, 28, 18];

    if (p < 1.8) {
      // Dawn to crisp morning
      const t = mapRange(p, -1, 1.8, 0, 1);
      tempSky.lerpColors(skyColors.dawn, skyColors.day, t);
      tempFog.lerpColors(fogColors.dawn, fogColors.day, t);
      ambientIntensity = 0.65 + t * 0.25;
      sunIntensity = 1.2 + t * 0.8;
    } else if (p < 4.7) {
      // Bright Tamil temple daylight (Ascent, Threshold, Hall, Our Story)
      tempSky.copy(skyColors.day);
      tempFog.copy(fogColors.day);
      ambientIntensity = 0.88;
      sunIntensity = 2.0;
    } else if (p < 5.95) {
      // Dusk at Muhurtham
      const t = mapRange(p, 4.7, 5.7, 0, 1);
      tempSky.lerpColors(skyColors.day, skyColors.dusk, t);
      tempFog.lerpColors(fogColors.day, fogColors.dusk, t);
      ambientIntensity = 0.88 - t * 0.38;
      sunIntensity = 2.0 - t * 1.1;
      sunPos = [15, 10 - t * 5, -55];
    } else {
      // Night from Celebrations onward
      const t = mapRange(p, 5.9, 6.6, 0, 1);
      tempSky.lerpColors(skyColors.dusk, skyColors.night, t);
      tempFog.lerpColors(fogColors.dusk, fogColors.night, t);
      ambientIntensity = 0.5 - t * 0.22;
      sunIntensity = 0.9 - t * 0.55;
      sunPos = [-12, 16, -90];

      // Courtyard celebration card soft tinting
      if (p >= 6.0 && p <= 7.2) {
        const tintHex = CELEBRATIONS[activeCelebrationIndex]?.courtyardTint ?? "#0b1024";
        tempTint.set(tintHex);
        tempSky.lerp(tempTint, 0.35);
        tempFog.lerp(tempTint, 0.3);
      }
    }

    scene.background = tempSky;
    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(tempFog);
      // Thinner haze as guest arrives from clouds
      const hazeDensity = p < 0 ? mapRange(p, -1, 0, 0.015, 0.008) : p > 5 ? 0.011 : 0.0085;
      scene.fog.density = hazeDensity;
    }

    if (ambientRef.current) ambientRef.current.intensity = ambientIntensity;
    if (hemiRef.current) hemiRef.current.intensity = ambientIntensity * 0.85;
    if (sunRef.current) {
      sunRef.current.intensity = sunIntensity;
      sunRef.current.position.set(...sunPos);
    }

    // 3. Sustained frame-time adaptive DPR
    frameAccum.current += rawDelta;
    frameCount.current += 1;
    if (frameCount.current >= 45) {
      const avgFrame = frameAccum.current / frameCount.current;
      frameAccum.current = 0;
      frameCount.current = 0;
      const ceiling = Math.min(window.devicePixelRatio || 1.5, 2);
      if (avgFrame > 0.032 && currentDpr.current > 0.85) {
        currentDpr.current = Math.max(0.85, Number((currentDpr.current - 0.15).toFixed(2)));
        onDprChange(currentDpr.current);
      } else if (avgFrame < 0.019 && currentDpr.current < ceiling) {
        currentDpr.current = Math.min(ceiling, Number((currentDpr.current + 0.15).toFixed(2)));
        onDprChange(currentDpr.current);
      }
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#637ab0", 0.012]} />
      <ambientLight ref={ambientRef} intensity={0.7} color="#fff1dc" />
      <hemisphereLight ref={hemiRef} args={["#a6c4f5", "#5a4232", 0.6]} />
      <directionalLight
        ref={sunRef}
        position={[18, 28, 18]}
        intensity={1.6}
        color="#ffe2b0"
      />
    </>
  );
}
