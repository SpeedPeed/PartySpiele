import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Button } from '../components/ui';
import { between, pick, shuffle } from '../lib/random';
import { buzz, sfx } from '../lib/sound';

/** Ergebnis je Disziplin: 0 = perfekt, 1 = Totalausfall, null = nicht messbar (zählt nicht). */
type TestProps = { onDone: (penalty: number | null) => void };
// Tempo wird in den Tests bei 0 gekappt, damit blindes Schnelltippen keine Fehler ausgleicht.
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export const FARBEN = [
  { n: 'ROT', c: '#ff5f5f' },
  { n: 'BLAU', c: '#5fa8ff' },
  { n: 'GELB', c: '#ffe03a' },
  { n: 'GRÜN', c: '#3dff6e' },
];

const TARGETS = 8;
const spot = () => ({ x: between(12, 88), y: between(12, 88) });

function Ziele({ onDone }: TestProps) {
  const [n, setN] = useState(0);
  const [pos, setPos] = useState(spot);
  const t0 = useRef(Date.now());
  const miss = useRef(0);
  const hit = () => {
    sfx.tick();
    if (n + 1 === TARGETS) return onDone(clamp(Math.max(0, (Date.now() - t0.current) / TARGETS - 550) / 1000 + miss.current * 0.08));
    setN(n + 1);
    setPos(spot());
  };
  return (
    <>
      <p className="center">
        {n} / {TARGETS}
      </p>
      <div
        className="sv-field"
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget) return;
          miss.current++;
          buzz(80);
        }}
      >
        <button key={n} className="sv-target" aria-label="Ziel" style={{ left: pos.x + '%', top: pos.y + '%' }} onPointerDown={hit} />
      </div>
    </>
  );
}

const WORDS = 8;
const card = () => {
  const [word, ink] = shuffle(FARBEN);
  return { word: word.n, ink };
};

function Farben({ onDone }: TestProps) {
  const [n, setN] = useState(0);
  const [cur, setCur] = useState(card);
  const t0 = useRef(Date.now());
  const wrong = useRef(0);
  const answer = (name: string) => {
    if (name === cur.ink.n) sfx.tick();
    else {
      wrong.current++;
      sfx.fail();
      buzz(120);
    }
    if (n + 1 === WORDS) return onDone(clamp(Math.max(0, (Date.now() - t0.current) / WORDS - 900) / 1800 + wrong.current * 0.15));
    setN(n + 1);
    setCur(card());
  };
  return (
    <>
      <p className="center">
        {n + 1} / {WORDS}
      </p>
      <div className="big-num center" style={{ color: cur.ink.c, textShadow: 'none', padding: '40px 0' }}>
        {cur.word}
      </div>
      <div className="grid2">
        {FARBEN.map((f) => (
          <Button key={f.n} big silent color="ghost" onClick={() => answer(f.n)}>
            {f.n}
          </Button>
        ))}
      </div>
    </>
  );
}

/** Mittellinie der Straße: x-Position (0–100) zur Höhe y (0–100). */
const roadX = (y: number) => 50 + 26 * Math.sin(y / 11) + 8 * Math.sin(y / 5);
const ROAD = Array.from({ length: 101 }, (_, y) => `${roadX(y)},${y}`).join(' ');

function Linie({ onDone }: TestProps) {
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([]);
  const run = useRef({ t0: 0, far: 0, dev: 0, lifts: 0, done: false });

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = run.current;
    if (r.done || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * 100;
    const y = ((e.clientY - b.top) / b.height) * 100;
    // Nur Fortschritt nach unten zählt, gewichtet mit der zurückgelegten Strecke. Sprünge zählen voll.
    if (y > r.far) {
      const step = Math.min(y, 100) - r.far;
      r.dev += step * (step > 25 ? 30 : Math.abs(x - roadX(Math.min(y, 100))));
      r.far = Math.min(y, 100);
    }
    setTrail((t) => [...t, { x, y }]);
    if (r.far >= 96) {
      r.done = true;
      const secs = (Date.now() - r.t0) / 1000;
      onDone(clamp((r.dev / r.far - 2.5) / 14 + Math.max(0, secs - 9) / 20 + r.lifts * 0.12));
    }
  };

  return (
    <div
      className="sv-field"
      onPointerDown={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        // Weiterfahren nur ungefähr dort, wo der Finger zuletzt war (am Start: oben).
        if (((e.clientY - b.top) / b.height) * 100 > run.current.far + 15) return buzz(80);
        if (!run.current.t0) run.current.t0 = Date.now();
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerUp={(e) => {
        if (run.current.done || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        run.current.lifts++;
        buzz(80);
      }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}>
        <polyline points={ROAD} fill="none" stroke="#fff" strokeWidth={26} vectorEffect="non-scaling-stroke" opacity={0.15} />
        <polyline points={ROAD} fill="none" stroke="var(--yellow)" strokeWidth={4} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" />
        <polyline points={trail.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="var(--pink)" strokeWidth={6} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

const ZIEL_SEK = 7;

function Zeit({ onDone }: TestProps) {
  const [t0, setT0] = useState(0);
  const [diff, setDiff] = useState<number | null>(null);
  if (diff !== null)
    return (
      <>
        <div className="big-num center">{(ZIEL_SEK + diff).toFixed(2).replace('.', ',')} s</div>
        <p className="center">
          {Math.abs(diff).toFixed(2).replace('.', ',')} Sekunden zu {diff > 0 ? 'spät' : 'früh'}.
        </p>
        <Button big block color="yellow" onClick={() => onDone(clamp((Math.abs(diff) - 0.3) / 2.7))}>
          Weiter
        </Button>
      </>
    );
  return (
    <Button big block silent color={t0 ? 'red' : 'green'} style={{ minHeight: 220 }} onClick={() => (t0 ? setDiff((Date.now() - t0) / 1000 - ZIEL_SEK) : setT0(Date.now()))}>
      {t0 ? 'Stopp' : 'Start'}
    </Button>
  );
}

const LEN = 6;

function Merken({ onDone }: TestProps) {
  const [seq] = useState(() => Array.from({ length: LEN }, () => between(0, 3)));
  const [step, setStep] = useState(0); // gerade gezeigte Farbe
  const [lit, setLit] = useState(false);
  const [got, setGot] = useState(0);
  const showing = step < LEN;

  useEffect(() => {
    if (!showing) return;
    setLit(false);
    const on = setTimeout(() => {
      setLit(true);
      sfx.tock();
    }, 220);
    const next = setTimeout(() => {
      setLit(false);
      setStep((s) => s + 1);
    }, 750);
    return () => {
      clearTimeout(on);
      clearTimeout(next);
    };
  }, [step, showing]);

  const press = (i: number) => {
    if (i !== seq[got]) {
      sfx.fail();
      buzz(200);
      return onDone(clamp(1 - got / LEN));
    }
    sfx.tick();
    if (got + 1 === LEN) return onDone(0);
    setGot(got + 1);
  };

  return (
    <>
      <p className="center">{showing ? 'Merk dir die Reihenfolge …' : `Jetzt du: ${got} / ${LEN}`}</p>
      <div className="grid2">
        {FARBEN.map((f, i) => (
          <button key={f.n} className="pr-pad" aria-label={f.n} disabled={showing} style={{ background: f.c, opacity: showing ? (lit && seq[step] === i ? 1 : 0.18) : 1 }} onClick={() => press(i)} />
        ))}
      </div>
    </>
  );
}

const BALANCE_S = 8;
type MotionCtor = { requestPermission?: () => Promise<string> };

function Balance({ onDone }: TestProps) {
  const [phase, setPhase] = useState<'idle' | 'ready' | 'run' | 'none'>('idle');
  const [left, setLeft] = useState(3);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (phase !== 'ready' && phase !== 'run') return;
    const secs = phase === 'ready' ? 3 : BALANCE_S;
    const end = Date.now() + secs * 1000;
    setLeft(secs);
    let mean: number[] | null = null;
    let sum = 0;
    let count = 0;
    // Wackeln = Abweichung vom gleitenden Mittel; so stört die Schwerkraft nicht.
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (a?.x == null || a.y == null || a.z == null) return;
      const v = [a.x, a.y, a.z];
      if (!mean) mean = v;
      const m = mean;
      sum += Math.hypot(...v.map((x, i) => x - m[i]));
      mean = m.map((x, i) => x * 0.9 + v[i] * 0.1);
      count++;
    };
    if (phase === 'run') window.addEventListener('devicemotion', onMotion);
    const iv = setInterval(() => {
      const l = Math.ceil((end - Date.now()) / 1000);
      setLeft(Math.max(0, l));
      if (Date.now() < end) return;
      clearInterval(iv);
      buzz(150);
      if (phase === 'ready') {
        sfx.select();
        setPhase('run');
      } else if (count < 10) setPhase('none');
      else {
        sfx.coin();
        doneRef.current(clamp((sum / count - 0.25) / 1.8));
      }
    }, 100);
    return () => {
      clearInterval(iv);
      window.removeEventListener('devicemotion', onMotion);
    };
  }, [phase]);

  const start = async () => {
    const M = (window as unknown as { DeviceMotionEvent?: MotionCtor }).DeviceMotionEvent;
    try {
      // iPhone fragt nach einer Erlaubnis, Android nicht
      if (!M || (M.requestPermission && (await M.requestPermission()) !== 'granted')) return setPhase('none');
      setPhase('ready');
    } catch {
      setPhase('none');
    }
  };

  if (phase === 'none')
    return (
      <>
        <div className="notice">Dieses Gerät liefert keine Bewegungsdaten. Die Disziplin zählt nicht mit.</div>
        <Button big block color="yellow" onClick={() => onDone(null)}>
          Weiter
        </Button>
      </>
    );
  if (phase === 'idle')
    return (
      <Button big block color="green" onClick={start}>
        Bereit
      </Button>
    );
  return (
    <>
      <p className="center">{phase === 'ready' ? 'Arm ausstrecken, ein Bein hoch …' : 'Nicht wackeln!'}</p>
      <div className="big-num center">{left}</div>
    </>
  );
}

export interface Disziplin {
  id: string;
  name: string;
  info: string;
  /** Kommentar, wenn das die schlechteste Disziplin war. */
  spott: string[];
  Comp: (p: TestProps) => ReactNode;
}

export const DISZIPLINEN: Disziplin[] = [
  { id: 'ziele', name: 'Zielwasser', info: `Triff ${TARGETS} Ziele, so schnell du kannst. Daneben tippen kostet Punkte.`, spott: ['Das Ziel war groß. Und es stand still.', 'Der Bildschirm hat jetzt Dellen, das Ziel nicht.'], Comp: Ziele },
  { id: 'farben', name: 'Farbenlehre', info: 'Tippe die Farbe der Schrift an, nicht das Wort, das dort steht.', spott: ['Vier Farben waren eindeutig drei zu viel.', 'Bitte heute keine Kabel mehr anschließen.'], Comp: Farben },
  { id: 'linie', name: 'Schlangenlinie', info: 'Fahr mit dem Finger von oben nach unten der gelben Linie nach. Nicht absetzen, nicht trödeln.', spott: ['Die Linie war ein Vorschlag, oder?', 'Selbst der Finger braucht heute ein Taxi.'], Comp: Linie },
  { id: 'zeit', name: 'Innere Uhr', info: `Drück Start, zähl still im Kopf und stopp nach genau ${ZIEL_SEK} Sekunden.`, spott: ['Du lebst in einer anderen Zeitzone.', 'Mitternacht wird für dich eine Überraschung.'], Comp: Zeit },
  { id: 'merken', name: 'Kurzzeitgedächtnis', info: `${LEN} Farben leuchten nacheinander auf. Tippe sie in derselben Reihenfolge.`, spott: ['Weißt du noch, wie du heißt?', 'Goldfische sind beeindruckt. Nur Goldfische.'], Comp: Merken },
  { id: 'balance', name: 'Flamingo', info: `Steh ${BALANCE_S} Sekunden auf einem Bein und halte das Handy mit gestrecktem Arm ruhig. Halte Abstand zu Tisch und Gläsern.`, spott: ['Das war kein Flamingo, das war ein Erdbeben.', 'Der Boden hat sich eindeutig zuerst bewegt.'], Comp: Balance },
];

const URTEILE: [number, string[]][] = [
  [0.4, ['Verdächtig nüchtern. Bist du krank?', 'Du bist heute die erwachsene Person im Raum. Mein Beileid.', 'Steril. Man könnte dich im OP einsetzen.']],
  [0.9, ['Alles im Griff. Sagst zumindest du.', 'Leicht beschwingt, aber noch steuerbar.', 'Du merkst noch, wenn die Musik schlecht ist.']],
  [1.6, ['Gesprächig, mutig und leicht schief.', 'Ab jetzt hältst du dich für einen guten Tänzer.', 'Du planst gerade einen gemeinsamen Urlaub mit Fremden.']],
  [2.4, ['Du erklärst gerade jemandem die Welt.', 'Handy weg von den Ex-Kontakten. Sofort.', 'Du hast heute schon dreimal „Ich mag dich echt“ gesagt.']],
  [3.2, ['Bitte ein Glas Wasser. Und einen Sessel.', 'Dein Körper ist hier, der Rest sucht noch einen Parkplatz.', 'Du winkst Leuten zu, die Jacken sind.']],
  [99, ['Das Handy hat Angst vor dir.', 'Die Wissenschaft möchte mit dir sprechen.', 'Fehler 404: Gleichgewicht nicht gefunden.']],
];
export const urteil = (v: number) => pick((URTEILE.find(([max]) => v < max) ?? URTEILE[URTEILE.length - 1])[1]);
