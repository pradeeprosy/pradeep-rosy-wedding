"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { STORY_MOMENTS } from "@/data/weddingData";

interface Props {
  open: boolean;
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
  customImages?: Record<string, string>;
}

export function StoryGalleryModal({
  open,
  activeIndex,
  onChangeIndex,
  onClose,
  returnFocusRef,
  customImages = {},
}: Props) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      closeBtnRef.current?.focus();
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
        if (e.key === "ArrowLeft") {
          onChangeIndex((activeIndex - 1 + STORY_MOMENTS.length) % STORY_MOMENTS.length);
        }
        if (e.key === "ArrowRight") {
          onChangeIndex((activeIndex + 1) % STORY_MOMENTS.length);
        }
      };
      window.addEventListener("keydown", handleKey);
      return () => window.removeEventListener("keydown", handleKey);
    } else if (wasOpen.current) {
      wasOpen.current = false;
      returnFocusRef.current?.focus();
    }
  }, [open, activeIndex, onChangeIndex, onClose, returnFocusRef]);

  if (!open) return null;

  const moment = STORY_MOMENTS[activeIndex] ?? STORY_MOMENTS[0];
  const customPhoto = customImages[`story-${activeIndex + 1}`];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-gallery-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-amber-300/30 bg-[#1a1114] text-amber-50 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-amber-300/15 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-amber-300/80">
              {moment.year} · {moment.location}
            </p>
            <h3 id="story-gallery-title" className="font-serif text-2xl text-amber-50">
              {moment.title}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close photograph gallery"
            className="rounded-lg border border-amber-200/20 p-2 text-amber-100 transition hover:bg-amber-300/10 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Artwork plate or custom uploaded story photo */}
        <div
          className="relative flex h-64 items-center justify-center overflow-hidden p-8 sm:h-80"
          style={{
            background: `linear-gradient(135deg, ${moment.palette[0]}, ${moment.palette[1]})`,
          }}
        >
          {customPhoto && (
            <img
              src={customPhoto}
              alt={moment.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="relative z-10 max-w-md rounded-xl border border-amber-200/40 bg-black/45 p-6 text-center backdrop-blur-sm">
            <p className="font-serif text-xl italic leading-relaxed text-amber-50">
              “{moment.caption}”
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-amber-300/15 px-5 py-4">
          <button
            type="button"
            onClick={() =>
              onChangeIndex((activeIndex - 1 + STORY_MOMENTS.length) % STORY_MOMENTS.length)
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/30 px-4 py-2 text-sm text-amber-100 transition hover:bg-amber-300/10"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <span className="text-xs tracking-[0.2em] text-amber-200/70">
            {activeIndex + 1} / {STORY_MOMENTS.length}
          </span>

          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % STORY_MOMENTS.length)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/30 px-4 py-2 text-sm text-amber-100 transition hover:bg-amber-300/10"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
