export function rand(n: number): number {
  return Math.floor(Math.random() * n);
}

export function pick<T>(arr: readonly T[]): T {
  return arr[rand(arr.length)];
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

export function between(min: number, max: number): number {
  return min + rand(max - min + 1);
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/**
 * Deck that hands out items without repetition until every item was drawn once.
 * Drawn items are remembered per key in localStorage (as short hashes), so a reload,
 * a level change or re-entering a game does not bring old cards back.
 */
export class Deck<T> {
  private hashes: string[];
  private seen: Set<string>;
  constructor(
    private key: string,
    private items: readonly T[],
  ) {
    this.hashes = items.map((x) => hash(JSON.stringify(x)));
    this.seen = new Set(load(key));
  }

  draw(): T | undefined {
    if (this.items.length === 0) return undefined;
    let free = this.hashes.flatMap((h, i) => (this.seen.has(h) ? [] : [i]));
    if (!free.length) {
      for (const h of this.hashes) this.seen.delete(h);
      free = this.hashes.map((_, i) => i);
    }
    // Zuerst die Stufe gleich verteilt ziehen, sonst gehen kleine Stapel (Eskalation, Spicy) in den großen unter.
    const levels = new Set(this.items.map(levelOf));
    if (levels.size > 1) {
      const l = pick([...levels]);
      const same = this.hashes.flatMap((_, i) => (levelOf(this.items[i]) === l ? [i] : []));
      free = same.filter((i) => !this.seen.has(this.hashes[i]));
      if (!free.length) {
        for (const i of same) this.seen.delete(this.hashes[i]);
        free = same;
      }
    }
    const i = pick(free);
    this.seen.add(this.hashes[i]);
    save(this.key, this.seen);
    return this.items[i];
  }
}

const levelOf = (x: unknown) => (x as { l?: number } | null)?.l;

function hash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

function load(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem('deck:' + key) ?? '[]') as string[];
  } catch {
    return [];
  }
}

function save(key: string, seen: Set<string>) {
  try {
    localStorage.setItem('deck:' + key, JSON.stringify([...seen]));
  } catch {
    /* storage full or blocked: deck still works for this session */
  }
}

const decks = new Map<string, { items: readonly unknown[]; deck: Deck<unknown> }>();

export function getDeck<T>(key: string, items: readonly T[]): Deck<T> {
  const cached = decks.get(key);
  if (cached && cached.items === items) return cached.deck as Deck<T>;
  const deck = new Deck(key, items);
  decks.set(key, { items, deck: deck as Deck<unknown> });
  return deck;
}

/** Draw n items from the persistent no-repeat deck for key. */
export function drawN<T>(key: string, items: readonly T[], n: number): T[] {
  const d = getDeck(key, items);
  return Array.from({ length: Math.min(n, items.length) }, () => d.draw() as T);
}
