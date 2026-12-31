import { useEffect, useRef, useState } from 'react';
import { Button, Confetti, PlayerChip, Seg } from '../components/ui';
import { BRUELL_WOERTER } from '../data/silvester';
import { WhoDrinks } from '../components/RoundSheet';
import { useDeck, useStored, useTurn } from '../lib/hooks';
import { closeMic, openMic } from '../lib/mic';
import { useBusy } from '../lib/pause';
import { between } from '../lib/random';
import { audioContext, buzz, sfx } from '../lib/sound';
import { useStore, type Player } from '../lib/store';
import { useSipsFor } from './gameKit';
import { MicFehler, namen, Notiert, useBuchen, Weiterspielen, type Buchung } from './rundeKit';
import './mixSpiele.css';

const MS = 3000;
const KEY = 'gaudi-bruell-';

/** Effektivwert (0–1) → Anzeige 0–100, logarithmisch wie das Gehör. */
const toScore = (rms: number) => Math.round(Math.min(100, Math.max(0, ((20 * Math.log10(rms + 1e-6) + 55) / 53) * 100)));

export default function Bruellduell() {
  const draw = useDeck('bruell', BRUELL_WOERTER);
  const { players } = useStore();
  const sipsFor = useSipsFor();
  const buchen = useBuchen();
  const turn = useTurn();
  const [mode, setMode] = useStored<'laut' | 'ziel'>(KEY + 'mode', 'laut');
  const [word, setWord] = useStored(KEY + 'word', '');
  const [target, setTarget] = useStored(KEY + 'target', 60);
  const [stored, setScores] = useStored<{ id: string; v: number }[]>(KEY + 'scores', []);
  const [ask, setAsk] = useState(() => stored.length > 0 && players.some((p) => !stored.some((s) => s.id === p.id)));
  const [booked, setBooked] = useState<Buchung>([]);
  const [live, setLive] = useState<number | null>(null);
  const [err, setErr] = useState(false);
  const [party, setParty] = useState(0);
  const stopRef = useRef<(() => void) | null>(null);
  const alive = useRef(true);

  useBusy(live !== null);

  useEffect(() => {
    if (!word || !ask) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stopRef.current?.();
    };
  }, []);

  const scores = stored.flatMap((s) => {
    const p = players.find((x) => x.id === s.id);
    return p ? [{ ...s, p }] : [];
  });
  const done = (p: Player | null) => scores.some((s) => s.id === p?.id);
  const cur = turn.current && !done(turn.current) ? turn.current : players.find((p) => !done(p));
  const rank = (s: { v: number }) => (mode === 'laut' ? -s.v : Math.abs(s.v - target));

  const measure = async () => {
    if (!cur) return;
    setErr(false);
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
        const all = [...scores, { id: cur.id, v: peak, p: cur }];
        setScores(all.map(({ id, v }) => ({ id, v })));
        setLive(null);
        turn.next();
        buzz(60);
        if (all.length < players.length) return sfx.coin();
        const ranks = all.map(rank);
        const worst = Math.max(...ranks);
        const tie = worst === Math.min(...ranks);
        setBooked(buchen(all.filter((s) => rank(s) === worst).map((s) => ({ p: s.p, n: tie ? 1 : 2 }))));
        sfx.fanfare();
        setParty((n) => n + 1);
      }, 40);
      stopRef.current = stop;
    } catch {
      setErr(true);
      setLive(null);
    }
  };

  const reset = () => {
    setScores([]);
    setWord(draw() ?? '');
    setTarget(between(35, 85));
  };

  const sorted = [...scores].sort((x, y) => rank(x) - rank(y));
  const best = sorted.filter((s) => rank(s) === rank(sorted[0]));
  const worst = sorted.filter((s) => rank(s) === rank(sorted[sorted.length - 1]));

  if (ask)
    return (
      <Weiterspielen
        stand={`Brüll-Duell: ${scores.length} von ${players.length} haben schon gebrüllt.`}
        onWeiter={() => setAsk(false)}
        onNeu={() => {
          reset();
          setAsk(false);
        }}
      />
    );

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
          {err && <MicFehler />}
          <p className="center muted small">3 Sekunden, der lauteste Moment zählt. Handy immer gleich weit weg halten, nie direkt ans Ohr von jemandem.</p>
        </>
      ) : (
        <>
          <h2 className="center">{mode === 'laut' ? 'Die Rangliste' : `Ziel war ${target}`}</h2>
          <div className="notice">
            {best.length === scores.length
              ? `Gleichstand! Alle nehmen ${sipsFor(1)}.`
              : `${namen(best.map((s) => s.p))}: 2 verteilen. ${worst.map((s) => `${s.p.name} nimmt ${sipsFor(2, s.p)}`).join(', ')}.`}
          </div>
          <Notiert key={party} list={booked} />
          {best.length < scores.length && <WhoDrinks key={'w' + party} label="Wer bekommt sie?" />}
        </>
      )}

      {(cur ? scores : sorted).map((s) => (
        <div key={s.id} className="row between">
          <PlayerChip player={s.p} />
          <span className="pixel">{s.v}</span>
        </div>
      ))}
      {!cur && (
        <Button big block color="green" onClick={reset}>
          Neue Runde
        </Button>
      )}
    </div>
  );
}
