import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

export interface PublicLamp {
  id: string;
  text: string;
}

interface BlessingStore {
  count: number;
  lamps: PublicLamp[];
}

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "wedding-data")
  : path.join(process.cwd(), ".data");
const BLESSINGS_FILE = path.join(DATA_DIR, "blessings.json");

const DEFAULT_STORE: BlessingStore = {
  count: 108,
  lamps: [
    { id: "seed-1", text: "May your home always glow with warmth, laughter, and filter coffee." },
    { id: "seed-2", text: "Wishing Pradeep & Rosy a lifetime of grace and togetherness." },
    { id: "seed-3", text: "May Chennai's temple bells bless every step of your journey." },
    { id: "seed-4", text: "Subhamastu! Here is to love that deepens with every season." },
  ],
};

let memoryStore: BlessingStore = structuredClone(DEFAULT_STORE);

async function readStore(): Promise<BlessingStore> {
  try {
    const raw = await fs.readFile(BLESSINGS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<BlessingStore>;
    const count = typeof parsed.count === "number" ? parsed.count : DEFAULT_STORE.count;
    const lamps = Array.isArray(parsed.lamps)
      ? parsed.lamps
          .filter(
            (l): l is PublicLamp =>
              Boolean(l) && typeof l.id === "string" && typeof l.text === "string"
          )
          .map((l) => ({ id: l.id, text: l.text }))
      : DEFAULT_STORE.lamps;
    return { count, lamps };
  } catch {
    return memoryStore;
  }
}

async function writeStore(store: BlessingStore) {
  memoryStore = store;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(BLESSINGS_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Keep in-memory state if disk write fails
  }
}

function publicPayload(store: BlessingStore) {
  // Keep author details out of public response — only id and text
  return {
    count: store.count,
    lamps: store.lamps.slice(-18).map((l) => ({ id: l.id, text: l.text })),
  };
}

export async function GET() {
  const store = await readStore();
  return NextResponse.json(publicPayload(store));
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const store = await readStore();

    const rawInc = Number(body.increment ?? 0);
    const boundedInc = Number.isFinite(rawInc)
      ? Math.max(0, Math.min(50, Math.floor(rawInc)))
      : 0;
    store.count += boundedInc;

    const rawMsg = typeof body.message === "string" ? body.message.trim() : "";
    const cleaned = rawMsg.replace(/\s+/g, " ").slice(0, 140);

    let createdLamp: PublicLamp | null = null;
    if (cleaned.length > 0) {
      createdLamp = {
        id: `lamp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        text: cleaned,
      };
      store.lamps.push(createdLamp);
      store.count += 1;
    }

    await writeStore(store);

    return NextResponse.json({
      accepted: true,
      createdLamp,
      ...publicPayload(store),
    });
  } catch {
    return NextResponse.json(
      { accepted: false, error: "Could not record blessing." },
      { status: 400 }
    );
  }
}
