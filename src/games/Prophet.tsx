import { useState } from 'react';
import { ENTWEDER_ODER } from '../data/entwederOder';
import type { Choice } from '../data/types';
import { useDeck, usePrompts, useTurn } from '../lib/hooks';
import { useStore } from '../lib/store';
import { sips } from '../lib/format';
import { buzz, sfx } from '../lib/sound';
import { Button, Confetti, PlayerChip, PromptCard } from '../components/ui';
import { WhoDrinks } from '../components/RoundSheet';
import { NumberPick } from './gameKit';
import './mixSpiele.css';

type Phase = 'predict' | 'vote' | 'result';

/** Eine Person sagt voraus, wie viele sich für A entscheiden. Daneben = Abstand in Schlucken. */
export default function Prophet() {
  const items = usePrompts(ENTWEDER_ODER);
  const draw = useDeck('prophet', items);
  const { players, settings, addStat } = useStore();

  const turn = useTurn();
  const [card, setCard] = useState<Choice | undefined>(() => draw());
  const [phase, setPhase] = useState<Phase>('predict');
  const [guess, setGuess] = useState<number | null>(null);
  const [actual, setActual] = useState<number | null>(null);
  const [party, setParty] = useState(0);

  const prophet = turn.current!;
  const voters = players.length - 1;
  const diff = Math.abs((guess ?? 0) - (actual ?? 0));

  if (!card) return <p className="center muted">Keine Fragen für diese Stufen.</p>;

  const finish = () => {
    setPhase('result');
    if (diff === 0) {
      sfx.fanfare();
      setParty((n) => n + 1);
    } else {
      sfx.fail();
      buzz([80, 40, 80]);
      addStat(prophet.id, 'sips', diff);
    }
  };

  const next = () => {
    turn.next();
    setCard(draw());
    setGuess(null);
    setActual(null);
    setPhase('predict');
    sfx.whoosh();
  };

  return (
    <div className="screen">
      <Confetti fire={party} />
      <div className="row center">
        <PlayerChip player={prophet} selected />
        <span className="pixel small">ist der Prophet 🔭</span>
      </div>
      <PromptCard kicker="Würdest du eher …" text={`🅰️ ${card.a}\n— oder —\n🅱️ ${card.b}`} level={card.l} color="#a64dff" />

      {phase === 'predict' && (
        <>
          <p className="center">
            {prophet.name}: Wie viele der anderen {voters} wählen <b>🅰️</b>? Laut ansagen und eintragen!
          </p>
          <NumberPick max={voters} value={guess} onChange={setGuess} label="Vorhersage für A" />
          <Button big block color="purple" disabled={guess === null} onClick={() => setPhase('vote')}>
            🔮 Prophezeiung steht
          </Button>
        </>
      )}

      {phase === 'vote' && (
        <>
          <p className="center">Auf drei: Hand hoch für 🅰️! (Der Prophet stimmt nicht mit.)</p>
          <NumberPick max={voters} value={actual} onChange={setActual} label="Hände für A" />
          <Button big block color="yellow" disabled={actual === null} onClick={finish}>
            Auflösen
          </Button>
        </>
      )}

      {phase === 'result' && (
        <>
          <div className="big-num center gx-pop" style={{ fontSize: 30 }}>
            {guess} ➜ {actual}
          </div>
          <div className="notice">
            {diff === 0
              ? `Volltreffer! ${prophet.name} sieht die Zukunft und verteilt ${sips(3, settings.drinkMode)}.`
              : `${diff} daneben – ${prophet.name} nimmt ${sips(diff, settings.drinkMode && !prophet.noAlcohol)}.`}
          </div>
          {diff === 0 && <WhoDrinks />}
          <Button big block color="green" onClick={next}>
            Nächster Prophet ▶
          </Button>
        </>
      )}
    </div>
  );
}
