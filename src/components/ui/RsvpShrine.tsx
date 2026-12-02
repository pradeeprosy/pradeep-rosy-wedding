"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Flame } from "lucide-react";
import { CELEBRATIONS, DIETARY_OPTIONS } from "@/data/weddingData";
import { templeAudio } from "@/lib/audio";

export function RsvpShrine() {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    "muhurtham",
    "reception",
  ]);
  const [dietary, setDietary] = useState<string>(DIETARY_OPTIONS[0]);
  const [status, setStatus] = useState<"IDLE" | "SENDING" | "CONFIRMED" | "RETRY">("IDLE");
  const [errorMsg, setErrorMsg] = useState("");
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  // Prefill guest name from ?guest= query parameter only while empty
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inviteName = params.get("guest")?.trim();
    if (inviteName) {
      setName((prev) => (prev.trim() === "" ? inviteName : prev));
    }
  }, []);

  const toggleEvent = (id: string) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const submitReply = async () => {
    if (status === "SENDING") return;
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg("Please enter your name before sealing your reply.");
      nameInputRef.current?.focus();
      return;
    }

    setErrorMsg("");
    setStatus("SENDING");

    const payload = {
      name: trimmed,
      attending,
      guestCount: attending ? guestCount : 0,
      events: attending ? selectedEvents : [],
      dietary,
    };

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { accepted?: boolean; error?: string };
      if (!res.ok || !data.accepted) {
        setStatus("RETRY");
        setErrorMsg(data.error ?? "Could not save your reply. Please try again.");
        return;
      }
      setStatus("CONFIRMED");
      templeAudio.playSealConfirm();
    } catch {
      setStatus("RETRY");
      setErrorMsg("Network error while sealing your reply. Please retry.");
    }
  };

  const cancelHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress(0);
  };

  const startHold = () => {
    if (status === "SENDING" || status === "CONFIRMED") return;
    if (!name.trim()) {
      setErrorMsg("Please enter your name before sealing your reply.");
      nameInputRef.current?.focus();
      return;
    }
    const started = performance.now();
    const duration = 900;
    cancelHold();
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - started;
      const pct = Math.min(1, elapsed / duration);
      setHoldProgress(pct);
      if (pct >= 1) {
        cancelHold();
        void submitReply();
      }
    }, 20);
  };

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border border-amber-300/30 bg-[#1a1210]/88 p-6 text-amber-50 shadow-2xl backdrop-blur-md sm:p-8">
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-amber-300/80">
          Your Reply
        </p>
        <h2 className="mt-1 font-serif text-3xl text-amber-50 sm:text-4xl">
          Seal Your Presence
        </h2>
      </div>

      <form
        className="mt-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          void submitReply();
        }}
      >
        <div>
          <label htmlFor="rsvp-name" className="sr-only">
            Your Name
          </label>
          <input
            ref={nameInputRef}
            id="rsvp-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            disabled={status === "SENDING"}
            className="w-full rounded-full border border-amber-300/40 bg-[#d4b07e]/90 px-5 py-3 text-center font-serif text-lg text-[#2c190d] placeholder:text-[#5b3b24]/80 focus:border-amber-200 focus:outline-none"
          />
        </div>

        {/* Attendance Choice */}
        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Attendance">
          <button
            type="button"
            onClick={() => setAttending(true)}
            aria-pressed={attending}
            className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
              attending
                ? "border-amber-200 bg-amber-200 text-[#28160c]"
                : "border-amber-300/25 bg-black/30 text-amber-100 hover:bg-amber-300/10"
            }`}
          >
            Joyfully attend
          </button>
          <button
            type="button"
            onClick={() => setAttending(false)}
            aria-pressed={!attending}
            className={`rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
              !attending
                ? "border-amber-200 bg-amber-200 text-[#28160c]"
                : "border-amber-300/25 bg-black/30 text-amber-100 hover:bg-amber-300/10"
            }`}
          >
            Regretfully miss
          </button>
        </div>

        {attending && (
          <>
            {/* Guest Count Lamps */}
            <div>
              <p className="mb-2 text-center text-[11px] uppercase tracking-[0.25em] text-amber-200/75">
                A lamp for each guest ({guestCount})
              </p>
              <div className="grid grid-cols-8 gap-1.5" role="group" aria-label="Number of guests">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
                  const lit = num <= guestCount;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setGuestCount(num)}
                      aria-label={`${num} guest${num > 1 ? "s" : ""}`}
                      aria-pressed={guestCount === num}
                      className={`flex flex-col items-center rounded-lg border py-1.5 text-xs transition ${
                        guestCount === num
                          ? "border-amber-300 bg-amber-400/20 text-amber-100"
                          : "border-amber-300/15 bg-black/25 text-amber-200/70 hover:border-amber-300/40"
                      }`}
                    >
                      <Flame
                        className={`h-4 w-4 ${
                          lit ? "fill-amber-300 text-amber-300" : "text-amber-800"
                        }`}
                      />
                      <span className="mt-0.5">{num}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Celebrations */}
            <div>
              <p className="mb-2 text-center text-[11px] uppercase tracking-[0.25em] text-amber-200/75">
                Celebrations to attend
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {CELEBRATIONS.map((c) => {
                  const active = selectedEvents.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleEvent(c.id)}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-1 text-xs transition ${
                        active
                          ? "border-amber-300 bg-amber-300/20 text-amber-50"
                          : "border-amber-300/20 bg-black/25 text-amber-200/70 hover:border-amber-300/40"
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Dietary Preference */}
        <div>
          <p className="mb-2 text-center text-[11px] uppercase tracking-[0.25em] text-amber-200/75">
            At the feast
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {DIETARY_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDietary(opt)}
                aria-pressed={dietary === opt}
                className={`rounded-lg border px-2.5 py-2 text-xs transition ${
                  dietary === opt
                    ? "border-amber-300 bg-amber-300/20 text-amber-50"
                    : "border-amber-300/20 bg-black/25 text-amber-200/75 hover:border-amber-300/40"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <p role="alert" className="text-center text-sm text-rose-300">
            {errorMsg}
          </p>
        )}

        {status === "CONFIRMED" ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-100">
            <CheckCircle2 className="h-5 w-5 text-emerald-300" />
            <span>
              Your reply is sealed, {name.trim()}!{" "}
              {attending
                ? `${guestCount} seat${guestCount > 1 ? "s" : ""} reserved.`
                : "We will hold you in our thoughts."}
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 pt-1">
            {/* Pointer Hold Wax Seal + Standard Keyboard Submit */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onPointerDown={startHold}
                onPointerUp={cancelHold}
                onPointerLeave={cancelHold}
                onPointerCancel={cancelHold}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    void submitReply();
                  }
                }}
                disabled={status === "SENDING"}
                className="relative inline-flex items-center gap-3 rounded-full border border-amber-300/40 bg-black/35 py-2 pl-2 pr-5 text-sm text-amber-100 transition hover:border-amber-300 disabled:opacity-60"
              >
                <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-rose-600 to-rose-900 font-serif text-xs font-bold text-amber-200 shadow-inner">
                  P·R
                  {holdProgress > 0 && (
                    <svg className="absolute -inset-1 h-[52px] w-[52px] -rotate-90" viewBox="0 0 52 52">
                      <circle
                        cx="26"
                        cy="26"
                        r="23"
                        fill="none"
                        stroke="#fcd34d"
                        strokeWidth="3"
                        strokeDasharray={144.5}
                        strokeDashoffset={144.5 * (1 - holdProgress)}
                      />
                    </svg>
                  )}
                </span>
                <span>
                  {status === "SENDING"
                    ? "Sealing reply..."
                    : status === "RETRY"
                      ? "Hold to retry seal"
                      : "Hold to seal your reply"}
                </span>
              </button>

              <button
                type="submit"
                disabled={status === "SENDING"}
                className="rounded-full border border-amber-300/30 bg-amber-300/15 px-4 py-2 text-xs uppercase tracking-[0.16em] text-amber-100 transition hover:bg-amber-300/25 disabled:opacity-50"
              >
                Submit Reply
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
