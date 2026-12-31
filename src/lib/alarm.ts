import { useSyncExternalStore } from 'react';
import { between } from './random';

/** Chaos-Alarm: läuft über alle Seiten hinweg und übersteht ein Neuladen. */
export interface Alarm {
  min: number;
  max: number;
  at: number;
}
const KEY = 'gaudi-alarm';
const subs = new Set<() => void>();
let alarm: Alarm | null = null;
try {
  alarm = JSON.parse(localStorage.getItem(KEY) ?? 'null');
} catch {
  /* kein Speicher */
}

/** Alarm zwischen min und max Minuten scharf stellen; null schaltet ihn aus. */
export function setAlarm(range: { min: number; max: number } | null) {
  alarm = range && { min: range.min, max: range.max, at: Date.now() + between(range.min * 60, range.max * 60) * 1000 };
  try {
    localStorage.setItem(KEY, JSON.stringify(alarm));
  } catch {
    /* kein Speicher */
  }
  subs.forEach((f) => f());
}

export const getAlarm = () => alarm;
export const useAlarm = () =>
  useSyncExternalStore((f) => {
    subs.add(f);
    return () => subs.delete(f);
  }, getAlarm);

/** Nächster Jahreswechsel; am 1. Jänner bis Mittag noch der gerade vergangene. */
export function newYear(now = new Date()): Date {
  const justNow = now.getMonth() === 0 && now.getDate() === 1 && now.getHours() < 12;
  return new Date(now.getFullYear() + (justNow ? 0 : 1), 0, 1);
}

/** Jahr, für das gerade Vorsätze gelten: bis Juni das laufende, danach das nächste. */
export const vorsatzJahr = (now = new Date()) => now.getFullYear() + (now.getMonth() < 6 ? 0 : 1);

/**
 * Countdown zeigen? left = Sekunden bis Mitternacht (danach negativ).
 * gone: 0 = nie geschlossen, 1 = davor ausgeblendet, 2 = nach Mitternacht geschlossen.
 */
export const showCountdown = (left: number, gone: 0 | 1 | 2) => left <= 60 && left > -120 && (gone === 0 || (gone === 1 && left <= 10));

/** Programm rund um Mitternacht: ab 23:50 die Vorsätze, ab 0:05 die Zeitung. */
export function programmAt(left: number): 'vorsatz' | 'zeitung' | null {
  if (left <= 600 && left > 120) return 'vorsatz';
  return left <= -300 && left > -1800 ? 'zeitung' : null;
}
