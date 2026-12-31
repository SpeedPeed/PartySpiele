/** Raum-Logik ohne React und Netz, damit sie sich prüfen lässt. */
import type { Level } from '../data/types';
import { sips } from '../lib/format';
import type { Bilanz, Member, OnlineCtx, OnlineGameDef } from './types';

/** Zeile in der Abend-Wertung. Name und Avatar bleiben, auch wenn die Person schon weg ist. */
export interface AbendRow {
  name: string;
  avatar: string;
  siege: number;
  strafen: number;
}

export interface RoomState {
  /** Amtszeit: steigt mit jeder Host-Übergabe. Der Stand mit der höheren Amtszeit gilt. */
  term: number;
  host: string;
  seq: number;
  gameId: string | null;
  game: unknown;
  drinkMode: boolean;
  levels: Level[];
  /** Raum-Uhrzeit, zu der die Auflösung von selbst weitergeht. */
  nextAt: number | null;
  abend: Record<string, AbendRow>;
  /** Schlucke, die jemand noch verteilen darf. */
  geben: Record<string, number>;
  /** Schon verarbeitete Aktionen (gegen Wiederholungen). */
  done: string[];
}

export interface Msg {
  id?: string;
  /** Spielstelle, für die die Aktion gedacht war. */
  stage?: string;
  a: { type: string; from: string };
}

export const newRoom = (host: string, drinkMode: boolean, levels: Level[]): RoomState => ({
  term: host ? 1 : 0,
  host,
  seq: host ? 0 : -1,
  gameId: null,
  game: null,
  drinkMode,
  levels,
  nextAt: null,
  abend: {},
  geben: {},
  done: [],
});

type Version = Pick<RoomState, 'term' | 'host' | 'seq'>;

/** Gilt a statt b? Zuerst zählt die Amtszeit, bei gleichzeitiger Übernahme die größere Host-ID. */
export function newer(a: Version, b: Version): boolean {
  if (a.term !== b.term) return a.term > b.term;
  if (a.host !== b.host) return a.host > b.host;
  return a.seq > b.seq;
}

/** Stelle im Spiel: ändert sich, sobald alte Eingaben nicht mehr gemeint sein können. */
export function stageOf(r: Pick<RoomState, 'gameId' | 'game'>): string {
  const g = (r.game ?? {}) as Record<string, unknown>;
  return [r.gameId, g.game, g.phase, g.round, g.idx, g.turnNo, g.night, g.stepIdx, g.speak, g.runoff && 'stich'].join();
}

export const phaseOf = (r: Pick<RoomState, 'game'>) => (r.game as { phase?: string } | null)?.phase;

const HOST_ONLY = ['start', 'next', 'again', 'opts', 'continue', 'startVote', 'endTime', 'force', 'kick'];

/** Mehr sammelt sich nicht an, sonst trifft es am Ende eine Person auf einmal. */
const MAX_GIVE = 3;

function book(r: RoomState, players: Member[], b: Bilanz): RoomState {
  const abend = { ...r.abend };
  let geben = r.geben;
  const row = (id: string, key: 'siege' | 'strafen', n: number) => {
    const p = players.find((x) => x.id === id);
    const old = abend[id] ?? (p && { name: p.name, avatar: p.avatar, siege: 0, strafen: 0 });
    if (old) abend[id] = { ...old, ...(p && { name: p.name, avatar: p.avatar }), [key]: old[key] + n };
  };
  for (const [id, n] of Object.entries(b.strafen ?? {})) row(id, 'strafen', n);
  for (const [id, n] of Object.entries(b.siege ?? {})) row(id, 'siege', n);
  for (const [id, n] of Object.entries(b.geben ?? {})) geben = { ...geben, [id]: Math.min(MAX_GIVE, (geben[id] ?? 0) + n) };
  return { ...r, abend, geben };
}

/** Verarbeitet eine Aktion am Host. Gibt denselben Stand zurück, wenn sich nichts ändert. */
export function step(r: RoomState, { id, stage, a }: Msg, ctx: OnlineCtx, def?: OnlineGameDef): RoomState {
  if (id && r.done.includes(id)) return r;
  if (stage !== undefined && stage !== stageOf(r)) return r;
  if (HOST_ONLY.includes(a.type) && a.from !== r.host) return r;
  let next = r;
  if (a.type === 'gib') {
    const to = (a as unknown as { to: string }).to;
    if ((r.geben[a.from] ?? 0) > 0 && to !== a.from && ctx.players.some((p) => p.id === to)) next = book(r, ctx.players, { strafen: { [to]: 1 }, geben: { [a.from]: -1 } });
  } else if (def && r.game != null) {
    let action: { type: string; from: string } = a;
    if (a.type === 'force') {
      action = { type: 'tick', from: a.from };
      ctx = { ...ctx, force: true };
    } else if (a.type === 'tick' && r.nextAt && ctx.now >= r.nextAt && ctx.players.length >= def.minPlayers) action = { type: 'next', from: r.host };
    const game = def.reduce(r.game, action, ctx);
    if (game !== r.game) {
      next = { ...r, game };
      const phase = phaseOf(next);
      if (phase !== phaseOf(r)) {
        next.nextAt = def.auto?.phase === phase ? ctx.now + def.auto!.secs * 1000 : null;
        const b = def.bilanz?.(game, ctx.players);
        if (b) next = book(next, ctx.players, b);
      }
    }
  }
  return next !== r && id ? { ...next, done: [...next.done, id].slice(-40) } : next;
}

/* ---------------------------------------------------------------- Anwesenheit */

/** So lange zählt jemand nach einem Verbindungsabriss noch als dabei. */
export const GRACE_MS = 30_000;

export interface Entry {
  m: Member;
  offAt: number | null;
  /** Hat „Verlassen“ gedrückt. */
  bye: boolean;
}

/** Gleicht die bekannten Leute mit der Anwesenheitsliste des Servers ab. */
export function syncEntries(known: Map<string, Entry>, here: Member[], now: number) {
  for (const m of here) {
    const e = known.get(m.id);
    // Die Abmeldung kommt vor dem Verschwinden aus der Liste an.
    if (e?.bye && e.m.joinedAt === m.joinedAt) continue;
    known.set(m.id, { m, offAt: null, bye: false });
  }
  const ids = new Set(here.map((m) => m.id));
  for (const e of known.values()) if (!ids.has(e.m.id)) e.offAt ??= now;
}

/** Wer ist da oder erst kurz weg? */
export const present = (known: Map<string, Entry>, now: number) => [...known.values()].filter((e) => !e.bye && (e.offAt === null || now - e.offAt < GRACE_MS));

/** Wer spielt mit? Host zuerst, dann nach Ankunft; gleiche Namen werden nummeriert. */
export function membersOf(known: Map<string, Entry>, host: string, now: number): Member[] {
  const count = new Map<string, number>();
  const here = new Set(present(known, now));
  return [...known.values()]
    .sort((a, b) => a.m.joinedAt - b.m.joinedAt || (a.m.id < b.m.id ? -1 : 1))
    .map((e) => {
      const key = e.m.name.toLowerCase();
      const n = (count.get(key) ?? 0) + 1;
      count.set(key, n);
      return { e, m: { ...e.m, name: n > 1 ? `${e.m.name} ${n}` : e.m.name, host: e.m.id === host, offline: e.offAt !== null } };
    })
    .filter(({ e }) => here.has(e))
    .map(({ m }) => m)
    .sort((a, b) => Number(b.host) - Number(a.host));
}

/* ---------------------------------------------------------------- Wertung und Strafen */

/** Platz bei Punkten: gleiche Punkte = gleicher Platz. */
export const rankOf = (scores: Record<string, number>, ids: string[], id: string) => 1 + ids.filter((x) => (scores[x] ?? 0) > (scores[id] ?? 0)).length;

/** Abend-Punkte für ein Spiel mit Endstand: Sieg 3, zweiter Platz 1; der letzte Platz bekommt 3 Strafen. */
export function finalBilanz(scores: Record<string, number>, players: Member[]): Bilanz {
  const ids = players.map((p) => p.id);
  const val = (id: string) => scores[id] ?? 0;
  const max = Math.max(0, ...ids.map(val));
  if (!max) return { strafen: each(ids, 1) };
  const second = Math.max(0, ...ids.map(val).filter((v) => v < max));
  const min = Math.min(...ids.map(val));
  return {
    siege: { ...each(second ? ids.filter((id) => val(id) === second) : [], 1), ...each(ids.filter((id) => val(id) === max), 3) },
    strafen: each(min < max ? ids.filter((id) => val(id) === min) : [], 3),
  };
}

export const each = (ids: string[], n: number): Record<string, number> => Object.fromEntries(ids.map((id) => [id, n]));

/** Wer in dieser Runde am meisten geholt hat, darf einen Schluck verteilen. */
export function roundWinners(gained: Record<string, number>): Record<string, number> {
  const max = Math.max(0, ...Object.values(gained));
  return each(max ? Object.keys(gained).filter((id) => gained[id] === max) : [], 1);
}

/** „2 Schlucke“, für alkoholfreie Personen „2 Strafpunkte“, in gemischten Gruppen beides. */
export function strafe(n: number, drinkMode: boolean, who: Member[]): string {
  const dry = who.filter((m) => m.noAlcohol).length;
  if (!drinkMode || (dry && dry === who.length)) return sips(n, false);
  return sips(n, true) + (dry ? ` (🥤 = Strafpunkt${n === 1 ? '' : 'e'})` : '');
}
