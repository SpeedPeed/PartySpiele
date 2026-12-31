import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Button, Panel } from '../components/ui';
import type { Level } from '../data/types';
import { sfx } from '../lib/sound';
import { roomNow } from './clock';
import { rankOf } from './core';
import type { Member } from './types';

/** Was die Bausteine vom Raum wissen müssen. */
export const RoomUi = createContext<{
  /** Raum-Uhrzeit, zu der die Auflösung von selbst weitergeht. */
  nextAt: number | null;
  nextSecs: number;
  pause(): void;
  /** Alle schauen zu: Reaktionen sind offen. */
  open: boolean;
  react(emoji: string): void;
  sending: boolean;
  /** Nur am Host und erst nach einer Weile: ohne die Fehlenden weiter. */
  skip: (() => void) | null;
}>({ nextAt: null, nextSecs: 1, pause() {}, open: false, react() {}, sending: false, skip: null });

/** Seconds left until a deadline timestamp (Raum-Uhr, ms), updating locally. */
export function useSecondsLeft(deadline: number | null | undefined): number {
  const [, redraw] = useState(0);
  useEffect(() => {
    if (!deadline) return;
    const iv = setInterval(() => redraw((n) => n + 1), 250);
    return () => clearInterval(iv);
  }, [deadline]);
  if (!deadline) return 0;
  return Math.max(0, Math.ceil((deadline - roomNow()) / 1000));
}

export const fmtSecs = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

export function Countdown({ deadline, total }: { deadline: number | null | undefined; total: number }) {
  const left = useSecondsLeft(deadline);
  const pct = total ? (left / total) * 100 : 0;
  return (
    <div className="col" style={{ gap: 4 }}>
      <div className="row between small">
        <span className="muted">Zeit</span>
        <span className="pixel" style={{ fontSize: 12, color: left <= 5 ? 'var(--red)' : 'var(--yellow)' }}>
          {fmtSecs(left)}
        </span>
      </div>
      <div className={'timer-bar ' + (pct < 15 ? 'crit' : pct < 35 ? 'warn' : '')}>
        <div style={{ width: pct + '%' }} />
      </div>
    </div>
  );
}

export function MemberChip({ m, selected, onClick, extra, dim }: { m: Member; selected?: boolean; onClick?: () => void; extra?: ReactNode; dim?: boolean }) {
  const style = { '--pc': m.color, opacity: dim || m.offline ? 0.45 : 1 } as CSSProperties;
  const inner = (
    <>
      <span className="av">{m.avatar}</span>
      <span>{m.name}</span>
      {m.noAlcohol && <span title="alkoholfrei">🥤</span>}
      {m.offline && <span title="Handy weg">📵</span>}
      {extra}
    </>
  );
  if (!onClick)
    return (
      <span className={'chip' + (selected ? ' sel' : '')} style={style}>
        {inner}
      </span>
    );
  return (
    <button
      className={'chip' + (selected ? ' sel' : '')}
      style={style}
      onClick={() => {
        sfx.click();
        onClick();
      }}
    >
      {inner}
    </button>
  );
}

/** Grid of players to vote for. */
export function VoteGrid({
  players,
  selected,
  onVote,
  exclude = [],
  disabled,
}: {
  players: Member[];
  selected?: string | null;
  onVote: (id: string) => void;
  exclude?: string[];
  disabled?: boolean;
}) {
  return (
    <div className="grid2">
      {players
        .filter((p) => !exclude.includes(p.id))
        .map((p) => (
          <button
            key={p.id}
            disabled={disabled}
            className="tile"
            style={{ '--tc': p.color, minHeight: 90, alignItems: 'center', outline: selected === p.id ? '4px solid var(--yellow)' : undefined } as CSSProperties}
            onClick={() => {
              sfx.select();
              onVote(p.id);
            }}
          >
            <span className="t-emoji">{p.avatar}</span>
            <span className="t-name" style={{ color: 'var(--ink)' }}>
              {p.name}
            </span>
          </button>
        ))}
    </div>
  );
}

/** "X of Y done" + who is missing. */
export function WaitingFor({ players, done, label = 'Warten auf' }: { players: Member[]; done: string[]; label?: string }) {
  const missing = players.filter((p) => !done.includes(p.id));
  const { skip } = useContext(RoomUi);
  return (
    <Panel>
      <div className="row between">
        <span className="pixel" style={{ fontSize: 10 }}>
          {players.length - missing.length}/{players.length} fertig
        </span>
        <span className="pulse">⏳</span>
      </div>
      {missing.length > 0 && (
        <>
          <div className="muted small" style={{ marginTop: 6 }}>
            {label}:
          </div>
          <div className="row wrap">
            {missing.map((m) => (
              <MemberChip key={m.id} m={m} />
            ))}
          </div>
          {skip && (
            <Button small block color="ghost" onClick={skip}>
              ⏭ Ohne die Fehlenden weiter
            </Button>
          )}
        </>
      )}
    </Panel>
  );
}

export function Scoreboard({ players, scores, title = 'Punktestand', unit = '' }: { players: Member[]; scores: Record<string, number>; title?: string; unit?: string }) {
  const sorted = players.slice().sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0));
  const ids = players.map((p) => p.id);
  const rank = (id: string) => rankOf(scores, ids, id);
  return (
    <div className="col" style={{ gap: 8 }}>
      <h3>{title}</h3>
      {sorted.map((p) => (
        <div className="score-row" key={p.id}>
          <span className="rank">{rank(p.id) === 1 && scores[p.id] > 0 ? '👑' : `${rank(p.id)}.`}</span>
          <span style={{ fontSize: 24 }}>{p.avatar}</span>
          <span className="grow">{p.name}</span>
          <span className="val">
            {scores[p.id] ?? 0}
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

const EMOJIS = ['😂', '🔥', '🤮', '👏', '🍻'];

/** Fünf Emojis, die bei allen über den Schirm fliegen. */
export function Reactions() {
  const { react } = useContext(RoomUi);
  const [wait, setWait] = useState(false);
  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(false), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  return (
    <div className="on-react">
      {EMOJIS.map((e) => (
        <button key={e} disabled={wait} aria-label={'Reaktion ' + e} onClick={() => (react(e), setWait(true))}>
          {e}
        </button>
      ))}
    </div>
  );
}

/** Fußleiste: Weiter-Knopf für den Host, alle anderen sehen, worauf sie warten. */
export function HostButton({ isHost, onClick, children, color = 'green', waitText = 'Der Host geht weiter …' }: { isHost: boolean; onClick: () => void; children: ReactNode; color?: 'green' | 'pink' | 'yellow' | 'cyan'; waitText?: string }) {
  const { nextAt, nextSecs, pause, open } = useContext(RoomUi);
  const left = useSecondsLeft(nextAt);
  return (
    <div className="on-foot">
      {open && <Reactions />}
      {isHost ? (
        <div className="row">
          <Button color={color} block big onClick={onClick}>
            {children}
            {nextAt && <span className="on-fill" style={{ width: (left / nextSecs) * 100 + '%' }} />}
          </Button>
          {nextAt && (
            <button className="iconbtn" aria-label="Warten, nicht von selbst weiter" onClick={() => (sfx.click(), pause())}>
              ⏸
            </button>
          )}
        </div>
      ) : (
        <p className="muted center small">{nextAt ? `Weiter in ${left}s …` : waitText}</p>
      )}
    </div>
  );
}

/** Geheime Karte: startet verdeckt. `onOpen` meldet das erste Aufdecken, `below` steht nur offen darunter. */
export function SecretCard({ color, hint = 'Antippen zum Aufdecken – keiner schaut mit!', onOpen, below, children }: { color: string; hint?: string; onOpen?: () => void; below?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="card"
        // Verdeckt sehen alle Karten gleich aus, die Farbe darf nichts verraten.
        style={{ '--cc': open ? color : '#a64dff' } as CSSProperties}
        onClick={() => {
          sfx.card();
          if (!open) onOpen?.();
          setOpen(!open);
        }}
      >
        <div className="card-kicker">{open ? 'Antippen zum Verdecken' : hint}</div>
        {open ? children : <div className="card-emoji">🂠</div>}
      </button>
      {open && below}
    </>
  );
}

/** Wette für alle, die gerade nicht mitspielen. */
export function Wette({ title, options, mine, onPick, fill }: { title: string; options: { value: string; label: string }[]; mine?: string; onPick: (v: string) => void; fill: (t: string) => string }) {
  return (
    <Panel glow="yellow">
      <h3>🎰 {title}</h3>
      <div className="row wrap">
        {options.map((o) => (
          <button key={o.value} className={'chip' + (mine === o.value ? ' sel' : '')} disabled={!!mine} onClick={() => (sfx.click(), onPick(o.value))}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="muted small">{mine ? 'Tipp sitzt! Jetzt Daumen drücken.' : fill('Richtig getippt = du darfst {s:1} verteilen.')}</p>
    </Panel>
  );
}

export function TextAnswer({ onSubmit, placeholder = 'Deine Antwort …', maxLength = 80, numeric }: { onSubmit: (v: string) => void; placeholder?: string; maxLength?: number; numeric?: boolean }) {
  const [v, setV] = useState('');
  const { sending } = useContext(RoomUi);
  return (
    <div className="col">
      <input
        className="input"
        value={v}
        inputMode={numeric ? 'decimal' : 'text'}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && v.trim() && !sending) onSubmit(v.trim());
        }}
      />
      <Button color="green" block disabled={!v.trim() || sending} onClick={() => onSubmit(v.trim())}>
        {sending ? 'Wird gesendet …' : 'Abschicken'}
      </Button>
    </div>
  );
}

export function filterLevels<T extends { l: Level }>(items: readonly T[], levels: Level[]): T[] {
  const r = items.filter((x) => levels.includes(x.l));
  return r.length ? r : items.slice();
}

/** Removes players that left from a record. */
export function present(players: Member[], ids: string[]): string[] {
  const set = new Set(players.map((p) => p.id));
  return ids.filter((id) => set.has(id));
}

export function BigTitle({ children, color = 'var(--yellow)' }: { children: ReactNode; color?: string }) {
  return (
    <div className="pixel center" style={{ fontSize: 16, color, lineHeight: 1.6, padding: '8px 0' }}>
      {children}
    </div>
  );
}
