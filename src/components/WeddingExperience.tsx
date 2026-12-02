"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Flame,
  Images,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  RotateCcw,
  Sparkles,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  CELEBRATIONS,
  CHAPTERS,
  COUPLE,
  FEAST_MENU,
  STORY_MOMENTS,
  VENUE,
  WEDDING_TIME,
} from "@/data/weddingData";
import { templeAudio } from "@/lib/audio";
import {
  downloadWeddingIcs,
  getGoogleCalendarUrl,
  getMuhurthamCountdown,
} from "@/lib/calendar";
import {
  computeRailPosition,
  journeyRuntime,
  SectionBound,
} from "@/lib/journeyStore";
import { CelebrationArtwork } from "./ui/CelebrationArtwork";
import { StoryGalleryModal } from "./ui/StoryGalleryModal";
import { RsvpShrine } from "./ui/RsvpShrine";
import { BlessingsSection } from "./ui/BlessingsSection";
import { PublicLamp } from "@/app/api/blessings/route";

const TempleCanvas = dynamic(
  () => import("./scene/TempleCanvas").then((m) => m.TempleCanvas),
  { ssr: false }
);

export function WeddingExperience() {
  const [introPhase, setIntroPhase] = useState<"LOADING" | "REVEALING" | "EXPLORING">(
    "LOADING"
  );
  const [sceneReady, setSceneReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(-1);

  // Chapter-specific interactive state
  const [litWicks, setLitWicks] = useState<boolean[]>([false, false, false, false, false]);
  const [countdown, setCountdown] = useState(() => getMuhurthamCountdown());
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [activeMomentIdx, setActiveMomentIdx] = useState(0);
  const galleryTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [cardTilts, setCardTilts] = useState<Record<string, { rx: number; ry: number }>>({});
  const [activeCelebrationIdx, setActiveCelebrationIdx] = useState(0);

  const [venueRotation, setVenueRotation] = useState(0);
  const [travelExpanded, setTravelExpanded] = useState(false);

  const [servedDishesCount, setServedDishesCount] = useState(0);

  const [blessingsCount, setBlessingsCount] = useState(108);
  const [blessingLamps, setBlessingLamps] = useState<PublicLamp[]>([]);
  const [petalBurstTick, setPetalBurstTick] = useState(0);

  const [finaleWaveStartedAt, setFinaleWaveStartedAt] = useState<number | null>(null);
  const [finaleComplete, setFinaleComplete] = useState(false);
  const [customImages, setCustomImages] = useState<Record<string, string>>({});

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const lenisRef = useRef<Lenis | null>(null);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Intro readiness timeout (guarantees title opens cleanly even on slow devices)
  useEffect(() => {
    const minTimer = window.setTimeout(() => {
      if (sceneReady) {
        setIntroPhase("EXPLORING");
      }
    }, 650);
    const timeoutFallback = window.setTimeout(() => {
      setIntroPhase("EXPLORING");
    }, 2000);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(timeoutFallback);
    };
  }, [sceneReady]);

  // Countdown tick every second
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getMuhurthamCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Load initial public blessings & optional custom images from public/images/
  useEffect(() => {
    fetch("/api/blessings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { count?: number; lamps?: PublicLamp[] } | null) => {
        if (data && typeof data.count === "number" && Array.isArray(data.lamps)) {
          setBlessingsCount(data.count);
          setBlessingLamps(data.lamps);
        }
      })
      .catch(() => {});

    fetch("/api/custom-images")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { images?: Record<string, string> } | null) => {
        if (data?.images) setCustomImages(data.images);
      })
      .catch(() => {});
  }, []);

  // Measure sections for rail_position
  const measureSections = useCallback(() => {
    const bounds: SectionBound[] = [];
    // Measure chapters starting from gopuram (index >= 0)
    for (const ch of CHAPTERS) {
      if (ch.index < 0) continue;
      const el = sectionRefs.current[ch.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const start = rect.top + window.scrollY;
      const end = start + el.offsetHeight;
      bounds.push({
        id: ch.id,
        index: ch.index,
        start,
        end,
        stickyEnd: ch.hasStickySpan ? start + el.offsetHeight * 0.88 : undefined,
      });
    }
    journeyRuntime.sections = bounds;
  }, []);

  // Setup Lenis + GSAP ticker & scroll tracking
  useEffect(() => {
    measureSections();
    window.addEventListener("resize", measureSections);

    const lenis = new Lenis({
      duration: reducedMotion ? 0.2 : 1.15,
      smoothWheel: !reducedMotion,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    const updateProgress = () => {
      const p = computeRailPosition(window.scrollY, journeyRuntime.sections);
      journeyRuntime.progress = p;
      const rounded = p < -0.35 ? -1 : Math.min(11, Math.max(0, Math.floor(p + 0.35)));
      setActiveChapterIdx((prev) => (prev === rounded ? prev : rounded));

      // Update story active moment from sticky progress [4.0 .. 5.0]
      if (p >= 4.0 && p <= 5.1) {
        const local = Math.max(0, Math.min(0.999, p - 4.0));
        const idx = Math.min(
          STORY_MOMENTS.length - 1,
          Math.floor(local * STORY_MOMENTS.length)
        );
        setActiveMomentIdx((prev) => (prev === idx ? prev : idx));
      }
    };

    const tick = (time: number) => {
      lenis.raf(time * 1000);
      updateProgress();
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    return () => {
      window.removeEventListener("resize", measureSections);
      window.removeEventListener("scroll", updateProgress);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [measureSections, reducedMotion]);

  // Global pointer tracking for subtle parallax & hall grazing light
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      journeyRuntime.pointerNdcX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      journeyRuntime.pointerNdcY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const toggleSound = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    templeAudio.setMuted(nextMuted);
    if (!nextMuted) {
      templeAudio.playBellChime(587.33);
    }
  }, [muted]);

  const scrollToChapter = useCallback(
    (id: string) => {
      setMenuOpen(false);
      if (id === "opening") {
        if (lenisRef.current && !reducedMotion) {
          lenisRef.current.scrollTo(0, { duration: 1.4 });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }
      const el = sectionRefs.current[id];
      if (!el) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { duration: 1.3 });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [reducedMotion]
  );

  const handleLightWick = useCallback((idx: number) => {
    setLitWicks((prev) => {
      if (prev[idx]) return prev; // Repeated taps cannot over-count wicks
      const next = [...prev];
      next[idx] = true;
      templeAudio.playFlameLight(idx);
      return next;
    });
  }, []);

  const lightNextWick = useCallback(() => {
    const firstUnlit = litWicks.findIndex((w) => !w);
    if (firstUnlit !== -1) handleLightWick(firstUnlit);
  }, [litWicks, handleLightWick]);

  const handleServeNextDish = useCallback(() => {
    setServedDishesCount((prev) => {
      if (prev >= FEAST_MENU.length) return prev;
      templeAudio.playPetalShimmer();
      return prev + 1;
    });
  }, []);

  const handleShowerGesture = useCallback(() => {
    setPetalBurstTick((t) => t + 1);
    setBlessingsCount((c) => c + 1);
    templeAudio.playPetalShimmer();
  }, []);

  const handleStartFinaleWave = useCallback(() => {
    setFinaleWaveStartedAt((prev) => prev ?? Date.now());
    templeAudio.playBellChime(523.25);
  }, []);

  const litWickCount = litWicks.filter(Boolean).length;
  const allWicksLit = litWickCount === 5;
  const currentDish =
    servedDishesCount > 0 ? FEAST_MENU[servedDishesCount - 1] : null;
  const googleCalUrl = useMemo(() => getGoogleCalendarUrl(), []);

  return (
    <div className="relative min-h-screen text-amber-50 selection:bg-amber-300 selection:text-[#231409]">
      {/* Persistent Single Three.js Canvas */}
      <TempleCanvas
        reducedMotion={reducedMotion}
        onSceneReady={() => setSceneReady(true)}
        litWicks={litWicks}
        onLightWick={handleLightWick}
        onOpenGallery={(idx) => {
          setGalleryIndex(idx);
          setGalleryOpen(true);
        }}
        activeCelebrationIndex={activeCelebrationIdx}
        venueRotationTarget={venueRotation}
        onVenueDragDelta={(d) => setVenueRotation((r) => r + d)}
        servedDishesCount={servedDishesCount}
        onServeNextDish={handleServeNextDish}
        blessingLamps={blessingLamps}
        petalBurstTick={petalBurstTick}
        onShowerGesture={handleShowerGesture}
        finaleWaveStartedAt={finaleWaveStartedAt}
        onStartFinaleWave={handleStartFinaleWave}
        onFinaleComplete={() => setFinaleComplete(true)}
        onScrollInteraction={() => {}}
        customImages={customImages}
      />

      {/* Persistent Top Controls */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-4 sm:px-6">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="chapter-menu"
            className="inline-flex items-center gap-2 rounded-lg border border-amber-300/35 bg-[#1b1210]/80 px-3.5 py-2 font-serif text-sm tracking-[0.2em] text-amber-100 backdrop-blur-md transition hover:border-amber-200 hover:bg-[#2a1b17]"
          >
            <Menu className="h-4 w-4 text-amber-300" />
            <span>P &amp; R</span>
          </button>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReducedMotion((r) => !r)}
            aria-pressed={reducedMotion}
            className="hidden rounded-lg border border-amber-300/25 bg-[#1b1210]/75 px-3 py-2 text-[11px] uppercase tracking-[0.18em] text-amber-200/85 backdrop-blur-md transition hover:border-amber-300/50 sm:inline-flex"
          >
            {reducedMotion ? "Motion: Gentle" : "Motion: Full"}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={!muted}
            aria-label={muted ? "Enable temple sound" : "Mute temple sound"}
            className="inline-flex items-center gap-2 rounded-lg border border-amber-300/35 bg-[#1b1210]/80 px-3.5 py-2 text-xs uppercase tracking-[0.2em] text-amber-100 backdrop-blur-md transition hover:border-amber-200 hover:bg-[#2a1b17]"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-amber-300/75" />
            ) : (
              <Volume2 className="h-4 w-4 text-amber-300" />
            )}
            <span>{muted ? "Sound Off" : "Sound"}</span>
          </button>
        </div>
      </header>

      {/* Chapter Drawer Menu */}
      {menuOpen && (
        <nav
          id="chapter-menu"
          aria-label="Temple journey chapters"
          className="fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto border-r border-amber-300/25 bg-[#160f0e]/95 p-6 backdrop-blur-lg"
        >
          <div className="flex items-center justify-between border-b border-amber-300/15 pb-4">
            <span className="font-serif text-lg tracking-widest text-amber-200">
              Temple Journey
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close chapter menu"
              className="rounded-lg p-1.5 text-amber-200 hover:bg-amber-300/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="mt-4 space-y-1.5">
            {CHAPTERS.map((ch) => {
              const active = activeChapterIdx === ch.index;
              return (
                <li key={ch.id}>
                  <button
                    type="button"
                    onClick={() => scrollToChapter(ch.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                      active
                        ? "bg-amber-300/20 text-amber-100"
                        : "text-amber-200/75 hover:bg-amber-300/10 hover:text-amber-100"
                    }`}
                  >
                    <span>{ch.title}</span>
                    <span className="text-[11px] text-amber-300/60">{ch.tamilTitle}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {/* Right-hand Vertical Chapter Dot Rail */}
      <aside
        aria-label="Chapter progress rail"
        className="pointer-events-auto fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:flex md:right-5"
      >
        <div className="h-8 w-px bg-amber-300/25" />
        {CHAPTERS.map((ch) => {
          const active = activeChapterIdx === ch.index;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToChapter(ch.id)}
              title={ch.title}
              aria-label={`Jump to ${ch.title}`}
              className="group relative flex items-center justify-center p-1"
            >
              <span
                className={`block rounded-full transition-all ${
                  active
                    ? "h-2.5 w-2.5 bg-amber-300 shadow-[0_0_10px_#fcd34d]"
                    : "h-1.5 w-1.5 bg-amber-200/40 group-hover:bg-amber-200/80"
                }`}
              />
              <span className="pointer-events-none absolute right-6 whitespace-nowrap rounded bg-[#18100f]/90 px-2 py-0.5 text-[11px] text-amber-100 opacity-0 transition group-hover:opacity-100">
                {ch.title}
              </span>
            </button>
          );
        })}
        <div className="h-8 w-px bg-amber-300/25" />
      </aside>

      {/* Main Semantic Scroll Journey */}
      <main className="pointer-events-none relative z-10">
        {/* 1. LANTERN OPENING */}
        <section
          id="opening"
          ref={(el) => {
            sectionRefs.current["opening"] = el;
          }}
          className="relative flex min-h-[115vh] flex-col items-center justify-center px-6 text-center"
        >
          <div className="pointer-events-auto max-w-4xl">
            <p className="text-xs uppercase tracking-[0.42em] text-amber-100/90 drop-shadow">
              The Wedding Of
            </p>
            <h1 className="mt-3 font-serif text-6xl font-normal tracking-tight text-amber-100 drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-8xl">
              {COUPLE.groom} <span className="italic text-amber-300">&amp;</span> {COUPLE.bride}
            </h1>
            <p className="mt-3 font-serif text-2xl italic text-amber-50/95 drop-shadow sm:text-3xl">
              {COUPLE.welcomeLine}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.35em] text-amber-200/90">
              {COUPLE.shortDateLine}
            </p>

            <div className="mt-10 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToChapter("gopuram")}
                className="inline-flex items-center gap-2 rounded-full border border-amber-200/50 bg-[#1a1210]/70 px-7 py-3 text-xs uppercase tracking-[0.26em] text-amber-100 backdrop-blur-md transition hover:border-amber-200 hover:bg-amber-300 hover:text-[#231409]"
              >
                <span>Enter the Temple</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              <p className="text-[10px] uppercase tracking-[0.32em] text-amber-100/75">
                {introPhase === "LOADING"
                  ? "Preparing the temple courtyard..."
                  : "Sound on for the full experience"}
              </p>
            </div>
          </div>
        </section>

        {/* 2. GOPURAM ARRIVAL */}
        <section
          id="gopuram"
          ref={(el) => {
            sectionRefs.current["gopuram"] = el;
          }}
          className="relative flex min-h-[115vh] flex-col items-center justify-between px-6 py-24 text-center"
        >
          <div className="pointer-events-none mt-4">
            <p className="text-[11px] uppercase tracking-[0.36em] text-amber-950/80 sm:text-amber-50/90">
              With the blessings of our elders
            </p>
            <h2 className="mt-2 font-serif text-5xl text-amber-50 drop-shadow-[0_3px_18px_rgba(0,0,0,0.55)] sm:text-7xl">
              {COUPLE.groom} &amp; {COUPLE.bride}
            </h2>
          </div>

          <div className="pointer-events-none mb-6">
            <p className="font-serif text-2xl italic text-amber-50 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-3xl">
              {COUPLE.invitationLine}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.3em] text-amber-100 drop-shadow">
              {COUPLE.dateLine}
            </p>
            <p className="mt-4 animate-pulse text-[11px] uppercase tracking-[0.32em] text-amber-200">
              Scroll On
            </p>
          </div>
        </section>

        {/* 3. GOPURAM ASCENT */}
        <section
          id="ascent"
          ref={(el) => {
            sectionRefs.current["ascent"] = el;
          }}
          className="relative flex min-h-[130vh] flex-col items-center justify-around px-6 py-28 text-center"
        >
          <div className="max-w-lg rounded-2xl border border-amber-200/20 bg-[#171110]/65 px-6 py-5 backdrop-blur-md">
            <p className="text-[11px] uppercase tracking-[0.28em] text-amber-300/85">
              Ascending the Tower
            </p>
            <p className="mt-2 font-serif text-2xl text-amber-50">
              Seven painted tiers rise in silence, carved with stories of devotion and joy.
            </p>
          </div>

          <div className="max-w-lg rounded-2xl border border-amber-200/20 bg-[#171110]/65 px-6 py-5 backdrop-blur-md">
            <p className="font-serif text-xl italic text-amber-100">
              At the carved doorway below, rice flour and brass bells await your first step.
            </p>
          </div>
        </section>

        {/* 4. THE THRESHOLD */}
        <section
          id="threshold"
          ref={(el) => {
            sectionRefs.current["threshold"] = el;
          }}
          className="relative flex min-h-[120vh] flex-col items-center justify-end px-6 pb-20 text-center"
        >
          <div className="pointer-events-auto max-w-xl rounded-2xl border border-amber-300/25 bg-[#1b1411]/78 px-6 py-5 backdrop-blur-md">
            <p className="text-[11px] uppercase tracking-[0.3em] text-amber-300">
              Trace the Kolam with Your Light
            </p>
            <h2 className="mt-1 font-serif text-2xl italic text-amber-50">
              A kolam of rice flour welcomes every guest at the threshold.
            </h2>
            <p className="mt-2 text-xs text-amber-100/75">
              Move across the stone floor or tap below to complete the kolam and swing the brass bells.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  journeyRuntime.traceKolam = Math.min(1, journeyRuntime.traceKolam + 0.35);
                }}
                className="rounded-full border border-amber-300/40 bg-amber-300/15 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-amber-100 transition hover:bg-amber-300/25"
              >
                Trace Kolam
              </button>
              <button
                type="button"
                onClick={() => {
                  templeAudio.playBellChime(587.33);
                }}
                className="rounded-full border border-amber-300/30 bg-black/30 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-amber-200 transition hover:bg-amber-300/15"
              >
                Chime Temple Bell
              </button>
            </div>
          </div>
        </section>

        {/* 5. THE PILLAR HALL, PALM LEAVES & FAMILY SCROLLS */}
        <section
          id="hall"
          ref={(el) => {
            sectionRefs.current["hall"] = el;
          }}
          className="relative flex min-h-[150vh] flex-col items-center justify-between px-6 py-28"
        >
          <div className="max-w-xl rounded-2xl border border-amber-300/20 bg-[#1a1310]/70 px-6 py-4 text-center backdrop-blur-md">
            <p className="text-[11px] uppercase tracking-[0.28em] text-amber-300">
              Granite Mandapam &amp; Olai Chuvadi
            </p>
            <p className="mt-1 font-serif text-xl text-amber-50">
              Glide your light across the carved stone piers as palm leaves part for the families.
            </p>
          </div>

          <div className="pointer-events-auto grid w-full max-w-4xl gap-4 sm:grid-cols-2">
            <article className="rounded-2xl border border-amber-300/30 bg-[#4e131d]/88 p-6 text-center backdrop-blur-md">
              <p className="text-[11px] uppercase tracking-[0.26em] text-amber-300">
                {COUPLE.groomFamily.side}
              </p>
              <h3 className="mt-1 font-serif text-3xl italic text-amber-50">
                {COUPLE.groom}
              </h3>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-amber-200/80">
                {COUPLE.groomFamily.heading}
              </p>
              <p className="mt-1 font-serif text-lg text-amber-50">
                {COUPLE.groomFamily.parents}
              </p>
              {COUPLE.groomFamily.lineage && (
                <p className="mt-2 text-xs italic text-amber-100/80">
                  {COUPLE.groomFamily.lineage}
                </p>
              )}
            </article>

            <article className="rounded-2xl border border-amber-300/30 bg-[#4e131d]/88 p-6 text-center backdrop-blur-md">
              <p className="text-[11px] uppercase tracking-[0.26em] text-amber-300">
                {COUPLE.brideFamily.side}
              </p>
              <h3 className="mt-1 font-serif text-3xl italic text-amber-50">
                {COUPLE.bride}
              </h3>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-amber-200/80">
                {COUPLE.brideFamily.heading}
              </p>
              <p className="mt-1 font-serif text-lg text-amber-50">
                {COUPLE.brideFamily.parents}
              </p>
              {COUPLE.brideFamily.lineage && (
                <p className="mt-2 text-xs italic text-amber-100/80">
                  {COUPLE.brideFamily.lineage}
                </p>
              )}
            </article>
          </div>
        </section>

        {/* 6. OUR STORY */}
        <section
          id="story"
          ref={(el) => {
            sectionRefs.current["story"] = el;
          }}
          className="relative min-h-[160vh] px-6 py-24"
        >
          <div className="sticky top-24 mx-auto flex max-w-4xl flex-col items-center text-center">
            <p className="text-[11px] uppercase tracking-[0.32em] text-amber-100/90 drop-shadow">
              Our Story · Drag any frame above to swing it
            </p>
            <h2 className="mt-1 font-serif text-4xl text-amber-50 drop-shadow sm:text-5xl">
              Moments Along the Way
            </h2>

            {/* Active Story Moment Card */}
            <div className="pointer-events-auto mt-64 w-full max-w-xl rounded-2xl border border-amber-300/30 bg-[#1a1311]/85 p-6 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.25em] text-amber-300">
                {STORY_MOMENTS[activeMomentIdx].year} · {STORY_MOMENTS[activeMomentIdx].location}
              </p>
              <h3 className="mt-1 font-serif text-2xl text-amber-50">
                {STORY_MOMENTS[activeMomentIdx].title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-amber-100/85">
                {STORY_MOMENTS[activeMomentIdx].caption}
              </p>

              {/* Looping kolam wave indicator + moment pills */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {STORY_MOMENTS.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveMomentIdx(idx)}
                    className={`rounded-full px-3 py-1 text-xs transition ${
                      idx === activeMomentIdx
                        ? "bg-amber-300 text-[#221308] font-semibold"
                        : "border border-amber-300/25 text-amber-200/80 hover:bg-amber-300/15"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button
                ref={galleryTriggerRef}
                type="button"
                onClick={() => {
                  setGalleryIndex(activeMomentIdx);
                  setGalleryOpen(true);
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-amber-300/15 px-5 py-2 text-xs uppercase tracking-[0.2em] text-amber-100 transition hover:bg-amber-300/25"
              >
                <Images className="h-4 w-4" />
                View Photographs
              </button>
            </div>
          </div>
        </section>

        {/* 7. MUHURTHAM */}
        <section
          id="muhurtham"
          ref={(el) => {
            sectionRefs.current["muhurtham"] = el;
          }}
          className="relative flex min-h-[125vh] flex-col items-center justify-end px-6 pb-20 text-center"
        >
          <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-amber-300/30 bg-[#191012]/88 p-6 backdrop-blur-md">
            <p className="text-[11px] uppercase tracking-[0.3em] text-amber-300">
              Auspicious Muhurtham · {litWickCount} / 5 Wicks Lit
            </p>
            <p className="mt-1 text-xs text-amber-100/75">
              Tap the five wicks on the brass kuthuvilakku or light them below to reveal all medallions.
            </p>

            {!allWicksLit ? (
              <button
                type="button"
                onClick={lightNextWick}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-[#24140a] transition hover:bg-amber-200"
              >
                <Flame className="h-4 w-4" />
                Light Next Wick ({litWickCount + 1} of 5)
              </button>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-4 divide-x divide-amber-300/20 rounded-xl border border-amber-300/25 bg-black/30 py-3">
                  <div>
                    <div className="font-serif text-2xl text-amber-100 sm:text-3xl">
                      {countdown.days}
                    </div>
                    <div className="text-[11px] text-amber-200/70">Days</div>
                  </div>
                  <div>
                    <div className="font-serif text-2xl text-amber-100 sm:text-3xl">
                      {countdown.hours}
                    </div>
                    <div className="text-[11px] text-amber-200/70">Hours</div>
                  </div>
                  <div>
                    <div className="font-serif text-2xl text-amber-100 sm:text-3xl">
                      {countdown.minutes}
                    </div>
                    <div className="text-[11px] text-amber-200/70">Minutes</div>
                  </div>
                  <div>
                    <div className="font-serif text-2xl text-amber-100 sm:text-3xl">
                      {countdown.seconds}
                    </div>
                    <div className="text-[11px] text-amber-200/70">Seconds</div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <a
                    href={googleCalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#e6cf98] px-4 py-2.5 text-sm font-medium text-[#28180d] transition hover:bg-amber-200"
                  >
                    <Calendar className="h-4 w-4" />
                    Google Calendar
                  </a>
                  <button
                    type="button"
                    onClick={downloadWeddingIcs}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-amber-300/35 bg-black/35 px-4 py-2.5 text-sm font-medium text-amber-100 transition hover:bg-amber-300/15"
                  >
                    <Download className="h-4 w-4" />
                    Download .ics
                  </button>
                </div>
              </div>
            )}

            {/* Accessible readout of revealed medallions */}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {WEDDING_TIME.medallions.map((med, idx) => (
                <span
                  key={med.label}
                  className={`rounded-md border px-2.5 py-1 text-xs ${
                    litWicks[idx]
                      ? "border-amber-300/50 bg-[#6b1a28]/80 text-amber-100"
                      : "border-amber-300/15 bg-black/25 text-amber-200/40"
                  }`}
                >
                  {litWicks[idx] ? `${med.label}: ${med.main}` : "Unlit"}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 8. THE CELEBRATIONS */}
        <section
          id="celebrations"
          ref={(el) => {
            sectionRefs.current["celebrations"] = el;
          }}
          className="relative flex min-h-[120vh] flex-col items-center justify-center px-4 py-24 sm:px-6"
        >
          <div className="text-center">
            <h2 className="font-serif text-4xl text-amber-50 sm:text-6xl">
              The Celebrations
            </h2>
            <p className="mt-2 font-serif text-lg text-amber-100/80">
              Turn a card for the venue and dress code.
            </p>
          </div>

          <div className="pointer-events-auto mt-8 flex w-full max-w-7xl snap-x snap-mandatory gap-4 overflow-x-auto pb-4 lg:grid lg:grid-cols-5 lg:overflow-visible">
            {CELEBRATIONS.map((event, idx) => {
              const flipped = Boolean(flippedCards[event.id]);
              const tilt = cardTilts[event.id] ?? { rx: 0, ry: 0 };
              return (
                <div
                  key={event.id}
                  onMouseEnter={() => setActiveCelebrationIdx(idx)}
                  onFocus={() => setActiveCelebrationIdx(idx)}
                  onMouseMove={(e) => {
                    if (reducedMotion) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width - 0.5;
                    const y = (e.clientY - rect.top) / rect.height - 0.5;
                    setCardTilts((prev) => ({
                      ...prev,
                      [event.id]: { rx: -y * 7, ry: x * 7 },
                    }));
                  }}
                  onMouseLeave={() => {
                    setCardTilts((prev) => ({ ...prev, [event.id]: { rx: 0, ry: 0 } }));
                  }}
                  style={{
                    transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  }}
                  className="min-w-[270px] snap-center transition-transform duration-150 lg:min-w-0"
                >
                  <article className="flex h-[430px] flex-col overflow-hidden rounded-xl border border-amber-200/35 bg-[#f5ecd7] text-[#351b14] shadow-2xl">
                    {!flipped ? (
                      <>
                        <div className="h-44 w-full shrink-0 overflow-hidden">
                          {customImages[event.id] ? (
                            <img
                              src={customImages[event.id]}
                              alt={event.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <CelebrationArtwork motif={event.motif} />
                          )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <h3 className="font-serif text-2xl leading-tight text-[#3d1c14]">
                              {event.name}
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[#5c3c31]">
                              {event.meaning}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[#4a261b]">
                              {event.dateLabel}
                            </p>
                            <p className="text-xs text-[#6d483a]">{event.timeLabel}</p>
                            <div className="mt-3 border-t border-[#3d1c14]/15 pt-2.5">
                              <button
                                type="button"
                                aria-expanded={false}
                                onClick={() => {
                                  setActiveCelebrationIdx(idx);
                                  setFlippedCards((p) => ({ ...p, [event.id]: true }));
                                }}
                                className="text-xs font-semibold text-[#7a2323] underline-offset-4 hover:underline"
                              >
                                Venue &amp; dress code →
                              </button>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-1 flex-col justify-between bg-[#3b151c] p-5 text-amber-50">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.25em] text-amber-300">
                            {event.dateLabel} · {event.timeLabel}
                          </p>
                          <h3 className="mt-1 font-serif text-2xl text-amber-50">
                            {event.name}
                          </h3>

                          <div className="mt-4 space-y-3 text-xs leading-relaxed">
                            <div>
                              <span className="block text-[10px] uppercase tracking-[0.2em] text-amber-300/80">
                                Venue
                              </span>
                              <p className="mt-0.5 text-amber-50">{event.venue}</p>
                            </div>
                            <div>
                              <span className="block text-[10px] uppercase tracking-[0.2em] text-amber-300/80">
                                Dress Code
                              </span>
                              <p className="mt-0.5 text-amber-100/90">{event.dressCode}</p>
                            </div>
                            <div>
                              <span className="block text-[10px] uppercase tracking-[0.2em] text-amber-300/80">
                                Silk Swatches
                              </span>
                              <div className="mt-1.5 flex gap-2">
                                {event.swatches.map((sw) => (
                                  <div key={sw.name} className="flex items-center gap-1.5">
                                    <span
                                      className="inline-block h-4 w-4 rounded-full border border-amber-100/40"
                                      style={{ backgroundColor: sw.hex }}
                                      title={sw.name}
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-expanded={true}
                          onClick={() =>
                            setFlippedCards((p) => ({ ...p, [event.id]: false }))
                          }
                          className="border-t border-amber-200/20 pt-3 text-left text-xs font-semibold text-amber-200 hover:underline"
                        >
                          ← Back to celebration
                        </button>
                      </div>
                    )}
                  </article>
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. THE VENUE */}
        <section
          id="venue"
          ref={(el) => {
            sectionRefs.current["venue"] = el;
          }}
          className="relative flex min-h-[115vh] items-center px-6 py-24"
        >
          <div className="pointer-events-auto mx-auto grid w-full max-w-5xl items-center gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-amber-300/30 bg-[#181210]/88 p-6 backdrop-blur-md sm:p-8">
              <p className="text-[11px] uppercase tracking-[0.28em] text-amber-300">
                The Venue
              </p>
              <h2 className="mt-1 font-serif text-3xl text-amber-50 sm:text-4xl">
                {VENUE.name}
              </h2>
              <p className="mt-1 text-sm italic text-amber-200/80">{VENUE.subtitle}</p>
              <p className="mt-4 flex items-start gap-2 text-sm text-amber-100/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>{VENUE.address}</span>
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={VENUE.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#241509] transition hover:bg-amber-200"
                >
                  <Compass className="h-4 w-4" />
                  Directions
                </a>
                <a
                  href={VENUE.phoneHref}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/35 px-3.5 py-2 text-xs text-amber-100 transition hover:bg-amber-300/15"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call
                </a>
                <a
                  href={VENUE.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/35 px-3.5 py-2 text-xs text-amber-100 transition hover:bg-amber-300/15"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>

              <div className="mt-5 border-t border-amber-300/15 pt-4">
                <button
                  type="button"
                  aria-expanded={travelExpanded}
                  onClick={() => setTravelExpanded((e) => !e)}
                  className="text-xs font-medium uppercase tracking-[0.18em] text-amber-300 hover:underline"
                >
                  {travelExpanded ? "Hide travel notes −" : "Travel & hospitality notes +"}
                </button>
                {travelExpanded && (
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-amber-100/80">
                    <li className="font-medium text-amber-200">{VENUE.contactName}</li>
                    {VENUE.travelNotes.map((note) => (
                      <li key={note}>• {note}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center justify-end gap-3 pt-44 md:pt-56">
              <p className="rounded-full border border-amber-300/25 bg-[#181210]/75 px-4 py-1.5 text-xs text-amber-100/90 backdrop-blur-sm">
                Drag the miniature temple diorama or use buttons to rotate
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setVenueRotation((r) => r - Math.PI / 4)}
                  aria-label="Rotate venue model left"
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300/35 bg-[#181210]/80 px-4 py-2 text-xs text-amber-100 hover:bg-amber-300/20"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Rotate Left
                </button>
                <button
                  type="button"
                  onClick={() => setVenueRotation((r) => r + Math.PI / 4)}
                  aria-label="Rotate venue model right"
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300/35 bg-[#181210]/80 px-4 py-2 text-xs text-amber-100 hover:bg-amber-300/20"
                >
                  Rotate Right
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 10. THE FEAST */}
        <section
          id="feast"
          ref={(el) => {
            sectionRefs.current["feast"] = el;
          }}
          className="relative flex min-h-[120vh] flex-col items-center justify-end px-6 pb-20 text-center"
        >
          <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-amber-300/30 bg-[#19120e]/88 p-6 backdrop-blur-md">
            <p className="text-[11px] uppercase tracking-[0.28em] text-amber-300">
              Kalyana Virundhu · {servedDishesCount} / {FEAST_MENU.length} Dishes
            </p>
            <h2 className="mt-1 font-serif text-3xl text-amber-50">The Feast</h2>

            <div aria-live="polite" className="mt-3 min-h-[56px]">
              {currentDish ? (
                <>
                  <p className="font-serif text-xl text-amber-200">
                    {currentDish.name}{" "}
                    <span className="text-sm text-amber-300/75">
                      ({currentDish.tamilName})
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-amber-100/80">
                    {currentDish.description}
                  </p>
                </>
              ) : (
                <p className="text-sm text-amber-100/80">
                  Tap the banana leaf above or press Serve Dish to begin the traditional wedding meal.
                </p>
              )}
            </div>

            <div className="mt-4 flex justify-center gap-3">
              {servedDishesCount < FEAST_MENU.length ? (
                <button
                  type="button"
                  onClick={handleServeNextDish}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-[#231409] transition hover:bg-amber-200"
                >
                  <Utensils className="h-4 w-4" />
                  Serve Next Dish
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setServedDishesCount(0)}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-amber-300/15 px-6 py-2.5 text-sm font-medium text-amber-100 transition hover:bg-amber-300/25"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear Banana Leaf
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 11. YOUR REPLY */}
        <section
          id="rsvp"
          ref={(el) => {
            sectionRefs.current["rsvp"] = el;
          }}
          className="relative flex min-h-[120vh] items-center justify-center px-4 py-24 sm:px-6"
        >
          <div className="pointer-events-auto w-full">
            <RsvpShrine />
          </div>
        </section>

        {/* 12. SHOWER YOUR BLESSINGS */}
        <section
          id="blessings"
          ref={(el) => {
            sectionRefs.current["blessings"] = el;
          }}
          className="relative flex min-h-[120vh] items-center justify-center px-4 py-24 sm:px-6"
        >
          <div className="pointer-events-auto w-full">
            <BlessingsSection
              sharedCount={blessingsCount}
              lamps={blessingLamps}
              onShower={handleShowerGesture}
              onCountSynced={(count, lamps) => {
                setBlessingsCount(count);
                setBlessingLamps(lamps);
              }}
            />
          </div>
        </section>

        {/* 13. A THOUSAND LAMPS */}
        <section
          id="finale"
          ref={(el) => {
            sectionRefs.current["finale"] = el;
          }}
          className="relative flex min-h-[165vh] flex-col items-center justify-between px-6 pb-20 pt-24 text-center"
        >
          <div className="pointer-events-auto max-w-lg rounded-2xl border border-amber-300/30 bg-[#140e12]/72 px-6 py-4 backdrop-blur-md">
            <p className="text-[11px] uppercase tracking-[0.28em] text-amber-300">
              Karthigai Finale
            </p>
            <h2 className="mt-1 font-serif text-3xl text-amber-50 sm:text-4xl">
              A Thousand Lamps
            </h2>
            <p className="mt-1.5 text-sm text-amber-100/80">
              {finaleComplete
                ? "The entire courtyard glows with a thousand flames of blessing."
                : "Light the foreground agal deepam to send a wave of light across the courtyard."}
            </p>
            {finaleWaveStartedAt === null && (
              <button
                type="button"
                onClick={handleStartFinaleWave}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-300 px-6 py-2 text-sm font-semibold text-[#231409] transition hover:bg-amber-200"
              >
                <Sparkles className="h-4 w-4" />
                Light First Agal Deepam
              </button>
            )}
          </div>

          <footer className="pointer-events-auto mt-auto max-w-xl rounded-2xl border border-amber-300/25 bg-[#120d11]/85 p-8 backdrop-blur-md">
            <h3 className="font-serif text-4xl text-amber-100">
              {COUPLE.groom} &amp; {COUPLE.bride}
            </h3>
            <p className="mt-2 text-xs uppercase tracking-[0.28em] text-amber-300/85">
              {COUPLE.dateLine}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-amber-100/80">
              With love from the Sundaram &amp; Balasubramanian families. Thank you for walking with us from dawn to starlight.
            </p>
            <button
              type="button"
              onClick={() => scrollToChapter("gopuram")}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-amber-300/15 px-6 py-2.5 text-xs uppercase tracking-[0.22em] text-amber-100 transition hover:bg-amber-300/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Return to the Gopuram
            </button>
          </footer>
        </section>
      </main>

      {/* Accessible Our Story Gallery Dialog */}
      <StoryGalleryModal
        open={galleryOpen}
        activeIndex={galleryIndex}
        onChangeIndex={setGalleryIndex}
        onClose={() => setGalleryOpen(false)}
        returnFocusRef={galleryTriggerRef}
        customImages={customImages}
      />
    </div>
  );
}
