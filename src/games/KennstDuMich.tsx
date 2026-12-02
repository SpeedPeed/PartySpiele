import { useState } from 'react';
import { ZAHL_FRAGEN, type ZahlFrage } from '../data/neueSpiele';
import { useDeck, useFill, usePrompts } from '../lib/hooks';
import { useStore } from '../lib/store';
import { sips } from '../lib/format';
import { buzz, sfx } from '../lib/sound';
import './mixSpiele.css';
import { Button, Confetti, PassPhone, PlayerChip, PromptCard } from '../components/ui';

type Phase = 'pass' | 'secret' | 'guess' | 'reveal';

/** Eine Person gibt heimlich eine Zahl über sich ein, die anderen schätzen. */
export default function KennstDuMich() {
  const items = usePrompts(ZAHL_FRAGEN);
  const draw = useDeck('kennstDuMich', items);
  const fill = useFill();
  const { players, settings, addStat } = useStore();

  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('pass');
  const [q, setQ] = useState<(ZahlFrage & { text: string }) | null>(null);
  const [answer, setAnswer] = useState('');
  const [guesses, setGuesses] = useState<Record<string, string>>({});
  const [party, setParty] = useState(0);

  const star = players[idx % players.length];
  const others = players.filter((p) => p.id !== star.id);
  const truth = Number(answer);

  const ready = () => {
    const c = draw();
    setQ(c ? { ...c, text: fill(c.t, star).text } : null);
    setAnswer('');
    setGuesses({});
    setPhase('secret');
    sfx.card();
  };

  if (phase === 'pass') return <PassPhone to={`${star.avatar} ${star.name}`} onReady={ready} hint="Gib heimlich die ehrliche Antwort ein. 🔮" />;
  if (!q) return <p className="center muted">Keine Fragen für diese Stufen.</p>;

  // Abstand jeder gültigen Schätzung zur Wahrheit
  const scored = others
    .filter((p) => guesses[p.id]?.trim())
    .map((p) => ({ p, diff: Math.abs(Number(guesses[p.id]) - truth) }))
    .sort((a, b) => a.diff - b.diff);
  const worst = scored.length ? scored[scored.length - 1].diff : 0;
  const best = scored.length ? scored[0].diff : 0;

  const reveal = () => {
    setPhase('reveal');
    sfx.drumroll(0.8);
    setTimeout(() => {
      sfx.fanfare();
      buzz([60, 40, 120]);
      if (best === 0) setParty((n) => n + 1);
    }, 800);
    for (const s of scored) if (s.diff === worst && worst > best) addStat(s.p.id, 'sips', 2);
  };

  const next = () => {
    setIdx((i) => i + 1);
    setPhase('pass');
    sfx.whoosh();
  };

  return (
    <div className="screen">
      <Confetti fire={party} />
      <PromptCard kicker={phase === 'secret' ? '🔮 Nur für dich' : '🔮 Wie gut kennt ihr …'} text={q.text} level={q.l} color="#19e3ff" />

      {phase === 'secret' && (
        <>
          <input className="input pixel center" inputMode="decimal" type="number" placeholder="Deine Antwort" value={answer} onChange={(e) => setAnswer(e.target.value)} autoFocus />
          {q.b && <p className="muted small center">📱 Das kannst du nachher beweisen – also schön ehrlich!</p>}
          <Button big block color="green" disabled={answer.trim() === '' || Number.isNaN(truth)} onClick={() => setPhase('guess')}>
            Gespeichert – Handy in die Mitte ▶
          </Button>
        </>
      )}

      {phase === 'guess' && (
        <>
          <p className="center">
            {star.name}s Antwort ist gespeichert. Jetzt schätzen alle anderen – Zahl eintippen:
          </p>
          {others.map((p) => (
            <div key={p.id} className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
              <PlayerChip player={p} />
              <input
                className="input center"
                style={{ width: 110 }}
                inputMode="decimal"
                type="number"
                value={guesses[p.id] ?? ''}
                onChange={(e) => setGuesses((g) => ({ ...g, [p.id]: e.target.value }))}
              />
            </div>
          ))}
          <Button big block color="yellow" disabled={!scored.length} onClick={reveal}>
            🥁 Auflösen
          </Button>
        </>
      )}

      {phase === 'reveal' && (
        <>
          <div className="big-num center gx-pop">{answer}</div>
          {q.b && <p className="muted small center">{star.name}, Beweis bitte! 📱</p>}
          {scored.map(({ p, diff }) => (
            <div key={p.id} className="row" style={{ justifyContent: 'space-between' }}>
              <PlayerChip player={p} selected={diff === best} />
              <span className="pixel small">
                {guesses[p.id]} {diff === best ? (diff === 0 ? '🎯' : '👑') : diff === worst ? '🍺' : ''}
              </span>
            </div>
          ))}
          <div className="notice">
            {best === 0 ? 'Volltreffer! ' : ''}Am nächsten dran verteilt {sips(best === 0 ? 4 : 2, settings.drinkMode)}.
            {worst > best && ` Am weitesten daneben nimmt ${sips(2, settings.drinkMode)}.`}
          </div>
          <Button big block color="green" onClick={next}>
            Nächste Person ▶
          </Button>
        </>
      )}
    </div>
  );
}
