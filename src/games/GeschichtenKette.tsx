import { useState } from 'react';
import { ACTIVITY_WORDS } from '../data/activity';
import { STORY_STARTS } from '../data/neueSpiele';
import { useCountdown, useDeck } from '../lib/hooks';
import { useStore } from '../lib/store';
import { sips } from '../lib/format';
import { drawN } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { Button, PlayerChip, PromptCard, TimerBar } from '../components/ui';
import './mixSpiele.css';

const WORDS = ACTIVITY_WORDS.filter((w) => w.d <= 2).map((w) => w.w);
const SECS = 15;
const MAX_PENALTY = 5;

type Phase = 'ready' | 'go' | 'fail';

/** Reihum die Geschichte weitererzählen – mit einem Pflichtwort. Je länger die Kette, desto teurer der Absturz. */
export default function GeschichtenKette() {
  const drawWord = useDeck('geschichtenKette', WORDS);
  const { players, settings, addStat } = useStore();
  const [idx, setIdx] = useState(0);
  const [start, setStart] = useState(() => drawN('story-start', STORY_STARTS, 1)[0]);
  const [chain, setChain] = useState(0);
  const [word, setWord] = useState('');
  const [phase, setPhase] = useState<Phase>('ready');
  const cur = players[idx % players.length];
  const penalty = Math.min(MAX_PENALTY, chain + 1);

  const fail = () => {
    timer.stop();
    sfx.boom();
    buzz([100, 50, 200]);
    addStat(cur.id, 'sips', penalty);
    setPhase('fail');
  };
  const timer = useCountdown(SECS, fail, { tick: true });

  const go = () => {
    setWord(drawWord() ?? '');
    setPhase('go');
    timer.start();
    sfx.card();
  };

  const success = () => {
    timer.stop();
    sfx.coin();
    setChain((c) => c + 1);
    setIdx((i) => i + 1);
    setPhase('ready');
  };

  const restart = () => {
    setStart(drawN('story-start', STORY_STARTS, 1)[0]);
    setChain(0);
    setIdx((i) => i + 1);
    setPhase('ready');
    sfx.whoosh();
  };

  return (
    <div className="screen">
      <div className="pixel muted center" style={{ fontSize: 9 }}>
        KETTE: {chain} {chain > 0 && '🔗'.repeat(Math.min(chain, 10))}
      </div>
      {chain === 0 && phase !== 'go' && <PromptCard kicker="📖 Die Geschichte beginnt" text={start} color="#ffe03a" />}

      {phase === 'ready' && (
        <>
          <div className="row center">
            <PlayerChip player={cur} selected />
            <span className="pixel small">erzählt weiter</span>
          </div>
          <p className="center muted small">
            Du bekommst ein Pflichtwort und hast {SECS} Sekunden, um es in den nächsten Satz der Geschichte einzubauen. Absturz kostet jetzt {sips(penalty, settings.drinkMode)}.
          </p>
          <Button big block color="yellow" onClick={go}>
            Wort ziehen 🎲
          </Button>
        </>
      )}

      {phase === 'go' && (
        <>
          <PromptCard kicker="Pflichtwort" text={word} color="#ff2e88" />
          <div className="big-num center">{timer.left}</div>
          <TimerBar left={timer.left} total={SECS} />
          <div className="grid2">
            <Button big color="green" onClick={success}>
              ✅ Geschafft
            </Button>
            <Button big color="red" onClick={fail}>
              💥 Versagt
            </Button>
          </div>
          <p className="muted small center">Die Runde entscheidet: Passt der Satz zur Geschichte?</p>
        </>
      )}

      {phase === 'fail' && (
        <>
          <div className="big-num center gx-pop" style={{ fontSize: 30 }}>
            KETTE GERISSEN!
          </div>
          <div className="notice">
            Nach {chain} Sätzen ist Schluss. {cur.name} nimmt {sips(penalty, settings.drinkMode && !cur.noAlcohol)}.
          </div>
          <Button big block color="green" onClick={restart}>
            Neue Geschichte ▶
          </Button>
        </>
      )}
    </div>
  );
}
