/**
 * Raum-Uhr: Alle Handys rechnen mit der Uhr des Hosts. Ohne Host steht sie still,
 * damit nach einer Übergabe oder einem Neustart niemand Zeit verliert.
 */
let offset = 0;
let samples: number[] = [];
let last = 0;

export const roomNow = () => Date.now() - offset;
/** Letzte vom Host gehörte Raum-Zeit. */
export const lastHeard = () => last;

/** Gast: Raum-Zeit vom Host übernehmen. Das kleinste der letzten Ergebnisse hat die kürzeste Laufzeit. */
export function heard(hostNow: number) {
  const d = Date.now() - hostNow;
  if (samples.length && Math.abs(d - Math.min(...samples)) > 1500) samples = [];
  samples = [...samples.slice(-9), d];
  offset = Math.min(...samples);
  last = hostNow;
}

/** Host: Uhr läuft ab dieser Raum-Zeit weiter. */
export function resumeAt(t: number) {
  offset = Date.now() - t;
  samples = [];
  last = t;
}
