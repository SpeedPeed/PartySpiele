import { useEffect } from 'react';

let holds = 0;
let busies = 0;

/** Ein Overlay (Regeln, Spielerliste, Alarm) liegt über dem Spiel: Timer stehen still. */
export const held = () => holds > 0;
/** Geheimbildschirm oder laufender Timer: Chaos-Alarm und Wasser-Bremse warten. */
export const busy = () => busies > 0;

export function useHold(on: boolean) {
  useEffect(() => {
    if (!on) return;
    holds++;
    return () => void holds--;
  }, [on]);
}

export function useBusy(on: boolean) {
  useEffect(() => {
    if (!on) return;
    busies++;
    return () => void busies--;
  }, [on]);
}
