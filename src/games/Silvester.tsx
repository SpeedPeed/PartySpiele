import { useEffect, useState } from 'react';
import { BigCountdown } from '../components/PartyHost';
import { Button, PromptCard } from '../components/ui';
import { VORSAETZE } from '../data/silvester';
import { newYear } from '../lib/alarm';
import { useDeck, useFill, useTurn } from '../lib/hooks';
import { sfx } from '../lib/sound';

export default function Silvester() {
  const draw = useDeck('vorsaetze', VORSAETZE);
  const fill = useFill();
  const turn = useTurn();
  const [now, setNow] = useState(Date.now());
  const [text, setText] = useState('');
  const [n, setN] = useState(0);
  const [test, setTest] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(iv);
  }, []);

  const target = newYear(new Date(now));
  const s = Math.max(0, Math.ceil((target.getTime() - now) / 1000));
  const two = (x: number) => String(x).padStart(2, '0');
  const days = Math.floor(s / 86400);

  return (
    <div className="screen">
      {test > 0 && <BigCountdown target={test} onClose={() => setTest(0)} />}
      <p className="center muted">{s ? `Noch bis ${target.getFullYear()}` : 'Prosit Neujahr!'}</p>
      <div className="sv-clock">{s ? `${days ? days + 'T ' : ''}${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : target.getFullYear()}</div>
      <p className="center muted small">Um 23:59 Uhr startet der große Countdown von selbst, auch mitten in einem Spiel.</p>
      <Button block color="ghost" onClick={() => setTest(Date.now() + 10_000)}>
        Generalprobe (10 Sekunden)
      </Button>
      {text && <PromptCard kicker="Vorsatz fürs neue Jahr" text={text} color="#ffe03a" cardKey={n} />}
      <Button
        big
        block
        color="yellow"
        onClick={() => {
          setText(fill(draw() ?? '', turn.current).text);
          setN((x) => x + 1);
          turn.next();
          sfx.card();
        }}
      >
        Vorsatz ziehen
      </Button>
    </div>
  );
}
