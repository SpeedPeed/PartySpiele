import { useStored } from './hooks';
import { pick } from './random';

/** Abend-Regie: welche Spiele zu welcher Stunde des Abends passen. */
const PHASEN: { bis: number; name: string; ids: string[] }[] = [
  { bis: 60, name: 'Aufwärmen', ids: ['entweder-oder', 'ich-hab-noch-nie', 'wer-wuerde-eher', 'kennst-du-mich', 'zeitung'] },
  { bis: 180, name: 'Hauptrunde', ids: ['gaudi-mix', 'gericht', 'prophet', 'busfahrer', 'falscher-ton', 'tabu', 'experten', 'rueckwaerts'] },
  { bis: 270, name: 'Späte Runde', ids: ['wahrheit-pflicht', 'heisser-stuhl', 'paranoia', 'gaudi-mix', 'bruellduell', 'blindzeichner'] },
  { bis: Infinity, name: 'Ausklang', ids: ['deep-talk', 'ich-hab-noch-nie', 'geschichten-kette', 'wer-wuerde-eher'] },
];

/** Nach so vielen Minuten schlägt die App einen Wechsel vor. */
export const WECHSEL_MIN = 15;

export interface Abend {
  start: number;
  /** Beginn des laufenden Spiels. */
  since: number;
  played: string[];
  next: string;
}

export const phaseAt = (minutes: number) => PHASEN.find((p) => minutes < p.bis)!;

/** Nächstes Spiel: passend zur Uhrzeit, genug Leute, möglichst noch nicht gespielt und nie dasselbe zweimal hintereinander. */
export function vorschlag(minutes: number, played: string[], allowed: (id: string) => boolean, not?: string): string {
  const last = played[played.length - 1];
  const ids = phaseAt(minutes).ids.filter((id) => allowed(id) && id !== last && id !== not);
  const fresh = ids.filter((id) => !played.includes(id));
  return pick(fresh.length ? fresh : ids.length ? ids : ['ich-hab-noch-nie']);
}

export function useAbend() {
  return useStored<Abend | null>('gaudi-abend', null);
}
