"use client";

import { CelebrationEvent } from "@/data/weddingData";

export function CelebrationArtwork({ motif }: { motif: CelebrationEvent["motif"] }) {
  if (motif === "tray") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="silkTray" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#8b2030" />
            <stop offset="100%" stopColor="#3c0b13" />
          </radialGradient>
          <radialGradient id="brassPlate" cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#f5d57a" />
            <stop offset="70%" stopColor="#b9832a" />
            <stop offset="100%" stopColor="#6f4910" />
          </radialGradient>
        </defs>
        <rect width="400" height="220" fill="url(#silkTray)" />
        <ellipse cx="200" cy="116" rx="112" ry="78" fill="url(#brassPlate)" />
        <ellipse cx="200" cy="116" rx="95" ry="64" fill="none" stroke="#fce6a2" strokeWidth="2" opacity="0.6" />
        {/* Betel leaves */}
        <path d="M135 125 Q160 75 190 120 Q162 150 135 125Z" fill="#2d6d31" />
        <path d="M150 132 Q178 82 204 126 Q175 156 150 132Z" fill="#3a823f" />
        {/* Coconut */}
        <circle cx="212" cy="96" r="28" fill="#6b3e22" />
        <ellipse cx="204" cy="87" rx="9" ry="6" fill="#8b5835" opacity="0.7" />
        {/* Jasmine garland & rose petals */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={225 + (i % 3) * 18} cy={126 + Math.floor(i / 3) * 16} r="7" fill="#faf4e8" />
        ))}
        <ellipse cx="180" cy="148" rx="12" ry="7" fill="#d94e67" transform="rotate(-18 180 148)" />
        <ellipse cx="208" cy="152" rx="11" ry="6" fill="#e26279" transform="rotate(14 208 152)" />
      </svg>
    );
  }

  if (motif === "turmeric") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="bananaLeaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#356f32" />
            <stop offset="100%" stopColor="#1b421c" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill="url(#bananaLeaf)" />
        <line x1="0" y1="160" x2="400" y2="70" stroke="#6aa959" strokeWidth="4" opacity="0.55" />
        {/* Brass turmeric bowl */}
        <circle cx="195" cy="112" r="64" fill="#c99535" />
        <circle cx="195" cy="112" r="54" fill="#eab31d" />
        <circle cx="195" cy="112" r="34" fill="#d6920c" opacity="0.45" />
        {/* Marigolds */}
        <circle cx="96" cy="70" r="24" fill="#e67e17" />
        <circle cx="96" cy="70" r="14" fill="#f5a82c" />
        <circle cx="122" cy="48" r="18" fill="#ef8f20" />
        {/* Turmeric roots */}
        <rect x="268" y="128" width="66" height="20" rx="10" fill="#c97a16" transform="rotate(-14 268 128)" />
        <rect x="278" y="148" width="54" height="17" rx="8" fill="#b3650e" transform="rotate(8 278 148)" />
      </svg>
    );
  }

  if (motif === "nadaswaram") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="crimsonSilk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7a1524" />
            <stop offset="100%" stopColor="#32070e" />
          </linearGradient>
          <linearGradient id="brassBell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fae08c" />
            <stop offset="100%" stopColor="#9c6b1c" />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill="url(#crimsonSilk)" />
        {/* Wooden nadaswaram body + flared brass bell */}
        <polygon points="85,62 215,105 205,128 75,80" fill="#3b1d12" />
        <polygon points="205,98 282,88 265,168 195,132" fill="url(#brassBell)" />
        <ellipse cx="274" cy="128" rx="18" ry="41" fill="#4f330d" stroke="#f7d67e" strokeWidth="3" />
        {/* Warm oil lamp glow in corner */}
        <circle cx="342" cy="60" r="34" fill="#ffbf59" opacity="0.24" />
        <ellipse cx="342" cy="58" rx="6" ry="12" fill="#ffe188" />
        <rect x="330" y="72" width="24" height="8" rx="3" fill="#cfa043" />
      </svg>
    );
  }

  if (motif === "homam") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="220" fill="#2b1d16" />
        <circle cx="200" cy="86" r="80" fill="#ff9d3b" opacity="0.18" />
        {/* Copper homam brazier */}
        <polygon points="122,126 278,126 254,172 146,172" fill="#9a562c" stroke="#dca15b" strokeWidth="2" />
        {/* Sacred flame */}
        <path d="M200 32 Q232 80 218 124 L182 124 Q168 80 200 32Z" fill="#ff9124" />
        <path d="M200 54 Q218 88 210 124 L190 124 Q182 88 200 54Z" fill="#ffe070" />
        {/* Turmeric wedding cord */}
        <path d="M126 190 Q200 208 276 184" fill="none" stroke="#eab938" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="peacockTeal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#144e59" />
          <stop offset="100%" stopColor="#092128" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#peacockTeal)" />
      <circle cx="200" cy="96" r="76" fill="#ffcf70" opacity="0.18" />
      {/* Brass evening oil lamp */}
      <rect x="194" y="96" width="12" height="58" fill="#d8a342" />
      <ellipse cx="200" cy="158" rx="34" ry="10" fill="#c79133" />
      <ellipse cx="200" cy="94" rx="28" ry="9" fill="#e5b656" />
      <path d="M200 58 Q214 78 200 92 Q186 78 200 58Z" fill="#ffe58e" />
      {/* Ivory jasmine flowers */}
      {[120, 142, 164, 238, 260, 282].map((cx, i) => (
        <circle key={i} cx={cx} cy={166 + (i % 2) * 8} r="9" fill="#f9f3e6" />
      ))}
    </svg>
  );
}
