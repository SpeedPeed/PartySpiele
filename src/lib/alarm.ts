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
