import { statsOf, type Player, type PlayerStats } from './store';

export interface Title {
  emoji: string;
  name: string;
  desc: string;
  key: keyof PlayerStats;
}

export const TITLES: Title[] = [
  { emoji: '🏆', name: 'Gaudi-Champion', desc: 'Die meisten Siege', key: 'wins' },
  { emoji: '🕵️', name: 'Meisterhirn', desc: 'Die meisten Punkte', key: 'points' },
  { emoji: '🦁', name: 'Mutigste Sau', desc: 'Die meisten erledigten Aufgaben', key: 'done' },
  { emoji: '🧽', name: 'Schwamm des Abends', desc: 'Am meisten kassiert', key: 'sips' },
  { emoji: '🛑', name: 'Weiß, was genug ist', desc: 'Am öftesten Nein gesagt', key: 'refused' },
];

/** Für alle ohne Bestwert: Niemand geht ohne Titel heim. */
const TROST = [
  { emoji: '💛', name: 'Gute Seele der Runde', desc: 'Ohne dich wär’s nur halb so lustig gewesen' },
  { emoji: '🎭', name: 'Geheimfavorit', desc: 'Unauffällig dabei, überall mittendrin' },
  { emoji: '🪩', name: 'Stimmungskanone', desc: 'Hat den Raum zusammengehalten' },
  { emoji: '🧊', name: 'Coolste Socke', desc: 'Durch nichts aus der Ruhe zu bringen' },
  { emoji: '👂', name: 'Bestes Publikum', desc: 'Hat an den richtigen Stellen gelacht' },
  { emoji: '🌟', name: 'Star von morgen', desc: 'Beim nächsten Mal wird abgeräumt' },
];
const FAHRER = { emoji: '🚗', name: 'Klarer Kopf', desc: 'Alkoholfrei durch den Abend. Respekt!' };

export interface Award {
  player: Player;
  emoji: string;
  name: string;
  desc: string;
}

/** Siegerehrung: jede Person bekommt genau einen Titel. */
export function awards(players: Player[], stats: Record<string, PlayerStats>): Award[] {
  const left = new Set(players);
  const out: Award[] = [];
  for (const { key, ...t } of TITLES) {
    let best: Player | null = null;
    for (const p of left) if (statsOf(stats, p.id)[key] > (best ? statsOf(stats, best.id)[key] : 0)) best = p;
    if (!best) continue;
    left.delete(best);
    out.push({ player: best, ...t });
  }
  let i = 0;
  const rest = [...left].map((player) => ({ player, ...(player.noAlcohol ? FAHRER : TROST[i++ % TROST.length]) }));
  // Die Bestwerte kommen als Höhepunkt zum Schluss.
  return [...rest, ...out.reverse()];
}
