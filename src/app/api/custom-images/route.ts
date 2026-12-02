import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

const SLOTS = [
  "couple",
  "story-1",
  "story-2",
  "story-3",
  "story-4",
  "story-5",
  "nichayathartham",
  "nalangu",
  "mappillai-azhaippu",
  "muhurtham",
  "reception",
];

const EXTS = [".jpg", ".jpeg", ".png", ".webp"];

export async function GET() {
  const dir = path.join(process.cwd(), "public", "images");
  const found: Record<string, string> = {};

  try {
    const entries = await fs.readdir(dir);
    const lowerMap = new Map(entries.map((e) => [e.toLowerCase(), e]));
    for (const slot of SLOTS) {
      for (const ext of EXTS) {
        const match = lowerMap.get(`${slot}${ext}`);
        if (match) {
          found[slot] = `/images/${match}`;
          break;
        }
      }
    }
  } catch {
    // Directory may not exist yet
  }

  return NextResponse.json({ images: found });
}
