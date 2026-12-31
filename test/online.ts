import { SPYFALL } from '../src/data/spyfall';
import { finalBilanz, GRACE_MS, membersOf, newer, newRoom, rankOf, stageOf, step, strafe, syncEntries, type Entry, type RoomState } from '../src/online/core';
import { ONLINE_GAMES } from '../src/online/games';
import { abstimmung } from '../src/online/games/abstimmung';
import { reveal } from '../src/online/games/antworten';
import { montagsmaler } from '../src/online/games/montagsmaler';
import { schaetzen } from '../src/online/games/schaetzen';
import { spyfall } from '../src/online/games/spyfall';
import { defaultOpts, undercover, whiteGuessOk } from '../src/online/games/undercover';
import { werwolf } from '../src/online/games/werwolf';
import type { Member, OnlineCtx, OnlineGameDef } from '../src/online/types';

function eq(a: unknown, b: unknown, what: string) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${what}: ${JSON.stringify(a)} statt ${JSON.stringify(b)}`);
}
const M = (id: string, x: Partial<Member> = {}): Member => ({ id, name: id.toUpperCase(), avatar: '', color: '', host: id === 'a', joinedAt: 0, ...x });
const all = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => M(id));
const ctx = (n: number, now = 1000, x: Partial<OnlineCtx> = {}): OnlineCtx => ({ players: all.slice(0, n), now, levels: [1], drinkMode: true, ...x });
const act = (d: OnlineGameDef, s: any, from: string, a: object, c: OnlineCtx) => d.reduce(s, { ...a, from } as any, c);

/* ---------- Raum: genau ein Host ---------- */
const v = (term: number, host: string, seq: number) => ({ term, host, seq });
eq(newer(v(2, 'b', 1), v(1, 'a', 99)), true, 'höhere Amtszeit gewinnt');
eq(newer(v(1, 'a', 100), v(2, 'b', 1)), false, 'alter Host kann nicht zurückdrängen');
eq([newer(v(2, 'c', 1), v(2, 'b', 9)), newer(v(2, 'b', 9), v(2, 'c', 1))], [true, false], 'gleichzeitige Übernahme: genau einer');
eq([newer(v(1, 'a', 2), v(1, 'a', 1)), newer(v(1, 'a', 1), v(1, 'a', 1))], [true, false], 'gleicher Host: neuere Nummer');

/* ---------- Aktionen ---------- */
const voteRoom: RoomState = { ...newRoom('a', true, [1]), gameId: 'abstimmung', game: abstimmung.init(ctx(3)) };
const vote = { id: 'x1', stage: stageOf(voteRoom), a: { type: 'vote', from: 'b', target: 'c' } };
const once = step(voteRoom, vote, ctx(3), abstimmung);
eq((once.game as any).votes, { b: 'c' }, 'Stimme zählt');
eq(step(once, vote, ctx(3), abstimmung) === once, true, 'Wiederholung wird erkannt');
eq(step(once, { ...vote, id: 'x2', stage: 'alt' }, ctx(3), abstimmung) === once, true, 'Aktion für eine alte Runde fällt weg');
eq(step(once, { a: { type: 'force', from: 'b' } }, ctx(3), abstimmung) === once, true, 'nur der Host überspringt');
const forced = step(once, { a: { type: 'force', from: 'a' } }, ctx(3), abstimmung);
eq([(forced.game as any).phase, forced.abend.c?.strafen, forced.nextAt], ['result', 1, 16000], 'ohne die Fehlenden: Auflösung, Strafe gebucht, Uhr läuft');
eq((step(forced, { a: { type: 'tick', from: 'a' } }, ctx(3, 16000), abstimmung).game as any).round, 2, 'geht von selbst weiter');
eq((step(voteRoom, { a: { type: 'tick', from: 'a' } }, ctx(3, 99999), abstimmung).game as any).phase, 'vote', 'keine Stimme: nächste Frage');
const giver: RoomState = { ...voteRoom, geben: { b: 1 } };
const given = step(giver, { id: 'g1', a: { type: 'gib', from: 'b', to: 'c' } as any }, ctx(3), abstimmung);
eq([given.geben.b, given.abend.c.strafen], [0, 1], 'verteilen');
eq(step(given, { id: 'g2', a: { type: 'gib', from: 'b', to: 'c' } as any }, ctx(3), abstimmung) === given, true, 'nicht mehr als erlaubt');

/* ---------- Anwesenheit ---------- */
const known = new Map<string, Entry>();
const max1 = M('m1', { name: 'Max', joinedAt: 1 });
const max2 = M('m2', { name: 'max', joinedAt: 2 });
syncEntries(known, [max2, max1], 0);
eq(membersOf(known, 'm2', 0).map((m) => [m.name, m.host]), [['max 2', true], ['Max', false]], 'gleiche Namen nummeriert, Host zuerst');
syncEntries(known, [max2], 0);
eq(membersOf(known, 'm2', GRACE_MS - 1).map((m) => !!m.offline), [false, true], 'kurz weg zählt noch mit');
eq(membersOf(known, 'm2', GRACE_MS).map((m) => m.name), ['max 2'], 'nach der Karenz weg, Name bleibt');
known.get('m2')!.bye = true;
syncEntries(known, [max2], 0);
eq(membersOf(known, 'm2', 0).map((m) => m.id), ['m1'], 'Verlassen gilt sofort');
syncEntries(known, [{ ...max2, joinedAt: 9 }], 0);
eq(membersOf(known, 'm2', 1).some((m) => m.id === 'm2'), true, 'und wieder da');

/* ---------- Ränge und Strafen ---------- */
eq(['a', 'b', 'c', 'd'].map((id) => rankOf({ a: 9, b: 5, c: 5 }, ['a', 'b', 'c', 'd'], id)), [1, 2, 2, 4], 'Gleichstand = gleicher Platz');
eq(finalBilanz({ a: 9, b: 5, c: 5 }, all.slice(0, 4)), { siege: { b: 1, c: 1, a: 3 }, strafen: { d: 3 } }, 'Endstand');
eq(finalBilanz({}, all.slice(0, 2)), { strafen: { a: 1, b: 1 } }, 'null Punkte: kein Sieg');
const dry = M('z', { noAlcohol: true });
eq([strafe(2, true, [dry]), strafe(1, true, [dry, all[0]]), strafe(2, true, [all[0]]), strafe(2, false, [all[0]])], ['2 Strafpunkte', '1 Schluck (🥤 = Strafpunkt)', '2 Schlucke', '2 Strafpunkte'], 'alkoholfrei');

/* ---------- Gaudi-Antworten ---------- */
const gaudi = (votes: Record<string, string>) => reveal({ votes, scores: {} } as any).gaudi;
eq([gaudi({ a: 'b', b: 'a', c: 'a', d: 'a' }), gaudi({ a: 'b', b: 'a' }), gaudi({ a: 'b', b: 'a', c: 'b' })], ['a', null, 'b'], 'GAUDI-Bonus ohne eigene Stimme');

/* ---------- Schätzmeister ---------- */
let sch: any = act(schaetzen, schaetzen.init(ctx(3)), 'a', { type: 'start', rounds: 8 }, ctx(3));
sch = act(schaetzen, sch, 'a', { type: 'answer', v: sch.qs[0].a }, ctx(3));
sch = act(schaetzen, sch, 'b', { type: 'answer', v: sch.qs[0].a + 5 }, ctx(3));
eq(act(schaetzen, sch, 'a', { type: 'tick' }, ctx(3, 99999)).farthest, ['c'], 'nichts getippt = am weitesten weg');

/* ---------- Montagsmaler ---------- */
const mm: any = act(montagsmaler, montagsmaler.init(ctx(3)), 'a', { type: 'start', passes: 1 }, ctx(3));
const ab: any = act(montagsmaler, mm, 'a', { type: 'tick' }, ctx(3, 1000, { players: all.slice(0, 3).filter((p) => p.id !== mm.drawer) }));
eq([ab.aborted, ab.drawn[mm.drawer]], [true, 0], 'abgebrochener Zug kommt zurück');

/* ---------- Undercover ---------- */
eq([3, 5, 8, 10].map(defaultOpts).map((o) => `${o.under}${o.white ? '+W' : ''}`), ['1', '1+W', '2+W', '3+W'], 'Voreinstellung');
const w = { civ: 'Golf', under: 'Tennis' };
eq([whiteGuessOk('golfe', w), whiteGuessOk('Tennis', w), whiteGuessOk('Wolf', { civ: 'Golf', under: 'Wolf' }), whiteGuessOk('', w)], [true, false, false, false], 'Mr. White tippt');
let un: any = act(undercover, undercover.init(ctx(4)), 'a', { type: 'start' }, ctx(4));
un = act(undercover, un, 'a', { type: 'tick' }, ctx(4, 40_000));
eq([un.phase, un.speak], ['describe', 0], 'Gesehen hat eine Uhr');
const [s0, s1] = un.order;
eq(act(undercover, un, s1, { type: 'say', word: 'x' }, ctx(4)) === un, true, 'nur wer dran ist');
un = act(undercover, un, s0, { type: 'say', word: 'Loch' }, ctx(4, 40_000));
eq([un.speak, un.said[s0]], [1, ['Loch']], 'Wort gemerkt');
eq(act(undercover, un, 'a', { type: 'kick', id: s0 }, ctx(4)).speak, 0, 'herausnehmen verschiebt die Reihe nicht');
for (let i = 0; i < 4; i++) un = act(undercover, un, 'a', { type: 'tick' }, ctx(4, 1e6 * (i + 2), { force: true }));
eq(un.phase, 'vote', 'nach der Diskussion von selbst zur Abstimmung');
un = act(undercover, un, 'a', { type: 'tick' }, ctx(4, 1e8));
eq([un.phase, un.lastOut], ['elimination', null], 'keine Stimmen: niemand fliegt');

/* ---------- Spyfall ---------- */
let sp: any = act(spyfall, spyfall.init(ctx(4)), 'a', { type: 'start' }, ctx(4));
eq([sp.choices.length, new Set(sp.choices).size, sp.choices.includes(sp.loc), sp.choices.every((i: number) => !!SPYFALL[i])], [24, 24, true, true], '24 Orte mit dem richtigen');
const [by, target] = ['a', 'b', 'c', 'd'].filter((id) => id !== sp.spy);
sp = act(spyfall, sp, by, { type: 'accuse', target }, ctx(4));
eq(act(spyfall, sp, 'a', { type: 'tick' }, ctx(4, 32_000)).phase, 'play', 'nicht abgestimmt = Nein');

/* ---------- Werwolf ---------- */
const roles = { a: 'wolf', b: 'seer', c: 'amor', d: 'villager', e: 'villager' };
const W = (x: object): any => ({ ...(werwolf.init(ctx(5)) as any), roles, alive: ['a', 'b', 'c', 'd', 'e'], phase: 'night', night: 1, steps: ['amor', 'lovers', 'wolves', 'seer'], stepMinEnd: 0, stepDeadline: 30_000, ...x });
const tick = (s: any, now: number) => act(werwolf, s, 'a', { type: 'tick' }, ctx(5, now));
let ww = act(werwolf, W({}), 'c', { type: 'amor', a: 'a', b: 'd' }, ctx(5));
ww = tick(ww, 30_000);
eq([ww.steps[ww.stepIdx], ww.lovers, ww.stepDeadline], ['lovers', ['a', 'd'], 38_000], 'Verliebte bekommen einen eigenen Schritt');
ww = tick(ww, 38_000);
eq(ww.steps[ww.stepIdx], 'wolves', 'danach die Wölfe');
eq(act(werwolf, ww, 'a', { type: 'wolfVote', target: 'b' }, ctx(5)) === ww, true, 'Schonfrist: kein Opfer wählbar');
eq(tick(ww, 1e6).victim, null, 'Schonfrist: niemand stirbt');
const seer = act(werwolf, W({ stepIdx: 3, tapped: ['a', 'c', 'd', 'e'] }), 'b', { type: 'seer', target: 'a' }, ctx(5));
eq([tick(seer, 6_999).phase, tick(seer, 7_000).phase], ['night', 'dawn'], 'Seherin sieht das Ergebnis 6 Sekunden');
eq(act(werwolf, W({ stepIdx: 2, tapped: ['a', 'b', 'c'] }), 'd', { type: 'tap', target: 'a' }, ctx(5)).stepDeadline, 13_000, 'letzte Person bekommt 12 Sekunden');
const love = act(werwolf, W({ phase: 'vote', night: 2, lovers: ['a', 'd'], votes: { b: 'a', c: 'a', d: 'a', e: 'a' } }), 'a', { type: 'vote', target: 'b' }, ctx(5));
eq([love.lynched, love.alive], ['a', ['b', 'c', 'e']], 'Liebeskummer');
const lonely = tick(W({ phase: 'vote', votes: { b: 'a' }, voteDeadline: 500 }), 1000);
eq([lonely.phase, lonely.lynched], ['verdict', null], 'eine einzige Stimme lyncht nicht');
const nobody = act(werwolf, W({ phase: 'vote', votes: { a: 'niemand', b: 'niemand', c: 'a', d: 'niemand' } }), 'e', { type: 'vote', target: 'a' }, ctx(5));
eq([nobody.phase, nobody.lynched], ['verdict', null], '„Niemanden“ gewinnt');

/* ---------- Texte ---------- */
for (const g of ONLINE_GAMES) for (const r of g.rules) if (/trink|Schluck/i.test(r)) throw new Error(`Regel in ${g.id} ohne Platzhalter: ${r}`);
