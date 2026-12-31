import type { Level } from '../data/types';

/** Laufende Geheimaufträge des Abends, gespeichert unter diesem Schlüssel. */
export const MISSION_KEY = 'gaudi-auftraege';
export interface Mission {
  text: string;
  l: Level;
}
export interface MissionState {
  missions: Record<string, Mission>;
  score: Record<string, number>;
}

export function hasMissions(): boolean {
  try {
    const s = JSON.parse(localStorage.getItem(MISSION_KEY) ?? 'null') as MissionState | null;
    return !!s && Object.keys(s.missions).length > 0;
  } catch {
    return false;
  }
}
