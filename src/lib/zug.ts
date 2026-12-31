export type Zug = { sieger: number } | { team: number; imSpiel: number[] };

/**
 * Wer ist nach `team` dran? Gewonnen wird erst, wenn die Runde fertig ist und ein Team allein vorne liegt.
 * Bei Gleichstand am Ziel spielen nur noch die Führenden weiter (Stechen).
 */
export function naechsterZug(team: number, punkte: number[], imSpiel: number[], ziel: number): Zug {
  const i = imSpiel.indexOf(team);
  if (i + 1 < imSpiel.length) return { team: imSpiel[i + 1], imSpiel };
  const max = Math.max(...imSpiel.map((t) => punkte[t]));
  if (max < ziel) return { team: imSpiel[0], imSpiel };
  const vorne = imSpiel.filter((t) => punkte[t] === max);
  return vorne.length === 1 ? { sieger: vorne[0] } : { team: vorne[0], imSpiel: vorne };
}
