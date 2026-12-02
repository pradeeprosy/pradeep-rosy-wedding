"use client";

export interface SectionBound {
  id: string;
  index: number;
  start: number;
  end: number;
  stickyEnd?: number;
}

export const journeyRuntime = {
  progress: -1, // -1 (lantern opening) -> 0 (gopuram) -> 12 (end of finale)
  pointerNdcX: 0,
  pointerNdcY: 0,
  scrollKolam: 0,
  traceKolam: 0,
  scrollGestureBoost: 0,
  fpsRatio: 1,
  sections: [] as SectionBound[],
};

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  if (Math.abs(inMax - inMin) < 1e-6) return outMin;
  const t = Math.max(0, Math.min(1, (value - inMin) / (inMax - inMin)));
  return outMin + t * (outMax - outMin);
}

/**
 * Exact rail_position(scroll_y) mapping from pseudocode.md:
 * - Before first chapter (gopuram): maps [0, first.start] -> [-1, 0]
 * - Sticky span (Our Story): [start, stickyEnd] -> [index, index + 0.9], [stickyEnd, end] -> [index + 0.9, index + 1]
 * - Normal chapter: [start, end] -> [index, index + 1]
 */
export function computeRailPosition(scrollY: number, sections: SectionBound[]): number {
  if (sections.length === 0) return -1;
  const first = sections[0];
  if (scrollY < first.start) {
    return mapRange(scrollY, 0, first.start, -1, 0);
  }

  let active = first;
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].start <= scrollY) {
      active = sections[i];
    } else {
      break;
    }
  }

  if (active.stickyEnd !== undefined && active.stickyEnd > active.start) {
    if (scrollY <= active.stickyEnd) {
      return active.index + mapRange(scrollY, active.start, active.stickyEnd, 0, 0.9);
    }
    return active.index + mapRange(scrollY, active.stickyEnd, active.end, 0.9, 1);
  }

  return active.index + mapRange(scrollY, active.start, active.end, 0, 1);
}
