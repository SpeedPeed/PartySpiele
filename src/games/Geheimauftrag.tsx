import { useState } from 'react';
import { AUFTRAEGE } from '../data/neueSpiele';
import { useDeck, useFill, usePrompts, useStored } from '../lib/hooks';
import { useBusy } from '../lib/pause';
import { useStore } from '../lib/store';
import { sips } from '../lib/format';
import { buzz, sfx } from '../lib/sound';
import './mixSpiele.css';
import { WhoDrinks } from '../components/RoundSheet';
import { Button, Confetti, PassPhone, PlayerChip, PromptCard } from '../components/ui';
import { MISSION_KEY, type Mission, type MissionState } from './missionen';

type Step =
  | { kind: 'pass' | 'read'; id: string }
  /** Ergebnis zuerst zeigen, dann erst das Handy weitergeben. */
  | { kind: 'result'; id: string; caught: boolean; old: Mission };

/** Läuft im Hintergrund über den ganzen Abend: Aufträge überleben Spielwechsel und Neuladen. */
export default function Geheimauftrag() {
  const items = usePrompts(AUFTRAEGE);
  const draw = useDeck('geheimauftrag', items);
  const fill = useFill();
  const { players, settings, addStat } = useStore();

  const [state, setState] = useStored<MissionState>(MISSION_KEY, { missions: {}, score: {} });
  const { missions, score } = state;
  const [step, setStep] = useState<Step | null>(null);
  const [party, setParty] = useState(0);
  useBusy(step?.kind === 'read');

  const running = Object.keys(missions).length > 0;
  // Zu Beginn alle, später nur Nachzügler.
  const missing = players.find((p) => !missions[p.id]);
  const who = players.find((p) => p.id === step?.id);

  const pass = (id: string) => setStep({ kind: 'pass', id });

  if (step && who && step.kind === 'pass')
    return (
      <PassPhone
        to={`${who.avatar} ${who.name}`}
        hint="Geheimauftrag! Niemand darf mitlesen."
        onReady={() => {
          if (!missions[who.id]) {
            const m = draw();
            setState((s) => ({ ...s, missions: { ...s.missions, [who.id]: { text: m ? fill(m.t, who).text : 'Keine Aufträge für diese Stufen.', l: m?.l ?? 1 } } }));
          }
          setStep({ kind: 'read', id: who.id });
          sfx.card();
        }}
      />
    );

  if (step && who && step.kind === 'read' && missions[who.id]) {
    const m = missions[who.id];
    return (
      <div className="screen">
        <PromptCard kicker="🕵️ Streng geheim" text={m.text} level={m.l} color="#a64dff" />
        <div className="notice">Erledige das irgendwann heute, ohne dass es wer merkt. Nachlesen geht jederzeit.</div>
        <Button
          big
          block
          color="green"
          onClick={() => {
            const next = players.find((p) => !missions[p.id]);
            if (next) pass(next.id);
            else setStep(null);
            sfx.whoosh();
          }}
        >
          Gemerkt ▶
        </Button>
      </div>
    );
  }

  if (step && who && step.kind === 'result')
    return (
      <div className="screen">
        <Confetti fire={party} />
        <PromptCard kicker={step.caught ? '🚨 Erwischt' : '✅ Auftrag erfüllt'} text={step.old.text} level={step.old.l} color={step.caught ? '#ff5f5f' : '#3dff6e'} />
        <div className="notice">
          {step.caught ? `${who.name} nimmt ${sips(2, settings.drinkMode && !who.noAlcohol)}.` : `${who.name} verteilt ${sips(3, settings.drinkMode)}.`}
        </div>
        {!step.caught && <WhoDrinks />}
        <Button big block color="green" onClick={() => pass(who.id)}>
          Neuer Auftrag für {who.name} ▶
        </Button>
      </div>
    );

  if (!running)
    return (
      <div className="screen centered center">
        <div className="avatar-big">🕵️</div>
        <h2>Jede Person bekommt einen Geheimauftrag</h2>
        <p>Danach spielt ihr ganz normal weiter. Die Aufträge laufen den ganzen Abend, das 🕵️ oben bringt euch hierher zurück.</p>
        <Button big block color="purple" onClick={() => missing && pass(missing.id)}>
          Aufträge austeilen ▶
        </Button>
      </div>
    );

  const done = (id: string, caught: boolean) => {
    const old = missions[id];
    if (!old) return;
    if (caught) {
      sfx.fail();
      buzz([80, 40, 80]);
      addStat(id, 'sips', 2);
    } else {
      sfx.fanfare();
      setParty((n) => n + 1);
      addStat(id, 'points', 1);
    }
    setState((s) => {
      const rest = { ...s.missions };
      delete rest[id];
      return { missions: rest, score: caught ? s.score : { ...s.score, [id]: (s.score[id] ?? 0) + 1 } };
    });
    setStep({ kind: 'result', id, caught, old });
  };

  return (
    <div className="screen">
      <h2 className="center">🕵️ Agenten im Einsatz</h2>
      <p className="muted small center">
        Spielt einfach weiter. Wer ertappt wird, tippt auf „Erwischt“. Falscher Verdacht kostet {sips(1, settings.drinkMode)}.
      </p>
      {missing && (
        <Button block color="purple" onClick={() => pass(missing.id)}>
          Auftrag für {missing.name} ▶
        </Button>
      )}
      {players
        .filter((p) => missions[p.id])
        .map((p) => (
          <div key={p.id} className="list-item" style={{ flexWrap: 'wrap' }}>
            <PlayerChip player={p} extra={<b>★{score[p.id] ?? 0}</b>} />
            <span className="row" style={{ gap: 4, marginLeft: 'auto' }}>
              <Button small color="ghost" onClick={() => pass(p.id)}>
                Lesen
              </Button>
              <Button small color="green" onClick={() => done(p.id, false)}>
                Erfüllt
              </Button>
              <Button small color="red" onClick={() => done(p.id, true)}>
                Erwischt
              </Button>
            </span>
          </div>
        ))}
    </div>
  );
}
