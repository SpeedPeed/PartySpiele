import type { Level } from './types';

const AB_STUFE_3 = /\bnackt(?!schneck)|striptease|\bstrip|\bsex(?!y)|unterwäsche|\bfkk|tausch\S* .{0,40}kleidungsstück|kleidungsstück mit \{p2/i;

/** Stufe 1 und 2 versprechen „jugendfrei“: Nacktheit, Strip und Sex rutschen in Stufe 3. */
export function jugendfrei<T extends { l: Level }>(items: T[]): T[] {
  return items.map((x) => (x.l < 3 && AB_STUFE_3.test(JSON.stringify(x)) ? { ...x, l: 3 as Level } : x));
}
