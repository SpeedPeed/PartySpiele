import { ENTWEDER_ODER } from '../src/data/entwederOder';
import { GAUDI_MIX } from '../src/data/gaudiMix';
import { PFLICHT } from '../src/data/pflicht';
import { vorschlag, phaseAt } from '../src/lib/abend';
import { fill, giveaway, ownPenalty, plain, regelText, secondsOf } from '../src/lib/format';
import { Deck } from '../src/lib/random';
import { undoLast, type Player, type StatKey } from '../src/lib/store';
import { awards } from '../src/lib/titel';
import { needsWater } from '../src/lib/wasser';
import { naechsterZug } from '../src/lib/zug';

function eq(a: unknown, b: unknown, what: string) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${what}: ${JSON.stringify(a)} statt ${JSON.stringify(b)}`);
}
const P = (id: string, noAlcohol = false): Player => ({ id, name: id.toUpperCase(), avatar: '', color: '', noAlcohol });
const [a, b, c] = [P('a', true), P('b'), P('c')];

// Alkoholfrei: Es zählt, wer im Satz gemeint ist.
const f = (t: string, cur: Player | null = a, fixed = {}) => plain(fill(t, { players: [a, b, c], current: cur, drinkMode: true, fixed }).text);
eq(f('{p} nimmt {s:2}.'), 'A nimmt 2 Strafpunkte.', 'alkoholfrei selbst');
eq(f('{p} verteilt {s:2}.'), 'A verteilt 2 Schlucke.', 'verteilen bleibt Schluck');
eq(f('Tanz! Oder nimm {ex}.'), 'Tanz! Oder nimm 10 Strafpunkte.', 'Ex alkoholfrei');
eq(f('{p}, wetten? {p2} nimmt {s:1}.', b, { p2: a }), 'B, wetten? A nimmt 1 Strafpunkt.', 'Nebenperson alkoholfrei');
eq(f('Wer verliert, nimmt {s:3}.', null), 'Wer verliert, nimmt 3 Schlucke.', 'niemand Bestimmtes');

// Strafe und Belohnung
eq(ownPenalty('Sing was. Danach verteilst du {s:2}.'), null, 'reine Belohnung');
eq(ownPenalty('Sing was oder nimm {s:4}.'), 4, 'Strafe');
eq(ownPenalty('{p} nimmt {ex}.'), 10, 'Ex');
eq(giveaway('Danach verteilst du {s:3}.'), 3, 'verteilen');

// Zeitangaben
eq(['30 Sekunden', 'eine Minute lang', '20-Sekunden-Striptease', 'zehn Sekunden', 'halbe Minute', '2 Minuten', '30 Minuten', 'eine Runde'].map(secondsOf), [30, 60, 20, 10, 30, 120, null, null], 'secondsOf');

// Kleine Stufen gehen nicht unter und alles kommt dran, bevor sich etwas wiederholt.
const items = [...Array.from({ length: 95 }, (_, i) => ({ t: 'x' + i, l: 1 })), ...Array.from({ length: 5 }, (_, i) => ({ t: 'y' + i, l: 3 }))];
const deck = new Deck('t', items);
const drawn = Array.from({ length: 100 }, () => deck.draw()!);
const l3 = drawn.filter((x) => x.l === 3).length;
if (l3 < 25 || l3 > 75) throw new Error('Stufen nicht gleich verteilt: ' + l3);
const flat = new Deck('u', ['a', 'b', 'c']);
eq([flat.draw(), flat.draw(), flat.draw()].sort(), ['a', 'b', 'c'], 'keine Wiederholung');

// Rückgängig nimmt die ganze letzte Gruppe zurück.
const S = { sips: 5, points: 0, done: 0, refused: 1, wins: 0 };
const u = undoLast({ a: S, b: S }, [
  { id: 'b', key: 'sips', n: 1, t: 1, g: 1 },
  { id: 'a', key: 'refused', n: 1, t: 2, g: 2 },
  { id: 'a', key: 'sips', n: 3, t: 2, g: 2 },
]);
eq([u.stats.a.sips, u.stats.a.refused, u.stats.b.sips, u.log.length], [2, 0, 5, 1], 'undoLast');

// Siegerehrung: alle bekommen genau einen Titel, der Fahrer einen passenden.
const w = awards([a, b, c], { b: { ...S, sips: 9 } });
eq(w.map((x) => x.player.id).sort(), ['a', 'b', 'c'], 'ein Titel pro Person');
eq(w.find((x) => x.player === a)!.name, 'Klarer Kopf', 'Titel alkoholfrei');

eq(regelText('Sie trinkt 2 Schlucke, falsch = trinken.', false), 'Sie kassiert 2 Strafpunkte, falsch = kassieren.', 'Regeltext alkoholfrei');

// Abend-Regie
eq([0, 100, 200, 400].map((m) => phaseAt(m).name), ['Aufwärmen', 'Hauptrunde', 'Späte Runde', 'Ausklang'], 'Phasen');
for (let i = 0; i < 50; i++) if (vorschlag(100, ['gericht'], () => true) === 'gericht') throw new Error('dasselbe Spiel zweimal');
eq(vorschlag(100, [], (id) => id === 'tabu'), 'tabu', 'nur erlaubte Spiele');

// Jugendfreie Stufen
for (const x of [...PFLICHT, ...ENTWEDER_ODER, ...GAUDI_MIX]) if (x.l < 3 && /striptease|unterwäsche/i.test(JSON.stringify(x))) throw new Error('nicht jugendfrei: ' + JSON.stringify(x));

// Wasser-Bremse: mehr als 12 Schlucke in 30 Minuten, höchstens einmal pro 30 Minuten
{
  const now = 1e12;
  const min = 60_000;
  const b = (n: number, vor: number, key: StatKey = 'sips') => ({ id: 'a', key, n, t: now - vor * min, g: 1 });
  const a = [{ id: 'a', noAlcohol: false }];
  eq(needsWater(a, [b(7, 5), b(5, 1)], {}, now), undefined, 'Wasser-Bremse');
  eq(needsWater(a, [b(7, 5), b(6, 1)], {}, now)?.id, 'a', 'Wasser-Bremse');
  eq(needsWater(a, [b(7, 31), b(6, 1)], {}, now), undefined, 'Wasser-Bremse');
  eq(needsWater(a, [b(13, 5), b(-1, 1)], {}, now), undefined, 'Wasser-Bremse');
  eq(needsWater(a, [b(13, 5, 'points')], {}, now), undefined, 'Wasser-Bremse');
  eq(needsWater(a, [b(13, 5)], { a: now - 29 * min }, now), undefined, 'Wasser-Bremse');
  eq(needsWater(a, [b(13, 5)], { a: now - 30 * min }, now)?.id, 'a', 'Wasser-Bremse');
  eq(needsWater([{ id: 'a', noAlcohol: true }], [b(13, 5)], {}, now), undefined, 'Wasser-Bremse');
}

// Activity: Runde fertig spielen, bei Gleichstand Stechen
{
  eq(naechsterZug(0, [10, 9], [0, 1], 10), { team: 1, imSpiel: [0, 1] }, 'Activity-Runde');
  eq(naechsterZug(1, [10, 9], [0, 1], 10), { sieger: 0 }, 'Activity-Runde');
  eq(naechsterZug(2, [11, 5, 11], [0, 1, 2], 10), { team: 0, imSpiel: [0, 2] }, 'Activity-Runde');
  eq(naechsterZug(2, [11, 5, 12], [0, 2], 10), { sieger: 2 }, 'Activity-Runde');
  eq(naechsterZug(1, [3, 9], [0, 1], 10), { team: 0, imSpiel: [0, 1] }, 'Activity-Runde');
}
