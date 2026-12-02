import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { CELEBRATIONS, DIETARY_OPTIONS } from "@/data/weddingData";

export interface RsvpRecord {
  id: string;
  name: string;
  attending: boolean;
  guestCount: number;
  events: string[];
  dietary: string;
  createdAt: string;
}

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "wedding-data")
  : path.join(process.cwd(), ".data");
const RSVP_FILE = path.join(DATA_DIR, "rsvps.json");
const VALID_EVENTS = new Set(CELEBRATIONS.map((c) => c.id));
const VALID_DIETARY = new Set<string>(DIETARY_OPTIONS);

let memoryFallback: RsvpRecord[] = [];

async function readRsvps(): Promise<RsvpRecord[]> {
  try {
    const raw = await fs.readFile(RSVP_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return memoryFallback;
  }
}

async function writeRsvps(records: RsvpRecord[]) {
  memoryFallback = records;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(RSVP_FILE, JSON.stringify(records, null, 2), "utf8");
  } catch {
    // Keep memory fallback if filesystem write fails
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const rawName = typeof body.name === "string" ? body.name.trim() : "";
    if (!rawName || rawName.length > 120) {
      return NextResponse.json(
        { accepted: false, error: "Please enter your name (up to 120 characters)." },
        { status: 400 }
      );
    }

    const attending = Boolean(body.attending);
    let guestCount = 0;
    let events: string[] = [];

    if (attending) {
      const requestedCount = Number(body.guestCount);
      guestCount = Number.isFinite(requestedCount)
        ? Math.max(1, Math.min(8, Math.round(requestedCount)))
        : 1;

      const rawEvents = Array.isArray(body.events) ? body.events : [];
      events = rawEvents
        .filter((e): e is string => typeof e === "string" && VALID_EVENTS.has(e))
        .slice(0, CELEBRATIONS.length);
    }

    const rawDietary = typeof body.dietary === "string" ? body.dietary : "Vegetarian";
    const dietary = VALID_DIETARY.has(rawDietary) ? rawDietary : "Vegetarian";

    const record: RsvpRecord = {
      id: `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: rawName,
      attending,
      guestCount,
      events,
      dietary,
      createdAt: new Date().toISOString(),
    };

    const existing = await readRsvps();
    existing.push(record);
    await writeRsvps(existing);

    return NextResponse.json({
      accepted: true,
      record: {
        id: record.id,
        name: record.name,
        attending: record.attending,
        guestCount: record.guestCount,
        events: record.events,
        dietary: record.dietary,
      },
    });
  } catch {
    return NextResponse.json(
      { accepted: false, error: "Could not process your reply. Please try again." },
      { status: 400 }
    );
  }
}
