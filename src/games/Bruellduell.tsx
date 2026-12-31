import { useEffect, useRef, useState } from 'react';
import { Button, Confetti, PlayerChip, Seg } from '../components/ui';
import { BRUELL_WOERTER } from '../data/silvester';
import { sips } from '../lib/format';
import { useDeck } from '../lib/hooks';
import { closeMic, openMic } from '../lib/mic';
import { between } from '../lib/random';
import { audioContext, buzz, sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import './mixSpiele.css';

const MS = 3000;

/** Effektivwert (0–1) → Anzeige 0–100, logarithmisch wie das Gehör. */
const toScore = (rms: number) => Math.round(Math.min(100, Math.max(0, ((20 * Math.log10(rms + 1e-6) + 55) / 53) * 100)));

export default function Bruellduell() {
  const draw = useDeck('bruell', BRUELL_WOERTER);
  const { players, settings, addStat } = useStore();
  const [mode, setMode] = useState<'laut' | 'ziel'>('laut');
  const [word, setWord] = useState(() => draw() ?? '');
  const [target, setTarget] = useState(() => between(35, 85));
  const [scores, setScores] = useState<{ id: string; v: number }[]>([]);
  const [live, setLive] = useState<number | null>(null);
  const [err, setErr] = useState('');
  const [party, setParty] = useState(0);
  const stopRef = useRef<(() => void) | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stopRef.current?.();
    };
  }, []);

  const cur = players[scores.length];
  const rank = (s: { v: number }) => (mode === 'laut' ? -s.v : Math.abs(s.v - target));

  const measure = async () => {
    setErr('');
    setLive(0);
    try {
      const a = audioContext();
      const stream = await openMic();
      if (!alive.current || !a) return closeMic(stream);
      const src = a.createMediaStreamSource(stream);
      const an = a.createAnalyser();
      an.fftSize = 2048;
      src.connect(an);
      const data = new Float32Array(an.fftSize);
      let peak = 0;
      const end = Date.now() + MS;
      const stop = () => {
        clearInterval(iv);
        src.disconnect();
        closeMic(stream);
        stopRef.current = null;
      };
      const iv = setInterval(() => {
        an.getFloatTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += v * v;
        const s = toScore(Math.sqrt(sum / data.length));
        peak = Math.max(peak, s);
        setLive(s);
        if (Date.now() < end) return;
        stop();
        const all = [...scores, { id: cur.id, v: peak }];
        setScores(all);
        setLive(null);
        buzz(60);
        if (all.length < players.length) return sfx.coin();
        const sorted = [...all].sort((x, y) => rank(x) - rank(y));
        const worst = rank(sorted[sorted.length - 1]);
        if (worst > rank(sorted[0])) for (const l of sorted) if (rank(l) === worst) addStat(l.id, 'sips', 2);
        sfx.fanfare();
        setParty((n) => n + 1);
      }, 40);
      stopRef.current = stop;
    } catch {
      setErr('Kein Zugriff auf das Mikrofon. Erlaube es in den Browser-Einstellungen für diese Seite.');
      setLive(null);
    }
  };

  const reset = () => {
    setScores([]);
    setWord(draw() ?? '');
    setTarget(between(35, 85));
  };

  const sorted = [...scores].sort((x, y) => rank(x) - rank(y));
  const names = (list: typeof scores) => list.map((s) => players.find((p) => p.id === s.id)?.name).join(' & ');
  const best = sorted.filter((s) => rank(s) === rank(sorted[0]));
  const worst = sorted.filter((s) => rank(s) === rank(sorted[sorted.length - 1]));

  return (
    <div className="screen">
      <Confetti fire={party} />
      {!scores.length && live === null && (
        <Seg
          options={[
            { value: 'laut', label: 'Vollgas' },
            { value: 'ziel', label: 'Punktlandung' },
          ]}
          value={mode}
          onChange={setMode}
        />
      )}

      {cur ? (
        <>
          <div className="row center">
            <PlayerChip player={cur} selected />
          </div>
          <p className="center">{mode === 'laut' ? 'Brüll so laut du kannst:' : 'Ruf genau so laut:'}</p>
          {mode === 'ziel' && <div className="big-num center">{target}</div>}
          <h1 className="center" style={{ fontSize: 26, color: 'var(--cyan)' }}>
            {word}
          </h1>
          {mode === 'laut' && (
            <div className="sv-meter">
              <div style={{ width: `${live ?? 0}%` }} />
            </div>
          )}
          <Button big block silent color="red" disabled={live !== null} onClick={measure}>
            {live !== null ? 'JETZT!' : 'Mikrofon an'}
          </Button>
          <p className="center muted small">3 Sekunden, der lauteste Moment zählt. Handy immer gleich weit weg halten, nie direkt ans Ohr von jemandem.</p>
        </>
      ) : (
        <>
          <h2 className="center">{mode === 'laut' ? 'Die Rangliste' : `Ziel war ${target}`}</h2>
          <div className="notice">
            {best.length === scores.length
              ? `Gleichstand! Alle nehmen ${sips(1, settings.drinkMode)}.`
              : `${names(best)}: ${sips(2, settings.drinkMode)} verteilen. ${names(worst)}: ${sips(2, settings.drinkMode)} nehmen.`}
          </div>
        </>
      )}

      {(cur ? scores : sorted).map((s) => {
        const p = players.find((x) => x.id === s.id);
        return (
          p && (
            <div key={s.id} className="row" style={{ justifyContent: 'space-between' }}>
              <PlayerChip player={p} />
              <span className="pixel">{s.v}</span>
            </div>
          )
        );
      })}
      {err && <div className="notice">{err}</div>}
      {!cur && (
        <Button big block color="green" onClick={reset}>
          Neue Runde
        </Button>
      )}
    </div>
  );
}
