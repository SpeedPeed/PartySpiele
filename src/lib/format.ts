import type { Level } from '../data/types';
import type { Player } from './store';
import { shuffle } from './random';

export const LEVELS: Record<Level, { name: string; emoji: string; color: string; desc: string }> = {
  1: { name: 'Harmlos', emoji: '😇', color: '#3dff6e', desc: 'Für Oma, Chef & Firmenfeier' },
  2: { name: 'Party', emoji: '🎉', color: '#19e3ff', desc: 'Frech, aber noch jugendfrei' },
  3: { name: 'Eskalation', emoji: '🔥', color: '#ff8a1f', desc: 'Peinlich, wild & ordentlich Schlucke' },
  4: { name: 'Spicy 18+', emoji: '🌶️', color: '#ff2e88', desc: 'Versaut – nur für Erwachsene' },
};

/** Markers used to highlight player names inside filled texts. */
export const NAME_START = '\u0001';
export const NAME_END = '\u0002';

export function sips(n: number, drinkMode: boolean): string {
  if (drinkMode) return n === 1 ? '1 Schluck' : `${n} Schlucke`;
  return n === 1 ? '1 Strafpunkt' : `${n} Strafpunkte`;
}

/** Feste Regeltexte für den Alkoholfrei-Modus umschreiben. */
export function regelText(t: string, drinkMode: boolean): string {
  if (drinkMode) return t;
  return t
    .replace(/Schlucken/g, 'Strafpunkten')
    .replace(/Schlucke\b/g, 'Strafpunkte')
    .replace(/Schluck\b/g, 'Strafpunkt')
    .replace(/\btrinkt\b/g, 'kassiert')
    .replace(/\btrinken\b/g, 'kassieren');
}

export function exText(drinkMode: boolean): string {
  return drinkMode ? 'ein ganzes Glas auf Ex' : '10 Strafpunkte';
}

export interface FillContext {
  players: Player[];
  current?: Player | null;
  drinkMode: boolean;
  /** Fixed names for {p2}/{p3} (e.g. so a rule's end text uses the same people). */
  fixed?: { p?: Player | null; p2?: Player | null; p3?: Player | null };
}

export interface Filled {
  text: string;
  p: Player | null;
  p2: Player | null;
  p3: Player | null;
}

/** Wie oft jemand heute schon als Nebenperson genannt wurde. */
const named = new Map<string, number>();

/** Der Satz, in dem die Stelle `at` steht, bis genau dorthin. */
const before = (text: string, at: number) => /[^.!?\n]*$/.exec(text.slice(0, at))![0];

/**
 * Schluck-Zahl, die der Karte nach die Person am Zug (oder die Verlierer) selbst nimmt.
 * null = die Karte nennt nur Belohnungen („verteilt {s:2}“) oder Strafen für andere.
 */
export function ownPenalty(text: string): number | null {
  for (const m of text.matchAll(/\{(?:s:(\d+)|ex)\}/g)) {
    if (!/verteil|diese person|\balle\b|\{p[23]\}/i.test(before(text, m.index))) return Number(m[1] ?? 10);
  }
  return null;
}

/** Zahl der Schlucke, die laut Karte verteilt werden dürfen (0 = keine). */
export function giveaway(text: string): number {
  for (const m of text.matchAll(/\{s:(\d+)\}/g)) if (/verteil/i.test(before(text, m.index))) return Number(m[1]);
  return 0;
}

const ZAHLWORT: Record<string, number> = { eine: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, zehn: 10, fünfzehn: 15, zwanzig: 20, dreißig: 30, sechzig: 60 };

/** Zeitangabe im Text in Sekunden, wenn sich ein Timer lohnt (höchstens 3 Minuten). */
export function secondsOf(text: string): number | null {
  const half = /halbe[nr]? Minute/i.test(text);
  const m = /(\d+|[a-zäöüß]+)[\s-]+(Sekunde|Minute)/i.exec(text);
  if (half) return 30;
  const n = m && (Number(m[1]) || ZAHLWORT[m[1].toLowerCase()]);
  if (!m || !n) return null;
  const s = m[2].toLowerCase() === 'minute' ? n * 60 : n;
  return s >= 5 && s <= 180 ? s : null;
}

const mark = (p: Player | null, fallback: string) => (p ? NAME_START + p.name + NAME_END : fallback);

/** Ersetzt {p} {p2} {p3} {s:N} {ex} in einem Text. */
export function fill(text: string, ctx: FillContext): Filled {
  const p = ctx.fixed?.p ?? ctx.current ?? null;
  // Wer bisher am seltensten Nebenperson war, kommt zuerst dran.
  const count = (x: Player) => named.get(x.id) ?? 0;
  const others = shuffle(ctx.players.filter((x) => x.id !== p?.id)).sort((a, b) => count(a) - count(b));
  const p2 = ctx.fixed?.p2 ?? others[0] ?? null;
  const p3 = ctx.fixed?.p3 ?? others.find((x) => x.id !== p2?.id) ?? null;
  if (p2 && !ctx.fixed?.p2 && text.includes('{p2}')) named.set(p2.id, count(p2) + 1);
  if (p3 && !ctx.fixed?.p3 && text.includes('{p3}')) named.set(p3.id, count(p3) + 1);

  // Wer alkoholfrei spielt, bekommt Strafpunkte statt Schlucke: entscheidend ist die zuletzt genannte Person im Satz.
  const drinks = (at: number) => {
    const s = before(text, at);
    if (/verteil/i.test(s)) return ctx.drinkMode;
    const tag = [...s.matchAll(/\{(p[23]?)\}/g)].pop()?.[1];
    const who = tag ? { p, p2, p3 }[tag as 'p' | 'p2' | 'p3'] : /\{p2\}/.test(text) ? null : p;
    return ctx.drinkMode && !who?.noAlcohol;
  };
  const out = text
    .replace(/\{(?:s:(\d+)|ex)\}/g, (_, n: string | undefined, at: number) => (n ? sips(Number(n), drinks(at)) : exText(drinks(at))))
    .replace(/\{p3\}/g, mark(p3, 'jemand anderes'))
    .replace(/\{p2\}/g, mark(p2, 'jemand'))
    .replace(/\{p\}/g, mark(p, 'du'));
  return { text: out, p, p2, p3 };
}

export function plain(text: string): string {
  return text.split(NAME_START).join('').split(NAME_END).join('');
}

/** Upper-cases the first visible character (names may start with a marker). */
export function capFirst(text: string): string {
  const i = text[0] === NAME_START ? 1 : 0;
  return text.slice(0, i) + text.charAt(i).toUpperCase() + text.slice(i + 1);
}
