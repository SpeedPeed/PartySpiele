import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BigCountdown } from '../components/PartyHost';
import { Button, PlayerChip, PromptCard, Rich } from '../components/ui';
import { VORSAETZE } from '../data/silvester';
import { newYear, vorsatzJahr } from '../lib/alarm';
import { useDeck, useFill, useStored, useTurn } from '../lib/hooks';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';

export default function Silvester() {
  const draw = useDeck('vorsaetze', VORSAETZE);
  const fill = useFill();
  const turn = useTurn();
  const nav = useNavigate();
  const { players } = useStore();
  const jahr = vorsatzJahr();
  const [saved, setSaved] = useStored<{ jahr: number; texte: Record<string, string> }>('gaudi-vorsaetze', { jahr, texte: {} });
  const texte = saved.jahr === jahr ? saved.texte : {};
  // Zuerst alle, die noch keinen Vorsatz haben, dann reihum.
  const offen = players.filter((p) => !texte[p.id]);
  const dran = turn.current && offen.length && texte[turn.current.id] ? offen[0] : turn.current;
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
      {players.length > 0 && !offen.length && (
        <div className="ok-notice center">Alle haben einen Vorsatz. 📸 Jetzt Gruppenfoto: zusammenrücken und lachen!</div>
      )}
      {players.length > 1 && offen.length > 0 && offen.length < players.length && (
        <div className="row wrap center">
          <span className="muted small">Noch ohne Vorsatz:</span>
          {offen.map((p) => (
            <PlayerChip key={p.id} player={p} />
          ))}
        </div>
      )}
      {Object.keys(texte).length > 0 && (
        <details>
          <summary>Alle Vorsätze für {jahr}</summary>
          {players
            .filter((p) => texte[p.id])
            .map((p) => (
              <p key={p.id}>
                {p.avatar} <Rich text={texte[p.id]} />
              </p>
            ))}
        </details>
      )}
      {dran ? (
        <Button
          big
          block
          color="yellow"
          onClick={() => {
            const t = fill((draw() ?? '').replaceAll('{jahr}', String(jahr)), dran).text;
            setText(t);
            setSaved({ jahr, texte: { ...texte, [dran.id]: t } });
            setN((x) => x + 1);
            turn.set(players[(players.indexOf(dran) + 1) % players.length].id);
            sfx.card();
          }}
        >
          Vorsatz für {dran.name}
        </Button>
      ) : (
        <Button big block color="yellow" onClick={() => nav('/spieler')}>
          Für Vorsätze: Spieler eintragen
        </Button>
      )}
    </div>
  );
}
