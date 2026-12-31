import { useState } from 'react';
import { Button, Confetti, PassPhone, PromptCard } from '../components/ui';
import { TON_ROLLEN, TON_SAETZE } from '../data/silvester';
import { sips } from '../lib/format';
import { useDeck, useTurn } from '../lib/hooks';
import { sample, shuffle } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { useStore } from '../lib/store';

type Phase = 'pass' | 'secret' | 'guess' | 'done';

export default function FalscherTon() {
  const drawText = useDeck('tonSaetze', TON_SAETZE);
  const drawRole = useDeck('tonRollen', TON_ROLLEN);
  const { settings, addStat } = useStore();
  const turn = useTurn();
  const [phase, setPhase] = useState<Phase>('pass');
  const [card, setCard] = useState({ text: '', role: '', options: [] as string[] });
  const [choice, setChoice] = useState('');
  const [party, setParty] = useState(0);
  const p = turn.current;
  if (!p) return null;

  if (phase === 'pass')
    return (
      <PassPhone
        to={`${p.avatar} ${p.name}`}
        onReady={() => {
          const role = drawRole()!;
          setCard({ text: drawText()!, role, options: shuffle([role, ...sample(TON_ROLLEN.filter((r) => r !== role), 3)]) });
          setPhase('secret');
          sfx.card();
        }}
      />
    );

  const right = choice === card.role;
  const guess = (r: string) => {
    setChoice(r);
    setPhase('done');
    if (r === card.role) {
      sfx.fanfare();
      setParty((n) => n + 1);
    } else {
      sfx.fail();
      buzz([80, 40, 80]);
      addStat(p.id, 'sips', 2);
    }
  };

  return (
    <div className="screen">
      <Confetti fire={party} />
      <PromptCard kicker={phase === 'secret' ? 'Sag nur diesen Satz' : `${p.name} sagt`} text={`„${card.text}“`} color="#a64dff">
        {phase !== 'guess' && <div style={{ color: 'var(--yellow)', fontSize: 26 }}>als: {card.role}</div>}
      </PromptCard>
      {phase === 'secret' && (
        <>
          <p className="center muted">Merk dir Satz und Rolle. Dann leg das Handy in die Mitte und leg los.</p>
          <Button big block color="green" onClick={() => setPhase('guess')}>
            Gemerkt
          </Button>
        </>
      )}
      {phase === 'guess' && (
        <>
          <p className="center">Welche Rolle war das? Einigt euch.</p>
          {card.options.map((r) => (
            <Button key={r} block color="purple" onClick={() => guess(r)}>
              {r}
            </Button>
          ))}
        </>
      )}
      {phase === 'done' && (
        <>
          <div className="notice">
            {right
              ? `Richtig! ${p.name} verteilt ${sips(2, settings.drinkMode)}.`
              : `Ihr habt „${choice}“ gehört. ${p.name} nimmt ${sips(2, settings.drinkMode && !p.noAlcohol)}.`}
          </div>
          <Button
            big
            block
            color="yellow"
            onClick={() => {
              turn.next();
              setPhase('pass');
            }}
          >
            Nächste Person
          </Button>
        </>
      )}
    </div>
  );
}
