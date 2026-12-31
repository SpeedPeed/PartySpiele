import { PromptCard } from '../../components/ui';
import { WER_WUERDE_EHER } from '../../data/werWuerdeEher';
import { drawN } from '../../lib/random';
import { BigTitle, Countdown, HostButton, MemberChip, Scoreboard, VoteGrid, WaitingFor, filterLevels, present } from '../kit';
import { each } from '../core';
import type { OnlineCtx, OnlineGameDef, OnlineViewProps } from '../types';

const SECONDS = 30;

interface S {
  phase: 'vote' | 'result';
  round: number;
  question: string;
  deadline: number;
  votes: Record<string, string>;
  total: Record<string, number>;
}

type A = { type: 'vote'; target: string } | { type: 'next' };

function newQuestion(ctx: OnlineCtx): string {
  return drawN('online-abstimmung', filterLevels(WER_WUERDE_EHER, ctx.levels), 1)[0].t;
}

/** Meistgewählte und ihre Stimmenzahl. */
function pranger(s: S): { ids: string[]; max: number } {
  const counts = Object.values(s.votes).reduce<Record<string, number>>((c, t) => ({ ...c, [t]: (c[t] ?? 0) + 1 }), {});
  const max = Math.max(0, ...Object.values(counts));
  return { ids: Object.keys(counts).filter((id) => counts[id] === max), max };
}

const ask = (s: S, ctx: OnlineCtx, round: number): S => ({ ...s, phase: 'vote', round, question: newQuestion(ctx), votes: {}, deadline: ctx.now + SECONDS * 1000 });

/** Auflösen, sobald alle abgestimmt haben oder die Zeit um ist. Ohne Stimmen gleich die nächste Frage. */
function resolve(s: S, ctx: OnlineCtx): S {
  const votes = Object.values(s.votes);
  const all = ctx.players.length > 0 && present(ctx.players, Object.keys(s.votes)).length >= ctx.players.length;
  if (!all && !ctx.force && ctx.now < s.deadline) return s;
  if (!votes.length) return ask(s, ctx, s.round);
  const total = { ...s.total };
  for (const t of votes) total[t] = (total[t] ?? 0) + 1;
  return { ...s, total, phase: 'result' };
}

function View({ state, me, isHost, players, send, fill }: OnlineViewProps<S, A>) {
  const myVote = state.votes[me.id];
  const voted = Object.keys(state.votes);

  if (state.phase === 'vote') {
    return (
      <div className="col">
        <Countdown deadline={state.deadline} total={SECONDS} />
        <PromptCard kicker={`Runde ${state.round} · Wer würde eher …`} text={state.question + '?'} color="#ffe03a" cardKey={state.question} />
        {myVote ? (
          <>
            <p className="center">Stimme abgegeben – anonym! 🤐</p>
            <WaitingFor players={players} done={voted} />
          </>
        ) : (
          <>
            <h3 className="center">Stimm geheim ab:</h3>
            <VoteGrid players={players} onVote={(id) => send({ type: 'vote', target: id })} />
          </>
        )}
      </div>
    );
  }

  const counts: Record<string, number> = {};
  for (const t of Object.values(state.votes)) counts[t] = (counts[t] ?? 0) + 1;
  const ranked = players.filter((p) => counts[p.id]).sort((a, b) => counts[b.id] - counts[a.id]);
  const { ids, max } = pranger(state);
  const losers = ranked.filter((p) => ids.includes(p.id));
  const iLost = losers.some((p) => p.id === me.id);

  return (
    <div className="col">
      <PromptCard kicker="Ergebnis" text={state.question + '?'} color="#ffe03a" />
      <BigTitle color="var(--pink)">{losers.map((l) => l.avatar + ' ' + l.name).join(' & ')}</BigTitle>
      <p className="center">{iLost ? '😱 Das bist DU! ' : ''}
        {fill(`${losers.length > 1 ? 'Je ' : ''}{s:${max}}!`, losers)}</p>
      <div className="col" style={{ gap: 8 }}>
        {ranked.map((p) => (
          <div className="score-row" key={p.id}>
            <MemberChip m={p} />
            <span className="grow" />
            <span className="val">{'▮'.repeat(counts[p.id])} {counts[p.id]}</span>
          </div>
        ))}
      </div>
      <Scoreboard players={players} scores={state.total} title="Gesamt-Stimmen (Abend)" />
      <HostButton isHost={isHost} onClick={() => send({ type: 'next' })}>
        Nächste Frage ▶
      </HostButton>
    </div>
  );
}

export const abstimmung: OnlineGameDef<S, A> = {
  id: 'abstimmung',
  name: 'Wer würde eher – Anonym',
  emoji: '🗳️',
  tagline: 'Geheime Abstimmung auf allen Handys',
  color: '#ffe03a',
  minPlayers: 3,
  levels: true,
  rules: [
    'Alle sehen dieselbe Frage und stimmen geheim auf ihrem Handy ab.',
    'Wer die meisten Stimmen hat, steht am Pranger.',
    'Pro Stimme {s:1} für den Pranger – niemand weiß, wer wen gewählt hat!',
    '30 Sekunden Zeit. Wer nicht abstimmt, wird übersprungen.',
  ],
  auto: { phase: 'result', secs: 15 },
  open: ['result'],
  pending: (s, players) => (s.phase === 'vote' ? players.filter((p) => !s.votes[p.id]).map((p) => p.id) : []),
  bilanz(s) {
    if (s.phase !== 'result') return null;
    const { ids, max } = pranger(s);
    return { strafen: each(ids, max) };
  },
  init: (ctx) => ask({ phase: 'vote', round: 1, question: '', votes: {}, total: {}, deadline: 0 }, ctx, 1),
  reduce(s, a, ctx) {
    if (s.phase === 'result') return a.type === 'next' ? ask(s, ctx, s.round + 1) : s;
    if (a.type === 'vote' && !s.votes[a.from]) return resolve({ ...s, votes: { ...s.votes, [a.from]: a.target } }, ctx);
    if (a.type === 'tick') return resolve(s, ctx);
    return s;
  },
  View,
};
