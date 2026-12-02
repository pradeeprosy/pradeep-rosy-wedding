"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, Send } from "lucide-react";
import { PublicLamp } from "@/app/api/blessings/route";

interface Props {
  sharedCount: number;
  lamps: PublicLamp[];
  onShower: () => void;
  onCountSynced: (count: number, lamps: PublicLamp[]) => void;
}

export function BlessingsSection({
  sharedCount,
  lamps,
  onShower,
  onCountSynced,
}: Props) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const pendingRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const flushIncrements = async () => {
    if (pendingRef.current <= 0) return;
    const added = pendingRef.current;
    pendingRef.current = 0;
    try {
      const res = await fetch("/api/blessings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ increment: added }),
      });
      if (res.ok) {
        const data = (await res.json()) as { count: number; lamps: PublicLamp[] };
        onCountSynced(data.count, data.lamps);
      }
    } catch {
      // ignore transient errors on batch flush
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleShower = () => {
    onShower();
    pendingRef.current += 1;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      void flushIncrements();
    }, 650);
  };

  const handleSubmitBlessing = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setNotice("");
    try {
      const res = await fetch("/api/blessings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      if (res.ok) {
        const data = (await res.json()) as { count: number; lamps: PublicLamp[] };
        onCountSynced(data.count, data.lamps);
        setMessage("");
        setNotice("Your blessing lamp now floats upon the temple tank.");
        onShower();
      }
    } catch {
      setNotice("Could not send blessing right now.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-amber-300/25 bg-[#0d1526]/82 p-6 text-amber-50 shadow-2xl backdrop-blur-md sm:p-8">
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-amber-300/80">
          Teppakulam Shrine
        </p>
        <h2 className="mt-1 font-serif text-3xl sm:text-4xl">
          Shower Your Blessings
        </h2>
        <p className="mt-2 text-sm text-amber-100/80">
          Tap to scatter golden akshathai &amp; petals, or float a written wish on the water.
        </p>
      </div>

      <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleShower}
          className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-6 py-3 text-sm font-semibold text-[#231409] shadow-lg transition hover:bg-amber-200 active:scale-95"
        >
          <Sparkles className="h-4 w-4" />
          Shower Akshathai &amp; Petals
        </button>
        <div
          aria-live="polite"
          className="rounded-full border border-amber-300/30 bg-black/35 px-4 py-2 text-sm text-amber-200"
        >
          <span className="font-serif text-lg font-bold text-amber-300">
            {sharedCount.toLocaleString()}
          </span>{" "}
          blessings offered
        </div>
      </div>

      <form onSubmit={handleSubmitBlessing} className="mt-6 flex gap-2">
        <label htmlFor="blessing-input" className="sr-only">
          Write a blessing for Pradeep and Rosy
        </label>
        <input
          id="blessing-input"
          type="text"
          maxLength={140}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Float a short blessing for Pradeep & Rosy..."
          className="flex-1 rounded-xl border border-amber-300/30 bg-black/40 px-4 py-2.5 text-sm text-amber-50 placeholder:text-amber-200/45 focus:border-amber-300 focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !message.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-300/20 px-4 py-2.5 text-sm font-medium text-amber-100 transition hover:bg-amber-300/30 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          Float Lamp
        </button>
      </form>

      {notice && (
        <p role="status" className="mt-2 text-center text-xs text-emerald-300">
          {notice}
        </p>
      )}

      {/* Public Floating Lamps Wall */}
      <div className="mt-5 grid max-h-44 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {lamps
          .slice(-6)
          .reverse()
          .map((lamp) => (
            <div
              key={lamp.id}
              className="rounded-xl border border-amber-300/15 bg-black/30 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100/90"
            >
              “{lamp.text}”
            </div>
          ))}
      </div>
    </div>
  );
}
