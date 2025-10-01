// lib/time.ts
import { ORDER } from "./config";

export const now = () => new Date();

export const addMinutes = (d: Date, minutes: number) => new Date(d.getTime() + minutes * 60_000);

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const toDayKey = (d: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find(p => p.type === "year")?.value ?? "0000";
  const m = parts.find(p => p.type === "month")?.value ?? "01";
  const da = parts.find(p => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${da}`;
};

export const formatTime = (d: Date, locale: string, timeZone: string) =>
  new Intl.DateTimeFormat(locale, { timeZone, hour: "2-digit", minute: "2-digit" }).format(d);

export const formatDate = (d: Date, locale: string, timeZone: string) =>
  new Intl.DateTimeFormat(locale, { timeZone, year: "numeric", month: "short", day: "2-digit" }).format(d);

export const formatDateTime = (d: Date, locale: string, timeZone: string) =>
  new Intl.DateTimeFormat(locale, {
    timeZone,
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);

export const timeAgo = (from: Date, locale: string) => {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const diffSec = Math.round((from.getTime() - Date.now()) / 1000);
  const absSec = Math.abs(diffSec);
  if (absSec < 60) return rtf.format(diffSec, "second");
  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, "minute");
  const diffHr = Math.round(diffMin / 60);
  if (Math.abs(diffHr) < 24) return rtf.format(diffHr, "hour");
  const diffDay = Math.round(diffHr / 24);
  return rtf.format(diffDay, "day");
};

export const countdownParts = (target: Date) => {
  const total = target.getTime() - Date.now();
  const clamped = Math.max(0, total);
  const seconds = Math.floor((clamped / 1000) % 60);
  const minutes = Math.floor((clamped / (1000 * 60)) % 60);
  const hours = Math.floor((clamped / (1000 * 60 * 60)) % 24);
  const days = Math.floor(clamped / (1000 * 60 * 60 * 24));
  return { totalMs: total, days, hours, minutes, seconds, isPast: total <= 0 };
};

export const humanCountdown = (target: Date) => {
  const { days, hours, minutes, seconds, isPast } = countdownParts(target);
  if (isPast) return "00:00";
  if (days > 0) return `${days}d ${hours}h`;
  const p2 = (n: number) => String(n).padStart(2, "0");
  return `${p2(hours)}:${p2(minutes)}:${p2(seconds)}`;
};

export const etaMinutesFromQueue = (baseMinutes: number, queuedOrders: number) => {
  const b = baseMinutes || ORDER.eta.minMinutes;
  const { minMinutes, maxMinutes, queuePenaltyPerOrderMinutes } = ORDER.eta;
  const minutes = b + queuedOrders * queuePenaltyPerOrderMinutes;
  return clamp(minutes, minMinutes, maxMinutes);
};

export const etaAt = (start: Date, minutes: number) => addMinutes(start, minutes);

export const etaLabel = (etaAtDate: Date, locale: string, timeZone: string) =>
  formatTime(etaAtDate, locale, timeZone);

export const minutesBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 60_000);

export const ms = {
  second: 1000,
  minute: 60_000,
  hour: 3_600_000,
  day: 86_400_000,
};

export const cronNextRunInMs = (everyMinutes: number) => {
  const nowMs = Date.now();
  const mod = nowMs % (everyMinutes * ms.minute);
  return (everyMinutes * ms.minute) - mod;
};
