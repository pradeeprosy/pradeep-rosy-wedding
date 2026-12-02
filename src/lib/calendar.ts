import { WEDDING_TIME } from "@/data/weddingData";

function toUtcCompact(isoString: string): string {
  const date = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

export function getGoogleCalendarUrl(): string {
  const start = toUtcCompact(WEDDING_TIME.startISO);
  const end = toUtcCompact(WEDDING_TIME.endISO);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: WEDDING_TIME.title,
    dates: `${start}/${end}`,
    details: WEDDING_TIME.description,
    location: WEDDING_TIME.location,
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadWeddingIcs(): void {
  const start = toUtcCompact(WEDDING_TIME.startISO);
  const end = toUtcCompact(WEDDING_TIME.endISO);
  const stamp = toUtcCompact(new Date().toISOString());

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pradeep & Rosy//Tamil Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:pradeep-rosy-muhurtham-2027@chennai.wedding`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${WEDDING_TIME.title}`,
    `DESCRIPTION:${WEDDING_TIME.description}`,
    `LOCATION:${WEDDING_TIME.location}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pradeep-rosy-muhurtham.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  completed: boolean;
}

export function getMuhurthamCountdown(nowMs = Date.now()): CountdownParts {
  const targetMs = new Date(WEDDING_TIME.startISO).getTime();
  const remainingSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const days = Math.floor(remainingSec / 86400);
  const hours = Math.floor((remainingSec % 86400) / 3600);
  const minutes = Math.floor((remainingSec % 3600) / 60);
  const seconds = remainingSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  return {
    days: String(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    completed: remainingSec === 0,
  };
}
