import { useState } from 'react';
import { AUFTRAEGE } from '../data/neueSpiele';
import type { Level } from '../data/types';
import { useDeck, useFill, usePrompts } from '../lib/hooks';
import { useStore } from '../lib/store';
import { sips } from '../lib/format';
import { buzz, sfx } from '../lib/sound';
import './mixSpiele.css';
import { Button, Confetti, PassPhone, PlayerChip, PromptCard } from '../components/ui';

type Mission = { text: string; l: Level };

/** Jede Person bekommt heimlich eine Mission. Erfüllt = Schlucke verteilen, erwischt = selbst trinken. */
export default function Geheimauftrag() {
  const items = usePrompts(AUFTRAEGE);
  const draw = useDeck('geheimauftrag', items);
  const fill = useFill();
  const { players, settings, addStat } = useStore();

  const [missions, setMissions] = useState<Record<string, Mission>>({});
  const [score, setScore] = useState<Record<string, number>>({});
  // Wer noch (neu) einen Auftrag bekommen muss – zu Beginn alle.
  const [queue, setQueue] = useState<string[]>(() => players.map((p) => p.id));
  const [reading, setReading] = useState(false);
  const [party, setParty] = useState(0);
  const [log, setLog] = useState('');

  const dealing = players.find((p) => p.id === queue[0]);

  if (dealing) {
    if (!reading)
      return (
        <PassPhone
          to={`${dealing.avatar} ${dealing.name}`}
          hint="Dein Geheimauftrag kommt – niemand darf mitlesen! 🕵️"
          onReady={() => {
            const m = draw();
            setMissions((ms) => ({ ...ms, [dealing.id]: { text: m ? fill(m.t, dealing).text : 'Keine Aufträge für diese Stufen.', l: m?.l ?? 1 } }));
            setReading(true);
            sfx.card();
          }}
        />
      );
    const m = missions[dealing.id];
    return (
      <div className="screen">
        <PromptCard kicker="🕵️ Streng geheim" text={m.text} level={m.l} color="#a64dff" />
        <div className="notice">Erledige das irgendwann heute – aber so, dass es niemand merkt!</div>
        <Button
          big
          block
          color="green"
          onClick={() => {
            setReading(false);
            setQueue((q) => q.slice(1));
            sfx.whoosh();
          }}
        >
          Gemerkt – Handy weiter ▶
        </Button>
      </div>
    );
  }

  const done = (id: string, caught: boolean) => {
    const p = players.find((x) => x.id === id);
    if (!p) return;
    if (caught) {
      sfx.fail();
      buzz([80, 40, 80]);
      addStat(id, 'sips', 2);
      setLog(`🚨 ${p.name} wurde erwischt und nimmt ${sips(2, settings.drinkMode && !p.noAlcohol)}. Neuer Auftrag!`);
    } else {
      sfx.fanfare();
      setParty((n) => n + 1);
      setScore((s) => ({ ...s, [id]: (s[id] ?? 0) + 1 }));
      addStat(id, 'points', 1);
      setLog(`✅ ${p.name} hat den Auftrag erfüllt – ${p.name} verteilt ${sips(3, settings.drinkMode)}.`);
    }
    setQueue([id]);
  };

  return (
    <div className="screen">
      <Confetti fire={party} />
      <h2 className="center">🕵️ Agenten im Einsatz</h2>
      <p className="muted small center">Handy in die Mitte. Wer verdächtig wirkt, wird angeklagt: Wer zu Recht beschuldigt, sieht sich den Auftrag an – falscher Verdacht kostet {sips(1, settings.drinkMode)}.</p>
      {log && <div className="notice">{log}</div>}
      {players.map((p) => (
        <div key={p.id} className="row" style={{ justifyContent: 'space-between', gap: 6 }}>
          <PlayerChip player={p} extra={<b>★{score[p.id] ?? 0}</b>} />
          <span className="row" style={{ gap: 6, flexShrink: 0 }}>
            <Button small color="green" onClick={() => done(p.id, false)}>
              ✅ Erfüllt
            </Button>
            <Button small color="red" onClick={() => done(p.id, true)}>
              🚨 Erwischt
            </Button>
          </span>
        </div>
      ))}
    </div>
  );
}
