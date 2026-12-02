"use client";

import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function getOrCreate(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: { repeatX?: number; repeatY?: number; srgb?: boolean }
): THREE.CanvasTexture {
  const existing = cache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  if (options?.repeatX || options?.repeatY) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  if (options?.srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/** Deterministic pseudo-random for crisp repeatable stone/wood noise */
function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function getGraniteTileTextures() {
  const map = getOrCreate(
    "granite-tile-map",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#5c5249";
      ctx.fillRect(0, 0, w, h);

      // Subtle stone block variation (4x4 slabs)
      const cell = w / 4;
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const v = hash2(gx, gy) * 18 - 9;
          ctx.fillStyle = `rgb(${92 + v}, ${81 + v}, ${71 + v})`;
          ctx.fillRect(gx * cell + 2, gy * cell + 2, cell - 4, cell - 4);
        }
      }

      // Mineral grain speckles
      for (let i = 0; i < 9000; i++) {
        const px = hash2(i, 1.3) * w;
        const py = hash2(i, 7.9) * h;
        const bright = hash2(i, 3.1) > 0.5;
        ctx.fillStyle = bright
          ? "rgba(220, 200, 175, 0.08)"
          : "rgba(22, 18, 14, 0.14)";
        ctx.fillRect(px, py, 2, 2);
      }

      // Grout joints
      ctx.strokeStyle = "rgba(25, 20, 16, 0.65)";
      ctx.lineWidth = 4;
      for (let i = 0; i <= 4; i++) {
        const p = i * cell;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(w, p);
        ctx.stroke();
      }
    },
    { repeatX: 6, repeatY: 14, srgb: true }
  );

  const bump = getOrCreate(
    "granite-tile-bump",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#989898";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 8000; i++) {
        const px = hash2(i, 2.7) * w;
        const py = hash2(i, 9.1) * h;
        const c = Math.floor(110 + hash2(i, 4.4) * 90);
        ctx.fillStyle = `rgb(${c},${c},${c})`;
        ctx.fillRect(px, py, 2, 2);
      }
      const cell = w / 4;
      ctx.strokeStyle = "#222222";
      ctx.lineWidth = 5;
      for (let i = 0; i <= 4; i++) {
        const p = i * cell;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(w, p);
        ctx.stroke();
      }
    },
    { repeatX: 6, repeatY: 14 }
  );

  return { map, bump };
}

export function getCarvedStoneTextures() {
  const map = getOrCreate(
    "carved-stone-map",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#6c6155";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 11000; i++) {
        const px = hash2(i, 5.2) * w;
        const py = hash2(i, 8.4) * h;
        const v = hash2(i, 1.9);
        ctx.fillStyle =
          v > 0.55 ? "rgba(235, 215, 185, 0.08)" : "rgba(28, 22, 18, 0.14)";
        ctx.fillRect(px, py, 2.5, 2.5);
      }
      // Subtle horizontal masonry seams & carved flutes
      ctx.strokeStyle = "rgba(35, 28, 22, 0.35)";
      ctx.lineWidth = 2;
      for (let y = 64; y < h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
    { repeatX: 1, repeatY: 2, srgb: true }
  );

  const bump = getOrCreate(
    "carved-stone-bump",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#888888";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 10000; i++) {
        const px = hash2(i, 3.3) * w;
        const py = hash2(i, 6.6) * h;
        const g = Math.floor(80 + hash2(i, 9.9) * 110);
        ctx.fillStyle = `rgb(${g},${g},${g})`;
        ctx.fillRect(px, py, 3, 3);
      }
    },
    { repeatX: 1, repeatY: 2 }
  );

  return { map, bump };
}

export function getGopuramSculptureTextures() {
  const palette = [
    "#2f8f8c", // temple turquoise
    "#b84162", // rani magenta
    "#d8843b", // terracotta saffron
    "#4774a8", // krishna blue
    "#4e8f5f", // parrot green
    "#d8ad4c", // ochre gold
  ];

  const map = getOrCreate(
    "gopuram-sculpt-map",
    512,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#4c433d";
      ctx.fillRect(0, 0, w, h);

      // Horizontal ornamental cornice bands
      ctx.fillStyle = "#dfd2bc";
      ctx.fillRect(0, 0, w, 18);
      ctx.fillRect(0, h - 20, w, 20);
      ctx.fillStyle = "#b88c42";
      ctx.fillRect(0, 18, w, 6);

      // Row of polychrome sculpted niches & figures
      const cols = 10;
      const colW = w / cols;
      for (let i = 0; i < cols; i++) {
        const x = i * colW;
        const c1 = palette[i % palette.length];
        const c2 = palette[(i + 2) % palette.length];

        // Niche background
        ctx.fillStyle = "#2d2321";
        ctx.fillRect(x + 5, 34, colW - 10, h - 64);

        // Kudu arch crown
        ctx.fillStyle = c2;
        ctx.beginPath();
        ctx.arc(x + colW / 2, 54, colW * 0.34, Math.PI, 0);
        ctx.fill();

        // Pilasters
        ctx.fillStyle = "#cfc1ab";
        ctx.fillRect(x + 3, 46, 5, h - 80);
        ctx.fillRect(x + colW - 8, 46, 5, h - 80);

        // Painted figure silhouette (crown, torso, skirt)
        ctx.fillStyle = "#e3b75b";
        ctx.beginPath();
        ctx.moveTo(x + colW / 2, 56);
        ctx.lineTo(x + colW / 2 - 7, 74);
        ctx.lineTo(x + colW / 2 + 7, 74);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = c1;
        ctx.fillRect(x + colW / 2 - 9, 76, 18, 56);
        ctx.fillStyle = c2;
        ctx.fillRect(x + colW / 2 - 12, 132, 24, 64);

        // Garland / jewelry highlight
        ctx.strokeStyle = "#f2d68a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + colW / 2, 92, 8, 0, Math.PI);
        ctx.stroke();
      }
    },
    { srgb: true }
  );

  const bump = getOrCreate("gopuram-sculpt-bump", 512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#505050";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#dcdcdc";
    ctx.fillRect(0, 0, w, 20);
    ctx.fillRect(0, h - 20, w, 20);
    const cols = 10;
    const colW = w / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * colW;
      ctx.fillStyle = "#222222";
      ctx.fillRect(x + 6, 36, colW - 12, h - 66);
      ctx.fillStyle = "#d5d5d5";
      ctx.fillRect(x + colW / 2 - 10, 62, 20, 130);
      ctx.fillRect(x + 3, 46, 5, h - 80);
    }
  });

  return { map, bump };
}

export function getTeakWoodTextures() {
  const map = getOrCreate(
    "teak-wood-map",
    512,
    512,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#4a2312");
      grad.addColorStop(0.5, "#5d2d16");
      grad.addColorStop(1, "#3b1b0d");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let y = 0; y < h; y += 3) {
        const wave = Math.sin(y * 0.04) * 10 + (hash2(y, 1.5) - 0.5) * 8;
        ctx.strokeStyle =
          y % 9 === 0 ? "rgba(25, 10, 4, 0.35)" : "rgba(120, 62, 28, 0.22)";
        ctx.lineWidth = 1.5 + hash2(y, 4.1) * 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y + wave, w * 0.66, y - wave, w, y);
        ctx.stroke();
      }
    },
    { srgb: true }
  );

  return { map };
}

export function getPaintedCeilingTexture() {
  return getOrCreate(
    "ceiling-mural",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#dfcfb3";
      ctx.fillRect(0, 0, w, h);

      // Crimson & green geometric border grid
      ctx.strokeStyle = "#6e1c21";
      ctx.lineWidth = 18;
      ctx.strokeRect(20, 20, w - 40, h - 40);

      ctx.strokeStyle = "#2b5239";
      ctx.lineWidth = 6;
      ctx.strokeRect(42, 42, w - 84, h - 84);

      // Central lotus mandala
      ctx.save();
      ctx.translate(w / 2, h / 2);
      for (let i = 0; i < 16; i++) {
        ctx.rotate((Math.PI * 2) / 16);
        ctx.fillStyle = i % 2 === 0 ? "#8e292b" : "#c78b38";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -70, 0, -140);
        ctx.quadraticCurveTo(-22, -70, 0, 0);
        ctx.fill();
      }
      ctx.fillStyle = "#264e36";
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e3b95d";
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    { repeatX: 2, repeatY: 4, srgb: true }
  );
}

export function getBananaLeafTexture() {
  return getOrCreate(
    "banana-leaf-map",
    512,
    256,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#3a7d31");
      grad.addColorStop(0.48, "#2c6926");
      grad.addColorStop(0.52, "#6dab4f");
      grad.addColorStop(1, "#265c21");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Parallel leaf veins angling outward from central rib
      ctx.strokeStyle = "rgba(130, 195, 92, 0.35)";
      ctx.lineWidth = 1.5;
      for (let x = 0; x < w; x += 9) {
        ctx.beginPath();
        ctx.moveTo(x, h / 2);
        ctx.lineTo(x + 28, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, h / 2);
        ctx.lineTo(x + 28, h);
        ctx.stroke();
      }
    },
    { srgb: true }
  );
}

export function getSoftGlowTexture() {
  return getOrCreate("soft-glow", 128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    grad.addColorStop(0, "rgba(255, 240, 190, 1)");
    grad.addColorStop(0.35, "rgba(255, 190, 90, 0.55)");
    grad.addColorStop(0.7, "rgba(255, 130, 35, 0.15)");
    grad.addColorStop(1, "rgba(255, 100, 10, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

export function getWaterRippleBump() {
  return getOrCreate(
    "water-ripple-bump",
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 65; i++) {
        const cx = hash2(i, 2.1) * w;
        const cy = hash2(i, 6.7) * h;
        const r = 12 + hash2(i, 9.3) * 26;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
        grad.addColorStop(0, "rgba(215, 215, 215, 0.35)");
        grad.addColorStop(0.5, "rgba(80, 80, 80, 0.25)");
        grad.addColorStop(1, "rgba(128, 128, 128, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    { repeatX: 4, repeatY: 4 }
  );
}

export function getCoupleShrineTexture() {
  return getOrCreate(
    "couple-shrine-portrait",
    512,
    640,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#fdf6e9");
      grad.addColorStop(1, "#e7d5b7");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Warm golden aura
      const aura = ctx.createRadialGradient(w / 2, 260, 20, w / 2, 260, 220);
      aura.addColorStop(0, "rgba(255, 208, 120, 0.55)");
      aura.addColorStop(1, "rgba(255, 208, 120, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // Stylized traditional couple silhouettes in ivory & peacock-green silk
      // Groom
      ctx.fillStyle = "#e8dfd0";
      ctx.beginPath();
      ctx.ellipse(300, 410, 74, 155, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1d5d48"; // angavastram sash
      ctx.fillRect(280, 285, 34, 210);
      ctx.fillStyle = "#6c4832";
      ctx.beginPath();
      ctx.arc(296, 215, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f4ead7"; // turban
      ctx.beginPath();
      ctx.ellipse(298, 188, 42, 22, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Bride
      ctx.fillStyle = "#166865"; // peacock-teal silk saree
      ctx.beginPath();
      ctx.ellipse(205, 420, 68, 145, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f2e7d2";
      ctx.beginPath();
      ctx.ellipse(198, 425, 44, 120, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5c3b29";
      ctx.beginPath();
      ctx.arc(212, 240, 32, 0, Math.PI * 2);
      ctx.fill();
      // Jasmine veni
      ctx.fillStyle = "#fffdf7";
      ctx.beginPath();
      ctx.arc(185, 248, 14, 0, Math.PI * 2);
      ctx.fill();

      // Inner gold frame
      ctx.strokeStyle = "#d4a145";
      ctx.lineWidth = 14;
      ctx.strokeRect(18, 18, w - 36, h - 36);
    },
    { srgb: true }
  );
}
