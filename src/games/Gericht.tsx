import { useEffect, useState } from 'react';
import { ANKLAGEN, URTEILE } from '../data/neueSpiele';
import { useCountdown, useDeck, useFill, usePrompts, useTurn } from '../lib/hooks';
import { useStore, type Player } from '../lib/store';
import { ownPenalty, sips } from '../lib/format';
import { drawN, shuffle } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import './mixSpiele.css';
import { Button, PlayerChip, PromptCard, TimerBar } from '../components/ui';

type Phase = 'anklage' | 'klaeger' | 'verteidigung' | 'urteil' | 'schuldig' | 'frei';
const SPEECH = 30;

/** Angeklagt, Anklage, Verteidigung – die Runde stimmt ab, die App verkündet das Urteil. */
export default function Gericht() {
  const items = usePrompts(ANKLAGEN);
  const draw = useDeck('gericht', items);
  const fill = useFill();
  const { players, settings, addStat } = useStore();

  const turn = useTurn();
  const [no, setNo] = useState(1);
  const [phase, setPhase] = useState<Phase>('anklage');
  const [cast, setCast] = useState(() => newCase(turn.current!));
  const [sentence, setSentence] = useState('');

  function newCase(accused: Player) {
    const [klaeger, verteidigung] = shuffle(players.filter((p) => p.id !== accused.id));
    const c = draw();
    return {
      accused,
      klaeger,
      // Bei nur 2 Spielern verteidigt man sich selbst.
      verteidigung: verteidigung ?? accused,
      text: c ? fill(c.t, accused).text : 'Keine Anklagen für diese Stufen.',
      l: c?.l,
    };
  }

  const timer = useCountdown(SPEECH, () => {
    sfx.buzzer();
    buzz(200);
    setPhase((p) => (p === 'klaeger' ? 'verteidigung' : 'urteil'));
  }, { tick: true });

  const speak = (p: Phase) => {
    setPhase(p);
    timer.start();
    sfx.select();
  };

  const next = () => {
    turn.next();
    setNo(no + 1);
    setCast(newCase(players[(turn.index + 1) % players.length]));
    setPhase('anklage');
    sfx.whoosh();
  };

  const verdict = (guilty: boolean) => {
    timer.stop();
    if (guilty) {
      const u = drawN('gericht-urteil', URTEILE, 1)[0];
      setSentence(fill(u, cast.accused, { p: cast.accused, p2: cast.klaeger }).text);
      // „Jeder Fehler: …“ ist eine Strafe auf Bewährung und wird nicht gleich gezählt.
      const pen = /Jeder Fehler/.test(u) ? null : ownPenalty(u);
      if (pen) addStat(cast.accused.id, 'sips', pen);
      sfx.boom();
      buzz([100, 50, 200]);
      setPhase('schuldig');
    } else {
      addStat(cast.klaeger.id, 'sips', 2);
      sfx.fanfare();
      setPhase('frei');
    }
  };

  const who = (label: string, p: Player) => (
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <span className="muted small">{label}</span>
      <PlayerChip player={p} />
    </div>
  );

  // Neue Phase: Anklage wieder von oben zeigen.
  useEffect(() => void window.scrollTo(0, 0), [phase]);

  const speaking = phase === 'klaeger' ? cast.klaeger : cast.verteidigung;

  return (
    <div className="screen">
      <div className="pixel muted center" style={{ fontSize: 9 }}>
        FALL NR. {no}
      </div>
      <PromptCard kicker="🔨 Die Anklage lautet" text={cast.text} level={cast.l} color="#ff8a1f" />

      {phase === 'anklage' && (
        <>
          {who('Angeklagt', cast.accused)}
          {who('Anklage', cast.klaeger)}
          {who('Verteidigung', cast.verteidigung)}
          <p className="muted small center">Alle anderen sind die Geschworenen. Jede Seite hat {SPEECH} Sekunden.</p>
          <Button big block color="orange" onClick={() => speak('klaeger')}>
            🎤 Anklage beginnt
          </Button>
        </>
      )}

      {(phase === 'klaeger' || phase === 'verteidigung') && (
        <>
          <h2 className="center">
            {phase === 'klaeger' ? '🗡️' : '🛡️'} {speaking.name} hat das Wort
          </h2>
          <div className="big-num center">{timer.left}</div>
          <TimerBar left={timer.left} total={SPEECH} />
          <Button
            block
            color="ghost"
            onClick={() => {
              timer.stop();
              if (phase === 'klaeger') speak('verteidigung');
              else setPhase('urteil');
            }}
          >
            Fertig ▶
          </Button>
        </>
      )}

      {phase === 'urteil' && (
        <>
          <h2 className="center">Die Geschworenen stimmen ab!</h2>
          <p className="center">Auf drei: Daumen hoch = unschuldig, Daumen runter = schuldig. Mehrheit entscheidet.</p>
          <div className="grid2">
            <Button big color="red" onClick={() => verdict(true)}>
              👎 Schuldig
            </Button>
            <Button big color="green" onClick={() => verdict(false)}>
              👍 Freispruch
            </Button>
          </div>
        </>
      )}

      {phase === 'schuldig' && (
        <>
          <div className="big-num center gx-pop" style={{ fontSize: 30 }}>SCHULDIG!</div>
          <PromptCard kicker="⚖️ Das Urteil" text={sentence} color="#ff5f5f" />
          <Button big block color="yellow" onClick={next}>
            Nächster Fall ▶
          </Button>
        </>
      )}

      {phase === 'frei' && (
        <>
          <div className="big-num center gx-pop" style={{ fontSize: 26 }}>FREISPRUCH!</div>
          <div className="notice">
            Falsche Anschuldigung! {cast.klaeger.name} nimmt {sips(2, settings.drinkMode && !cast.klaeger.noAlcohol)}.
          </div>
          <Button big block color="yellow" onClick={next}>
            Nächster Fall ▶
          </Button>
        </>
      )}
    </div>
  );
}
