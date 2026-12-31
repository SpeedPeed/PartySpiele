import type { Booking, Player } from './store';

const FENSTER_MS = 30 * 60_000;
const GRENZE = 12;

/** Wasser-Bremse: wer in den letzten 30 Minuten mehr als 12 Schlucke hatte und so lange keinen Hinweis bekam. */
export function needsWater<P extends Pick<Player, 'id' | 'noAlcohol'>>(players: P[], log: Booking[], shown: Record<string, number>, now = Date.now()): P | undefined {
  return players.find((p) => {
    if (p.noAlcohol || now - (shown[p.id] ?? 0) < FENSTER_MS) return false;
    const n = log.reduce((sum, b) => (b.id === p.id && b.key === 'sips' && now - b.t < FENSTER_MS ? sum + b.n : sum), 0);
    return n > GRENZE;
  });
}
