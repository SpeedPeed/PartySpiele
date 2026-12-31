import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button, Confetti, PassPhone, PromptCard, TimerBar } from '../components/ui';
import { ACTIVITY_WORDS } from '../data/activity';
import { sips } from '../lib/format';
import { useCountdown, useDeck, useTurn } from '../lib/hooks';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';

const WORDS = ACTIVITY_WORDS.filter((w) => w.d === 1).map((w) => w.w);
const SECS = 25;
const SIZE = 600;

type Phase = 'pass' | 'word' | 'draw' | 'reveal' | 'done';
type Point = { x: number; y: number };

export default function Blindzeichner() {
  const draw = useDeck('blindzeichner', WORDS);
  const { settings, addStat } = useStore();
  const turn = useTurn();
  const [phase, setPhase] = useState<Phase>('pass');
  const [word, setWord] = useState('');
  const [won, setWon] = useState(false);
  const [party, setParty] = useState(0);
  const strokes = useRef<Point[][]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const p = turn.current;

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
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1c1710';
    let i = 0;
    let raf = 0;
    const loop = () => {
      for (const [a, b] of segs.slice(i, i + step)) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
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

  const at = (e: PointerEvent<HTMLCanvasElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  };
  const finish = (ok: boolean) => {
    setWon(ok);
    setPhase('done');
    if (ok) {
      sfx.fanfare();
      setParty((n) => n + 1);
    } else {
      sfx.fail();
      addStat(p.id, 'sips', 2);
    }
  };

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
      {phase === 'draw' && <TimerBar left={timer.left} total={SECS} />}
      {phase === 'reveal' && <h2 className="center">Was soll das sein?</h2>}
      {phase === 'done' && <h2 className="center">Es war: {word}</h2>}
      {phase !== 'word' && (
        <canvas
          ref={canvas}
          className="sv-canvas"
          width={SIZE}
          height={SIZE}
          onPointerDown={(e) => {
            if (phase !== 'draw') return;
            e.currentTarget.setPointerCapture(e.pointerId);
            strokes.current.push([at(e)]);
          }}
          onPointerMove={(e) => {
            if (phase === 'draw' && e.currentTarget.hasPointerCapture(e.pointerId)) strokes.current.at(-1)?.push(at(e));
          }}
        />
      )}
      {phase === 'draw' && (
        <Button block color="ghost" onClick={reveal}>
          Fertig
        </Button>
      )}
      {phase === 'reveal' && (
        <div className="grid2">
          <Button color="green" onClick={() => finish(true)}>
            Erkannt
          </Button>
          <Button color="red" onClick={() => finish(false)}>
            Keine Ahnung
          </Button>
        </div>
      )}
      {phase === 'done' && (
        <>
          <div className="notice">
            {won ? `Ein Meisterwerk. ${p.name} verteilt ${sips(2, settings.drinkMode)}.` : `Moderne Kunst. ${p.name} nimmt ${sips(2, settings.drinkMode && !p.noAlcohol)}.`}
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
