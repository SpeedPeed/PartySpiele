import { useEffect, useRef, useState } from 'react';
import { Button, Confetti, PassPhone, PromptCard, TimerBar } from '../components/ui';
import { ACTIVITY_WORDS } from '../data/activity';
import { useCountdown, useDeck, useStored, useTurn } from '../lib/hooks';
import { useBusy } from '../lib/pause';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import { useSipsFor } from './gameKit';
import { Erkannt, jubel, Notiert, SIZE, strich, useBuchen, Zeichenflaeche, type Buchung, type Point } from './rundeKit';
import './arcadeGames.css';

const WORDS = ACTIVITY_WORDS.filter((w) => w.d === 1).map((w) => w.w);
const SECS = 25;
const TAG_MS = 24 * 3600_000;

type Phase = 'pass' | 'word' | 'draw' | 'reveal' | 'done' | 'galerie';
interface Bild {
  t: number;
  id: string;
  name: string;
  word: string;
  s: Point[][];
}

const pfad = (s: Point[]) => s.map((p) => `${p.x},${p.y}`).join(' ');

export default function Blindzeichner() {
  const draw = useDeck('blindzeichner', WORDS);
  const { players } = useStore();
  const sipsFor = useSipsFor();
  const buchen = useBuchen();
  const turn = useTurn();
  const [phase, setPhase] = useState<Phase>('pass');
  const [word, setWord] = useState('');
  const [won, setWon] = useState(false);
  const [booked, setBooked] = useState<Buchung>([]);
  const [party, setParty] = useState(0);
  const [saved, setSaved] = useStored<Bild[]>('gaudi-galerie', []);
  const [worst, setWorst] = useState<number | null>(null);
  const strokes = useRef<Point[][]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const p = turn.current;
  const bilder = saved.filter((b) => Date.now() - b.t < TAG_MS);
  useBusy(phase === 'word');

  const reveal = () => {
    timer.stop();
    setPhase('reveal');
    sfx.drumroll(1);
  };
  const timer = useCountdown(SECS, reveal, { tick: true });

  // Zeichnung in rund 3 Sekunden Strich für Strich aufdecken
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (phase !== 'reveal' || !ctx) return;
    const segs = strokes.current.flatMap((s) => s.map((pt, i) => [s[Math.max(0, i - 1)], pt]));
    const step = Math.max(1, Math.ceil(segs.length / 180));
    ctx.clearRect(0, 0, SIZE, SIZE);
    let i = 0;
    let raf = 0;
    const loop = () => {
      for (const [a, b] of segs.slice(i, i + step)) strich(ctx, a, b);
      i += step;
      if (i < segs.length) raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  if (!p) return null;
  if (phase === 'pass')
    return (
      <PassPhone
        to={`${p.avatar} ${p.name}`}
        onReady={() => {
          setWord(draw() ?? '');
          strokes.current = [];
          setPhase('word');
          sfx.card();
        }}
      />
    );

  const finish = (ok: boolean) => {
    setWon(ok);
    setBooked(ok ? [] : buchen(players.map((x) => ({ p: x, n: 1 }))));
    if (strokes.current.length) setSaved([...bilder.slice(-19), { t: Date.now(), id: p.id, name: p.name, word, s: strokes.current }]);
    setPhase('done');
    jubel(ok);
    if (ok) setParty((n) => n + 1);
  };
  const next = () => {
    turn.next();
    setPhase('pass');
  };

  if (phase === 'galerie') {
    const w = bilder.find((b) => b.t === worst);
    const maler = players.find((x) => x.id === w?.id);
    return (
      <div className="screen">
        <h2 className="center">{w ? 'Das schlechteste Bild des Abends' : 'Auf 3 zeigen alle auf das schlechteste Bild'}</h2>
        {w && (
          <>
            <div className="notice">
              „{w.word}“ von {w.name}. Dafür gibt es {sipsFor(2, maler)}.
            </div>
            <Notiert key={w.t} list={booked} />
          </>
        )}
        <div className="grid2">
          {(w ? [w] : bilder).map((b) => (
            <button
              key={b.t}
              className="sv-bild"
              disabled={!!w}
              onClick={() => {
                const x = players.find((y) => y.id === b.id);
                setBooked(x ? buchen([{ p: x, n: 2 }]) : []);
                setWorst(b.t);
                sfx.fanfare();
              }}
            >
              <svg viewBox={`0 0 ${SIZE} ${SIZE}`} fill="none" stroke="#1c1710" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
                {b.s.map((s, i) => (
                  <polyline key={i} points={pfad(s.length > 1 ? s : [s[0], s[0]])} />
                ))}
              </svg>
              <span className="ellipsis">{b.word}</span>
              <span className="ellipsis small">{b.name}</span>
            </button>
          ))}
        </div>
        {w && (
          <Button
            block
            color="ghost"
            onClick={() => {
              setSaved([]);
              next();
            }}
          >
            Galerie leeren und weiter
          </Button>
        )}
        <Button big block color="yellow" onClick={next}>
          Weiterzeichnen
        </Button>
      </div>
    );
  }

  return (
    <div className="screen">
      <Confetti fire={party} />
      {phase === 'word' && (
        <>
          <PromptCard kicker="Zeichne blind" text={word} color="#3dff6e" />
          <p className="center">Du siehst beim Zeichnen nichts. Du hast {SECS} Sekunden, keine Buchstaben.</p>
          <Button
            big
            block
            color="green"
            onClick={() => {
              setPhase('draw');
              timer.start();
            }}
          >
            Los
          </Button>
        </>
      )}
      {phase !== 'word' && (
        <div className={'ga-split' + (phase === 'done' ? ' fertig' : '')}>
          <Zeichenflaeche canvas={canvas} strokes={strokes} aktiv={phase === 'draw'} blind />
          <div className="col">
            {phase === 'draw' && (
              <>
                <TimerBar left={timer.left} total={SECS} />
                <Button block color="ghost" onClick={reveal}>
                  Fertig
                </Button>
              </>
            )}
            {phase === 'reveal' && (
              <>
                <p className="center">Was soll das sein? Ratet laut. {p.name} entscheidet, ob es stimmt.</p>
                <div className="grid2">
                  <Button color="green" onClick={() => finish(true)}>
                    Erkannt
                  </Button>
                  <Button color="red" onClick={() => finish(false)}>
                    Keine Ahnung
                  </Button>
                </div>
              </>
            )}
            {phase === 'done' && (
              <>
                <h2 className="center">Es war: {word}</h2>
                <Erkannt ok={won} actors={[p]} booked={booked} />
                {bilder.length > 1 && (
                  <Button
                    block
                    small
                    color="purple"
                    onClick={() => {
                      setWorst(null);
                      setPhase('galerie');
                    }}
                  >
                    🖼 Galerie ({bilder.length}): schlechtestes Bild wählen
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}
      {phase === 'done' && (
        <Button big block color="yellow" onClick={next}>
          Nächste Person
        </Button>
      )}
    </div>
  );
}
