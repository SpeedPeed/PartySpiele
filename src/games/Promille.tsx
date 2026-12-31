import { useState } from 'react';
import { Button, Confetti, PlayerChip, PlayerPicker, Seg } from '../components/ui';
import { sips } from '../lib/format';
import { useTurn } from '../lib/hooks';
import { useBusy } from '../lib/pause';
import { pick } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import { DISZIPLINEN, urteil } from './promilleTests';

const KURZ = ['ziele', 'farben', 'linie'];
/** Ab diesem Wert gibt es Wasser statt Schlucke. */
const WASSER_AB = 2.4;

const KEY = 'gaudi-promille-2';
type Entry = { t: number; v: number };
type History = Record<string, Entry[]>;
function load(): History {
  try {
    const h: History = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    // Nur der heutige Abend zählt
    return Object.fromEntries(Object.entries(h).map(([id, l]) => [id, l.filter((e) => Date.now() - e.t < 18 * 3600_000)]));
  } catch {
    return {};
  }
}

const fmt = (v: number) => v.toFixed(1).replace('.', ',') + ' ‰';
/** Abstand auf eine Nachkommastelle, damit 1,3 − 1,0 wirklich 0,3 ist. */
const dist = (a: number, b: number) => Math.round(Math.abs(a - b) * 10) / 10;
const clock = (t: number) => new Date(t).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' });

/** Verlauf des Abends als einfache Linie, Achse fest von 0 bis 4 ‰. */
function Verlauf({ list }: { list: Entry[] }) {
  const t0 = list[0].t;
  const span = Math.max(1, list[list.length - 1].t - t0);
  const pts = list.map((e) => ({ x: 20 + ((e.t - t0) / span) * 260, y: 90 - (e.v / 4) * 75 }));
  return (
    <figure className="pr-chart">
      <svg viewBox="0 0 300 100" role="img" aria-label={list.map((e) => `${clock(e.t)} Uhr: ${fmt(e.v)}`).join(', ')}>
        <line x1={10} x2={290} y1={90} y2={90} stroke="var(--muted)" />
        <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="var(--yellow)" strokeWidth={3} />
        {pts.map((p, i) => (
          <rect key={i} x={p.x - 4} y={p.y - 4} width={8} height={8} fill="var(--pink)" />
        ))}
      </svg>
      <figcaption className="row between muted small">
        <span>
          {clock(t0)} Uhr: {fmt(list[0].v)}
        </span>
        <span>
          {clock(list[list.length - 1].t)} Uhr: {fmt(list[list.length - 1].v)}
        </span>
      </figcaption>
    </figure>
  );
}

type Phase = 'start' | 'tipp' | 'info' | 'test' | 'result';

export default function Promille() {
  const { players, settings, addStat } = useStore();
  const turn = useTurn();
  const [mode, setMode] = useState<'kurz' | 'voll'>('kurz');
  const [phase, setPhase] = useState<Phase>('start');
  const [step, setStep] = useState(0);
  const [tipp, setTipp] = useState(1);
  const [results, setResults] = useState<(number | null)[]>([]);
  const [history, setHistory] = useState(load);
  const [spruch, setSpruch] = useState('');
  const [party, setParty] = useState(0);

  const p = turn.current ?? players[0];
  useBusy(phase === 'test');
  const tests = mode === 'voll' ? DISZIPLINEN : DISZIPLINEN.filter((d) => KURZ.includes(d.id));
  const test = tests[step];
  const mine = history[p.id] ?? [];
  const last = mine.at(-1);
  const value = last?.v ?? 0;
  const diff = dist(value, tipp);

  const done = (penalty: number | null) => {
    const all = [...results, penalty];
    setResults(all);
    if (step + 1 < tests.length) {
      setStep(step + 1);
      setPhase('info');
      return;
    }
    // Spaßwert: Durchschnitt aller messbaren Disziplinen auf 0–4 ‰ gestreckt
    const ok = all.filter((x) => x !== null);
    const v = Math.round((ok.reduce((a, b) => a + b, 0) / ok.length) * 40) / 10;
    const h = { ...history, [p.id]: [...mine, { t: Date.now(), v }] };
    setHistory(h);
    try {
      localStorage.setItem(KEY, JSON.stringify(h));
    } catch {
      /* kein Speicher */
    }
    const worst = Math.max(...ok);
    setSpruch(urteil(v) + (worst > 0.3 ? ' ' + pick(tests[all.indexOf(worst)].spott) : ''));
    const d = dist(v, tipp);
    if (d <= 0.3) setParty((n) => n + 1);
    if (d > 1 && v < WASSER_AB) addStat(p.id, 'sips', 2);
    sfx.fanfare();
    buzz([80, 40, 160]);
    setPhase('result');
  };

  const ranking = players
    .map((x) => ({ x, e: history[x.id]?.at(-1), erst: history[x.id]?.[0] }))
    .filter((r): r is { x: (typeof players)[number]; e: Entry; erst: Entry } => !!r.e)
    .sort((a, b) => b.e.v - a.e.v);

  return (
    <div className="screen">
      <Confetti fire={party} />
      {phase === 'start' && (
        <>
          <h2 className="center">Wer muss pusten?</h2>
          <PlayerPicker selected={[p.id]} onToggle={turn.set} />
          <Seg
            options={[
              { value: 'kurz', label: 'Kurz (3 Tests)' },
              { value: 'voll', label: 'Voll (6 Tests)' },
            ]}
            value={mode}
            onChange={setMode}
          />
          <Button big block color="yellow" onClick={() => setPhase('tipp')}>
            Zur Kontrolle
          </Button>
          {ranking.length > 0 && (
            <>
              <h2 className="center">Pegelstand der Runde</h2>
              {ranking.map(({ x, e, erst }) => (
                <div key={x.id} className="row between">
                  <PlayerChip player={x} />
                  <span>
                    <span className="muted small">{clock(e.t)} Uhr </span>
                    <b style={{ color: 'var(--yellow)' }}>{fmt(e.v)}</b>
                    {e.t > erst.t && (
                      <span className="small">
                        {' '}
                        {e.v < erst.v ? '−' : '+'}
                        {dist(e.v, erst.v).toFixed(1).replace('.', ',')}
                      </span>
                    )}
                  </span>
                </div>
              ))}
              {ranking.length > 1 && <div className="ok-notice">💧 {ranking[0].x.name} führt und trinkt ein Glas Wasser.</div>}
            </>
          )}
        </>
      )}

      {phase === 'tipp' && (
        <>
          <h2 className="center">{p.name}, schätz dich selbst ein</h2>
          <div className="big-num center">{fmt(tipp)}</div>
          <input className="pr-range" type="range" min={0} max={4} step={0.1} value={tipp} aria-label="Dein Tipp in Promille" onChange={(e) => setTipp(Number(e.target.value))} />
          <p className="center">
            Höchstens 0,3 daneben: Du verteilst {sips(3, settings.drinkMode)}. Mehr als 1,0 daneben: Du nimmst {sips(2, settings.drinkMode && !p.noAlcohol)}.
          </p>
          <Button
            big
            block
            color="yellow"
            onClick={() => {
              setResults([]);
              setStep(0);
              setPhase('info');
            }}
          >
            Tipp abgeben
          </Button>
        </>
      )}

      {phase === 'info' && (
        <>
          <p className="center muted">
            Test {step + 1} von {tests.length}
          </p>
          <h1 className="center" style={{ color: 'var(--yellow)' }}>
            {test.name}
          </h1>
          <p className="center">{test.info}</p>
          <Button big block color="green" onClick={() => setPhase('test')}>
            Los
          </Button>
        </>
      )}

      {phase === 'test' && <test.Comp key={test.id} onDone={done} />}

      {phase === 'result' && (
        <>
          <div className="row center">
            <PlayerChip player={p} selected />
          </div>
          <div className="big-num center">{fmt(value)}</div>
          <p className="center" style={{ fontSize: 26 }}>
            {spruch}
          </p>
          <div className="notice">
            Dein Tipp war {fmt(tipp)}.{' '}
            {diff <= 0.3
              ? `Du kennst dich. Verteile ${sips(3, settings.drinkMode)}.`
              : value >= WASSER_AB
                ? 'Für dich gibt es jetzt ein großes Glas Wasser und eine Pause.'
                : diff > 1
                  ? `Völlig daneben. Nimm ${sips(2, settings.drinkMode && !p.noAlcohol)}.`
                  : 'Knapp vorbei. Nichts passiert.'}
          </div>
          {tests.map((d, i) => {
            const r = results[i];
            return (
              <div key={d.id} className="pr-row">
                <span>{d.name}</span>
                <div className="sv-meter">
                  <div style={{ width: `${(r ?? 0) * 100}%`, background: (r ?? 0) < 0.35 ? 'var(--green)' : (r ?? 0) < 0.65 ? 'var(--yellow)' : 'var(--pink)' }} />
                </div>
                <span>{r === null ? '–' : fmt(r * 4)}</span>
              </div>
            );
          })}
          {mine.length > 1 && <Verlauf list={mine} />}
          <Button
            big
            block
            color="green"
            onClick={() => {
              turn.next();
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
