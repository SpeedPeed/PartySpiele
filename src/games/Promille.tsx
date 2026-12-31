import { useRef, useState } from 'react';
import { Button, PlayerChip, PlayerPicker } from '../components/ui';
import { between, pick, shuffle } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { useStore } from '../lib/store';

const TARGETS = 8;
const WORDS = 8;
const FARBEN = [
  { n: 'ROT', c: '#ff5f5f' },
  { n: 'BLAU', c: '#5fa8ff' },
  { n: 'GELB', c: '#ffe03a' },
  { n: 'GRÜN', c: '#3dff6e' },
];
const URTEILE: [number, string][] = [
  [0.4, 'Verdächtig nüchtern. Bist du krank?'],
  [0.9, 'Alles im Griff. Sagst zumindest du.'],
  [1.6, 'Gesprächig, mutig und leicht schief.'],
  [2.4, 'Du erklärst gerade jemandem die Welt.'],
  [3.2, 'Bitte ein Glas Wasser. Und einen Sessel.'],
  [99, 'Das Handy hat Angst vor dir. Wasser, jetzt.'],
];

const KEY = 'gaudi-promille';
type History = Record<string, { t: number; v: number }[]>;
function load(): History {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

/** Spaßwert: langsamer Durchschnitt und Fehler treiben ihn hoch. */
const score = (tapMs: number, colorMs: number, errors: number) =>
  Math.min(4, Math.max(0, (tapMs - 550) / 500) + Math.max(0, (colorMs - 900) / 900) + errors * 0.25);

const spot = () => ({ x: between(12, 88), y: between(12, 88) });
const card = () => {
  const [word, ink] = shuffle(FARBEN);
  return { word: word.n, ink };
};

export default function Promille() {
  const { players } = useStore();
  const [who, setWho] = useState<string>(players[0].id);
  const [phase, setPhase] = useState<'start' | 'tap' | 'mid' | 'color' | 'result'>('start');
  const [n, setN] = useState(0);
  const [pos, setPos] = useState(spot);
  const [stroop, setStroop] = useState(card);
  const [history, setHistory] = useState(load);
  const t0 = useRef(0);
  const tapMs = useRef(0);
  const errors = useRef(0);

  const p = players.find((x) => x.id === who) ?? players[0];
  const mine = (history[p.id] ?? []).filter((h) => Date.now() - h.t < 24 * 3600_000);
  const value = mine.at(-1)?.v ?? 0;
  const fmt = (v: number) => v.toFixed(1).replace('.', ',') + ' ‰';

  const begin = (next: 'tap' | 'color') => {
    setN(0);
    t0.current = Date.now();
    setPhase(next);
    if (next === 'tap') errors.current = 0;
  };

  const hit = () => {
    sfx.tick();
    if (n + 1 < TARGETS) {
      setN(n + 1);
      setPos(spot());
      return;
    }
    tapMs.current = (Date.now() - t0.current) / TARGETS;
    setPhase('mid');
  };

  const answer = (name: string) => {
    if (name !== stroop.ink.n) {
      errors.current++;
      sfx.fail();
      buzz(120);
    } else sfx.tick();
    if (n + 1 < WORDS) {
      setN(n + 1);
      setStroop(card());
      return;
    }
    const v = score(tapMs.current, (Date.now() - t0.current) / WORDS, errors.current);
    const h = { ...history, [p.id]: [...mine, { t: Date.now(), v }] };
    setHistory(h);
    try {
      localStorage.setItem(KEY, JSON.stringify(h));
    } catch {
      /* kein Speicher */
    }
    pick([sfx.fanfare, sfx.powerup])();
    setPhase('result');
  };

  return (
    <div className="screen">
      {phase === 'start' && (
        <>
          <h2 className="center">Wer muss pusten?</h2>
          <PlayerPicker selected={[p.id]} onToggle={setWho} />
          <p className="center">Teil 1: Triff {TARGETS} Ziele, so schnell du kannst. Daneben zählt als Fehler.</p>
          <Button big block color="yellow" onClick={() => begin('tap')}>
            Test starten
          </Button>
        </>
      )}

      {phase === 'tap' && (
        <>
          <p className="center">
            {n} / {TARGETS}
          </p>
          <div className="sv-field" onPointerDown={(e) => e.target === e.currentTarget && errors.current++}>
            <button key={n} className="sv-target" aria-label="Ziel" style={{ left: pos.x + '%', top: pos.y + '%' }} onPointerDown={hit} />
          </div>
        </>
      )}

      {phase === 'mid' && (
        <>
          <h2 className="center">Teil 2</h2>
          <p className="center">
            Tippe die <b>Farbe der Schrift</b> an, nicht das Wort, das dort steht.
          </p>
          <Button big block color="yellow" onClick={() => begin('color')}>
            Weiter
          </Button>
        </>
      )}

      {phase === 'color' && (
        <>
          <p className="center">
            {n + 1} / {WORDS}
          </p>
          <div className="big-num center" style={{ color: stroop.ink.c, textShadow: 'none', padding: '40px 0' }}>
            {stroop.word}
          </div>
          <div className="grid2">
            {FARBEN.map((f) => (
              <Button key={f.n} big silent color="ghost" onClick={() => answer(f.n)}>
                {f.n}
              </Button>
            ))}
          </div>
        </>
      )}

      {phase === 'result' && (
        <>
          <div className="row center">
            <PlayerChip player={p} selected />
          </div>
          <div className="big-num center">{fmt(value)}</div>
          <p className="center" style={{ fontSize: 28 }}>
            {URTEILE.find(([max]) => value < max)?.[1]}
          </p>
          {mine.length > 1 && (
            <div className="notice">
              Heute bisher:{' '}
              {mine.map((h) => `${new Date(h.t).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' })} Uhr ${fmt(h.v)}`).join(' · ')}
            </div>
          )}
          <Button
            big
            block
            color="green"
            onClick={() => {
              setWho(players[(players.indexOf(p) + 1) % players.length].id);
              setPhase('start');
            }}
          >
            Nächste Person
          </Button>
        </>
      )}
      {(phase === 'start' || phase === 'result') && (
        <p className="center muted small">Nur ein Spaßwert, keine Messung. Er sagt nichts über Fahrtauglichkeit. Wer getrunken hat, fährt nicht.</p>
      )}
    </div>
  );
}
