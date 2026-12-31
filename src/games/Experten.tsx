import { useState } from 'react';
import { EXPERTEN_THEMEN } from '../data/neueSpiele';
import { useCountdown, useDeck, useTurn } from '../lib/hooks';
import { useStore } from '../lib/store';
import { sips } from '../lib/format';
import { buzz, sfx } from '../lib/sound';
import { Button, Confetti, PlayerChip, PromptCard, TimerBar } from '../components/ui';
import { WhoDrinks } from '../components/RoundSheet';
import './mixSpiele.css';

type Phase = 'topic' | 'talk' | 'questions' | 'rating' | 'done';
const TALK = 45;

/** Eine Person hält einen Fachvortrag über ein absurdes Thema, die Runde bewertet. */
export default function Experten() {
  const draw = useDeck('experten', EXPERTEN_THEMEN);
  const { settings, addStat } = useStore();
  const turn = useTurn();
  const [topic, setTopic] = useState(() => draw() ?? '');
  const [phase, setPhase] = useState<Phase>('topic');
  const [stars, setStars] = useState(0);
  const [party, setParty] = useState(0);
  const expert = turn.current!;

  const timer = useCountdown(TALK, () => {
    sfx.buzzer();
    buzz(200);
    setPhase('questions');
  }, { tick: true });

  const rate = (n: number) => {
    setStars(n);
    setPhase('done');
    if (n >= 5) {
      sfx.fanfare();
      setParty((x) => x + 1);
    } else if (n <= 2) {
      sfx.fail();
      addStat(expert.id, 'sips', 3 - n);
    } else sfx.coin();
  };

  const next = () => {
    turn.next();
    setTopic(draw() ?? '');
    setPhase('topic');
    sfx.whoosh();
  };

  return (
    <div className="screen">
      <Confetti fire={party} />
      <div className="row center">
        <span className="pixel small">Es spricht:</span>
        <PlayerChip player={expert} selected />
      </div>
      <PromptCard kicker="🎓 Fachvortrag zum Thema" text={topic} color="#3dff6e" />

      {phase === 'topic' && (
        <>
          <p className="center">
            {expert.name} ist ab sofort Weltexpert:in auf diesem Gebiet. {TALK} Sekunden Vortrag – mit voller Überzeugung, Fachbegriffe erwünscht!
          </p>
          <Button
            big
            block
            color="green"
            onClick={() => {
              setPhase('talk');
              timer.start();
              sfx.select();
            }}
          >
            🎤 Vortrag starten
          </Button>
        </>
      )}

      {phase === 'talk' && (
        <>
          <div className="big-num center">{timer.left}</div>
          <TimerBar left={timer.left} total={TALK} />
          <p className="muted small center">Wer lacht, nimmt {sips(1, settings.drinkMode)}. Stocken oder „ähm“ ist erlaubt – aber peinlich.</p>
          <Button
            block
            color="ghost"
            onClick={() => {
              timer.stop();
              setPhase('questions');
            }}
          >
            Fertig ▶
          </Button>
        </>
      )}

      {phase === 'questions' && (
        <>
          <h2 className="center">❓ Fragerunde</h2>
          <p className="center">Jede Person aus dem Publikum stellt genau eine kritische Fachfrage. {expert.name} muss souverän antworten.</p>
          <Button big block color="yellow" onClick={() => setPhase('rating')}>
            Zur Bewertung ▶
          </Button>
        </>
      )}

      {phase === 'rating' && (
        <>
          <h2 className="center">Wie überzeugend war das?</h2>
          <p className="muted small center">Gemeinsam einigen oder Durchschnitt nehmen.</p>
          <div className="row center wrap">
            {[1, 2, 3, 4, 5].map((n) => (
              <Button key={n} color={n <= 2 ? 'red' : n >= 5 ? 'green' : 'yellow'} onClick={() => rate(n)}>
                {n}⭐
              </Button>
            ))}
          </div>
        </>
      )}

      {phase === 'done' && (
        <>
          <div className="big-num center gx-pop" style={{ fontSize: 30 }}>
            {'⭐'.repeat(stars)}
          </div>
          <div className="notice">
            {stars >= 5
              ? `Standing Ovations! Prof. ${expert.name} verteilt ${sips(3, settings.drinkMode)}.`
              : stars <= 2
                ? `Durchgefallen! ${expert.name} nimmt ${sips(3 - stars, settings.drinkMode && !expert.noAlcohol)}.`
                : `Solider Vortrag. ${expert.name} kommt ungeschoren davon.`}
          </div>
          {stars >= 5 && <WhoDrinks />}
          <Button big block color="green" onClick={next}>
            Nächste Koryphäe ▶
          </Button>
        </>
      )}
    </div>
  );
}
