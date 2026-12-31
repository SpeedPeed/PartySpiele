import { useMemo, useState, type CSSProperties } from 'react';
import { GAUDI_MIX } from '../data/gaudiMix';
import type { MixCard, MixType, Prompt } from '../data/types';
import { useFill, usePrompts, useStored, useTurn } from '../lib/hooks';
import { useStore, type Player } from '../lib/store';
import { between, drawN, getDeck } from '../lib/random';
import { capFirst, giveaway, ownPenalty, secondsOf, sips } from '../lib/format';
import { buzz, sfx } from '../lib/sound';
import { Button, Confetti, PlayerChip, PromptCard, Rich, Seg } from '../components/ui';
import { WhoDrinks } from '../components/RoundSheet';
import { JokerButton, TaskTimer } from './gameKit';
import './mixSpiele.css';

const toMix = (p: Prompt): MixCard => ({ ...p, type: 'aufgabe' });

const TYPE_META: Record<MixType, { label: string; emoji: string; color: string }> = {
  aufgabe: { label: 'Aufgabe', emoji: '🎯', color: '#ff2e88' },
  regel: { label: 'Neue Regel', emoji: '📜', color: '#ffe03a' },
  virus: { label: 'Virus', emoji: '🦠', color: '#3dff6e' },
  gruppe: { label: 'Gruppe', emoji: '👯', color: '#19e3ff' },
  duell: { label: 'Duell', emoji: '⚔️', color: '#ff8a1f' },
  frage: { label: 'Frage', emoji: '❓', color: '#a64dff' },
};

/** all = Schlucke, die automatisch bei allen gezählt werden. */
interface Bonus {
  t: string;
  emoji: string;
  all?: number;
}
const BONUS: Bonus[] = [
  { t: 'BONUSRUNDE! Alle nehmen {s:2}. Prost, ihr Hawara!', emoji: '🍻', all: 2 },
  { t: 'Wasserpause! Alle trinken ein Glas Wasser. Ja, {p}, du auch!', emoji: '💧' },
  { t: 'Wasserfall! {p} fängt an zu trinken, alle machen mit. Aufhören darf man erst, wenn die Person vor einem aufhört. Wasser zählt auch.', emoji: '🌊' },
  { t: 'Gruppenfoto! Alle zusammenrücken, {p} drückt ab. Wer die Augen zu hat, nimmt {s:1}.', emoji: '📸' },
  { t: 'DJ-Runde: {p} darf das nächste Lied aussuchen. Wer meckert, nimmt {s:2}.', emoji: '🎧' },
  { t: 'Prost-Runde! Alle stoßen an und schauen sich dabei in die Augen. Wer wegschaut, nimmt {s:1}.', emoji: '🥂' },
  { t: 'Snack-Pause! Alle essen was. {p} verteilt danach {s:3}.', emoji: '🥨' },
  { t: 'Jackpot! {p} darf {s:4} beliebig auf die Runde verteilen.', emoji: '🎰' },
  { t: 'Seitenwechsel! Alle rutschen einen Platz nach links. Wer als Letztes sitzt, nimmt {s:2}.', emoji: '🔄' },
  { t: 'Lüften! Fenster auf, alle stehen auf und strecken sich. Wer sitzen bleibt, nimmt {s:2}.', emoji: '🪟' },
  { t: 'Nachschub! {p} holt Getränke für alle, die eins brauchen, und verteilt dafür {s:3}.', emoji: '🧊' },
  { t: 'Karaoke-Notfall! {p} stimmt einen Refrain an, alle singen mit. Wer den Text nicht kann, nimmt {s:1}.', emoji: '🎤' },
  { t: 'Amnestie! Alle bekommen eine Strafe erlassen. {p} sagt der Runde etwas Nettes.', emoji: '🕊️' },
  { t: 'Schweigeminute! Eine Minute redet niemand. Wer zuerst einen Ton von sich gibt, nimmt {s:3}.', emoji: '🤫' },
  { t: 'La-Ola! {p} startet die Welle, dreimal im Kreis. Wer patzt, nimmt {s:1}.', emoji: '🙌' },
  { t: 'Komplimente-Runde! Reihum etwas Nettes über die Person links sagen. Wem nichts einfällt, der nimmt {s:2}.', emoji: '💛' },
  { t: 'Handy-Turm! Alle Handys auf einen Stapel, bis die nächste Bonusrunde kommt. Wer vorher hingreift, nimmt {s:3}.', emoji: '📵' },
  { t: 'Tanzpause! Eine Minute tanzen alle. Den besten Move kürt {p}, diese Person verteilt {s:3}.', emoji: '🪩' },
  { t: 'Glückspilz! {p} ist bis zur nächsten Bonusrunde vor allen Strafen sicher.', emoji: '🍀' },
  { t: 'Schere, Stein, Papier: {p} gegen alle gleichzeitig. Wer gegen {p} verliert, nimmt {s:1}.', emoji: '✂️' },
  { t: 'Alle zeigen auf die Person, die heute am besten drauf ist. Die meisten Finger verteilen {s:3}.', emoji: '👉' },
  { t: 'Zeitreise! Alle erzählen in einem Satz, wo sie vor genau einem Jahr waren. {p} beginnt.', emoji: '🕰️' },
  { t: 'Stille Post! {p} flüstert einen Satz nach links. Kommt er falsch an, nehmen alle {s:1}.', emoji: '👂' },
  { t: 'Balance! Alle auf ein Bein. Wer zuerst absetzt, nimmt {s:2}.', emoji: '🦩' },
];

/** So oft kommt jeder Kartentyp. Nach Kartenanzahl gezogen, wären fast die Hälfte Regeln. */
const WEIGHT: Record<MixType, number> = { aufgabe: 40, frage: 15, gruppe: 15, duell: 15, regel: 10, virus: 5 };
const MAX_RULES = 3;
const SAVE_KEY = 'gaudi-mix-stand';

interface ActiveRule {
  id: number;
  type: MixType;
  text: string;
  endText: string;
  until: number;
}

type Shown =
  | { kind: 'card'; card: MixCard; text: string; p: Player | null; p2: Player | null }
  | { kind: 'bonus'; text: string; emoji: string; give: number; booked: boolean };

interface Save {
  mode: 'reihum' | 'zufall';
  n: number;
  shown: Shown | null;
  rules: ActiveRule[];
  ended: ActiveRule[];
  logged: null | { ok: boolean; msg: string; give: number };
  bonusAt: number;
}
const fresh = (mode: Save['mode'] = 'reihum'): Save => ({ mode, n: 0, shown: null, rules: [], ended: [], logged: null, bonusAt: between(13, 17) });

/** Überschrift sagt schon „Neue Regel“ bzw. „Virus“, der Text muss es nicht wiederholen. */
const ohnePraefix = (t: string) => {
  const s = t.replace(/^(Neue Regel|Regel|Virus)\s*[:!–-]\s*/i, '');
  return capFirst(s);
};

export default function GaudiMix() {
  const items = usePrompts(GAUDI_MIX, 'gaudiMix', toMix);
  const byType = useMemo(() => {
    const m = new Map<MixType, MixCard[]>();
    for (const c of items) m.set(c.type, [...(m.get(c.type) ?? []), c]);
    return m;
  }, [items]);
  const fill = useFill();
  const { players, settings, addStat } = useStore();
  const turn = useTurn();
  const [save, setSave] = useStored<Save>(SAVE_KEY, fresh());
  const { mode, n, shown, rules, ended, logged, bonusAt } = save;
  const setLogged = (l: Save['logged']) => setSave((s) => ({ ...s, logged: l }));

  const [started, setStarted] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [confetti, setConfetti] = useState(0);
  // Wer als Nächstes dran ist; rückt nur weiter, wenn die Karte diese Person wirklich nennt.
  const advance = () => (mode === 'zufall' ? turn.random() : turn.next());

  const drawCard = (only?: MixType): MixCard | undefined => {
    const types = [...byType.keys()].filter((t) => (only ? t === only : rules.length < MAX_RULES || (t !== 'regel' && t !== 'virus')));
    const pool = types.length ? types : [...byType.keys()];
    let r = Math.random() * pool.reduce((sum, t) => sum + WEIGHT[t], 0);
    const type = pool.find((t) => (r -= WEIGHT[t]) < 0) ?? pool[0];
    return type && getDeck('gaudiMix-' + type, byType.get(type)!).draw();
  };

  const showCard = (s: Save, card: MixCard | undefined, cur: Player | null): Save => {
    if (!card) return { ...s, shown: null };
    const f = fill(card.t, card.t.includes('{p}') ? cur : null);
    if ((card.type === 'regel' || card.type === 'virus') && card.end) {
      const endText = fill(card.end, f.p, { p: f.p, p2: f.p2, p3: f.p3 }).text;
      s = { ...s, rules: [...s.rules, { id: s.n, type: card.type, text: f.text, endText, until: s.n + between(6, 12) }] };
    }
    return { ...s, shown: { kind: 'card', card, text: f.text, p: f.p, p2: f.p2 } };
  };

  const next = (from: Save = save) => {
    const count = from.n + 1;
    const s: Save = { ...from, n: count, logged: null, rules: from.rules.filter((r) => r.until > count), ended: from.rules.filter((r) => r.until <= count) };
    const cur = turn.current;

    if (count >= s.bonusAt) {
      const b = drawN('gaudiMix-bonus', BONUS, 1)[0];
      setSave({ ...s, bonusAt: count + between(13, 17), shown: { kind: 'bonus', text: fill(b.t, cur).text, emoji: b.emoji, give: giveaway(b.t), booked: !!b.all } });
      if (b.t.includes('{p}')) advance();
      if (b.all) players.forEach((p) => addStat(p.id, 'sips', b.all));
      setConfetti((c) => c + 1);
      sfx.powerup();
      buzz([40, 30, 40, 30, 80]);
      return;
    }

    const card = drawCard();
    setSave(showCard(s, card, cur));
    if (card?.t.includes('{p}')) advance();
    if (card?.type === 'duell') sfx.drumroll(0.6);
    else sfx.card();
  };

  /** Joker: gleiche Person, neue Aufgabe. */
  const swap = (p: Player) => {
    setSave(showCard({ ...save, n: n + 1, logged: null, ended: [] }, drawCard('aufgabe'), p));
    sfx.whoosh();
  };

  if (!started) {
    return (
      <div className="screen centered center">
        <div className="avatar-big pulse">🌀</div>
        <h1 style={{ color: 'var(--pink)', textShadow: '3px 3px 0 var(--shadow)' }}>GAUDI-MIX</h1>
        <p>Aufgaben, Regeln, Viren &amp; Duelle – vorlesen, machen, Prost!</p>
        <div className="row wrap center">
          {players.map((p) => (
            <PlayerChip key={p.id} player={p} />
          ))}
        </div>
        <h3>Wer ist dran?</h3>
        <Seg
          value={mode}
          onChange={(m) => setSave((s) => ({ ...s, mode: m }))}
          options={[
            { value: 'reihum', label: '🔁 Reihum' },
            { value: 'zufall', label: '🎲 Zufall' },
          ]}
        />
        <div style={{ height: 8 }} />
        {n > 0 && (
          <Button
            block
            color="ghost"
            onClick={() => {
              sfx.fanfare();
              setStarted(true);
              next(fresh(mode));
            }}
          >
            Neu anfangen
          </Button>
        )}
        <Button
          big
          block
          color="yellow"
          onClick={() => {
            sfx.fanfare();
            setStarted(true);
            if (!n) next();
          }}
        >
          {n > 0 ? `▶ Weiter bei Karte ${n}` : '▶ Press Start'}
        </Button>
      </div>
    );
  }

  const meta = shown?.kind === 'card' ? TYPE_META[shown.card.type] : null;
  const progress = Math.max(0, Math.min(100, (1 - (bonusAt - n) / 15) * 100));
  const isTask = shown?.kind === 'card' && shown.card.type === 'aufgabe' && shown.p;
  const cardText = shown?.kind === 'card' ? shown.card.t : '';
  const penalty = ownPenalty(cardText) ?? 2;
  const isRule = shown?.kind === 'card' && (shown.card.type === 'regel' || shown.card.type === 'virus');
  const secs = isRule ? null : secondsOf(shown?.text ?? '');
  const isDuel = shown?.kind === 'card' && shown.card.type === 'duell' && shown.p && shown.p2;

  const logDone = (p: Player) => {
    addStat(p.id, 'done');
    sfx.success();
    const give = giveaway(cardText);
    setLogged({ ok: true, msg: `Leiwand, ${p.name}!${give ? ` Verteil ${sips(give, settings.drinkMode)}.` : ' ✔'}`, give });
  };
  const logRefused = (p: Player) => {
    addStat(p.id, 'refused');
    addStat(p.id, 'sips', penalty);
    sfx.fail();
    buzz([80, 40, 80]);
    setLogged({ ok: false, msg: `Passt. ${p.name} nimmt ${penaltyText(p, penalty)}.`, give: 0 });
  };
  const logDuel = (w: Player, l: Player) => {
    const give = giveaway(cardText);
    // „Gewinner:in verteilt“ ohne Strafe für die Verlierer: nur verteilen.
    const pen = ownPenalty(cardText) ?? (give ? 0 : 2);
    addStat(w.id, 'wins');
    if (pen) addStat(l.id, 'sips', pen);
    sfx.fanfare();
    setConfetti((c) => c + 1);
    setLogged({ ok: true, msg: `🏆 ${w.name} gewinnt` + (pen ? `, ${l.name} nimmt ${penaltyText(l, pen)}` : '') + (give ? ` und verteilt ${sips(give, settings.drinkMode)}` : '') + '.', give });
  };
  function penaltyText(p: Player, k: number) {
    return sips(k, settings.drinkMode && !p.noAlcohol);
  }

  return (
    <div className="screen">
      <Confetti fire={confetti} />
      <div className="row between small muted">
        <span className="pixel" style={{ fontSize: 9 }}>
          KARTE {n}
        </span>
        <span className="pixel" style={{ fontSize: 9, color: 'var(--yellow)' }}>
          BONUS IN {Math.max(0, bonusAt - n)}
        </span>
      </div>
      <div className="gx-progress">
        <div style={{ width: progress + '%' }} />
      </div>

      {!shown && <p className="center muted">Keine Karten für diese Stufen. Schau in die Regeln (?) und wähl mehr Stufen aus.</p>}

      {ended.map((r) => (
        <div key={r.id} className="gx-ended">
          {r.type === 'virus' ? '💉' : '🔓'} <Rich text={r.endText} />
        </div>
      ))}

      {shown?.kind === 'card' && meta && (
        <PromptCard
            cardKey={n}
            kicker={
              <span>
                {meta.emoji} {meta.label}
              </span>
            }
            text={isRule ? ohnePraefix(shown.text) : shown.text}
            level={shown.card.l}
            color={meta.color}
          />
      )}

      {shown?.kind === 'bonus' && (
        <div className="card gx-bonus-card" key={n} style={{ '--cc': '#ffe03a' } as CSSProperties}>
          <div className="card-kicker gx-blink">★ Bonusrunde ★</div>
          <div className="card-emoji">{shown.emoji}</div>
          <div className="card-text">
            <Rich text={shown.text} />
          </div>
        </div>
      )}

      {secs && !logged && <TaskTimer key={`t${n}`} secs={secs} />}

      {logged && <div className={'gx-stamp ' + (logged.ok ? 'ok' : 'bad')}>{logged.msg}</div>}

      {isTask && !logged && shown.p && (
        <div className="grid2">
          <Button color="green" onClick={() => logDone(shown.p!)} silent>
            Erledigt ✔
          </Button>
          <Button color="red" onClick={() => logRefused(shown.p!)} silent>
            Gekniffen (+{penalty})
          </Button>
        </div>
      )}

      {isDuel && !logged && shown.p && shown.p2 && (
        <div className="grid2">
          <Button color="orange" onClick={() => logDuel(shown.p!, shown.p2!)} silent>
            {shown.p.avatar} {shown.p.name} gewinnt
          </Button>
          <Button color="cyan" onClick={() => logDuel(shown.p2!, shown.p!)} silent>
            {shown.p2.avatar} {shown.p2.name} gewinnt
          </Button>
        </div>
      )}

      {isTask && !logged && shown.p && <JokerButton player={shown.p} onSwap={() => swap(shown.p!)} />}

      {/* Nach „Erledigt“ verteilt die Person; bei Gruppen-, Fragen- und Regelkarten trägt die Runde selbst ein. */}
      {(logged ? logged.give > 0 : shown && !isTask && !isDuel && !(shown.kind === 'bonus' && shown.booked)) && <WhoDrinks key={`w${n}`} />}

      <div className="spacer" />
      <div className="gx-rules">
        <button
          className="gx-rules-head"
          onClick={() => {
            sfx.click();
            setRulesOpen((o) => !o);
          }}
        >
          <span>📜 Aktive Regeln ({rules.length})</span>
          <span>{rulesOpen ? '▼' : '▲'}</span>
        </button>
        {rulesOpen && (
          <div className="gx-rules-body">
            {rules.length === 0 && <p className="muted small">Noch keine Regeln aktiv. Genießt die Anarchie!</p>}
            {rules.map((r) => (
              <div key={r.id} className="gx-rule" style={{ '--rc': TYPE_META[r.type].color } as CSSProperties}>
                {TYPE_META[r.type].emoji} <Rich text={ohnePraefix(r.text)} />
              </div>
            ))}
          </div>
        )}
      </div>
      <Button color="yellow" block big onClick={() => next()}>
        Weiter ▶
      </Button>
    </div>
  );
}
