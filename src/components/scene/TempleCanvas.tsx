"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { CameraAndLightingRig } from "./CameraAndLightingRig";
import { SkyAndGopuram } from "./SkyAndGopuram";
import { ThresholdAndHall } from "./ThresholdAndHall";
import { CourtyardStoryAndMuhurtham } from "./CourtyardStoryAndMuhurtham";
import { VenueFeastTankFinale } from "./VenueFeastTankFinale";
import { PublicLamp } from "@/app/api/blessings/route";

export interface TempleCanvasProps {
  reducedMotion: boolean;
  onSceneReady: () => void;
  litWicks: boolean[];
  onLightWick: (idx: number) => void;
  onOpenGallery: (momentIndex: number) => void;
  activeCelebrationIndex: number;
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
  onScrollInteraction: () => void;
  customImages?: Record<string, string>;
}

export function TempleCanvas(props: TempleCanvasProps) {
  const [dpr, setDpr] = useState(1.5);

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        dpr={dpr}
        camera={{ fov: 48, near: 0.1, far: 260, position: [0, 32, 34] }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <CameraAndLightingRig
          activeCelebrationIndex={props.activeCelebrationIndex}
          reducedMotion={props.reducedMotion}
          onSceneReady={props.onSceneReady}
          onDprChange={setDpr}
        />

        <SkyAndGopuram reducedMotion={props.reducedMotion} />

        <ThresholdAndHall
          reducedMotion={props.reducedMotion}
          onScrollInteraction={props.onScrollInteraction}
        />

        <CourtyardStoryAndMuhurtham
          reducedMotion={props.reducedMotion}
          litWicks={props.litWicks}
          onLightWick={props.onLightWick}
          onOpenGallery={props.onOpenGallery}
          customImages={props.customImages}
        />

        <VenueFeastTankFinale
          reducedMotion={props.reducedMotion}
          venueRotationTarget={props.venueRotationTarget}
          onVenueDragDelta={props.onVenueDragDelta}
          servedDishesCount={props.servedDishesCount}
          onServeNextDish={props.onServeNextDish}
          blessingLamps={props.blessingLamps}
          petalBurstTick={props.petalBurstTick}
          onShowerGesture={props.onShowerGesture}
          finaleWaveStartedAt={props.finaleWaveStartedAt}
          onStartFinaleWave={props.onStartFinaleWave}
          onFinaleComplete={props.onFinaleComplete}
          customImages={props.customImages}
        />
      </Canvas>
    </div>
  );
}
