import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Button, Confetti, Panel, Seg, Toggle } from '../components/ui';
import { useSipsFor } from '../games/gameKit';
import { namen, Notiert, useBuchen, useWetten, WettErgebnis, WettKnopf, type Buchung } from '../games/rundeKit';
import { WhoDrinks } from '../components/RoundSheet';
import { useTurn } from '../lib/hooks';
import { held, useBusy } from '../lib/pause';
import { useStore, type Player } from '../lib/store';
import { buzz, sfx } from '../lib/sound';
import './tools.css';

interface Contestant {
  key: string;
  /** null = anonym, ohne Spielerliste. */
  p: Player | null;
  name: string;
  avatar: string;
}

interface Result extends Contestant {
  time: number;
}

type Phase = 'ready' | 'running' | 'stopped' | 'end';

const TARGET = 10;
const PERFEKT = 0.05;
/** Früher stoppt niemand absichtlich: das war ein Doppeltipp. */
const MIN_STOP = 2;
const fmt = (n: number) => n.toFixed(2).replace('.', ',');
const fmtDiff = (d: number) => (d >= 0 ? '+' : '−') + fmt(Math.abs(d));

function verdict(d: number): { t: string; c: string } {
  const a = Math.abs(d);
  if (a <= 0.05) return { t: 'PERFEKT! Uhrwerk-Gehirn!', c: 'var(--green)' };
  if (a <= 0.2) return { t: 'Leiwand! Fast perfekt.', c: 'var(--green)' };
  if (a <= 0.5) return { t: 'Gar ned schlecht!', c: 'var(--cyan)' };
  if (a <= 1) return { t: 'Naja … passt scho.', c: 'var(--yellow)' };
  if (a <= 2) return { t: 'Oida, was war das?', c: 'var(--orange)' };
  return { t: 'Na servas – innere Uhr kaputt!', c: 'var(--red)' };
}

export default function ZehnSekunden() {
  const { players, settings, addStat } = useStore();
  const sipsFor = useSipsFor();
  const buchen = useBuchen();
  const wetten = useWetten();
  const turn = useTurn();
  const [first, setFirst] = useState(turn.index);
  const [anonCount, setAnonCount] = useState(4);
  const [hardcore, setHardcore] = useState(false);
  const [phase, setPhase] = useState<Phase>('ready');
  const [results, setResults] = useState<Result[]>([]);
  const [display, setDisplay] = useState(0);
  const [last, setLast] = useState<Result | null>(null);
  const [confetti, setConfetti] = useState(0);
  const [booked, setBooked] = useState<Buchung>([]);
  const startRef = useRef(0);
  const raf = useRef(0);
  useBusy(phase === 'running');

  const contestants: Contestant[] = useMemo(
    () =>
      players.length
        ? [...players.slice(first), ...players.slice(0, first)].map((p) => ({ key: p.id, p, name: p.name, avatar: p.avatar }))
        : Array.from({ length: anonCount }, (_, i) => ({ key: 'n' + i, p: null, name: `Spieler ${i + 1}`, avatar: ['👾', '🤖', '👽', '🐸', '🦊', '🐷', '🐼', '🦄'][i % 8] })),
    [players, anonCount, first],
  );
  const offen = contestants.filter((c) => !results.some((r) => r.key === c.key));
  const cur = phase === 'stopped' && last ? last : (offen[0] ?? contestants[0]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const frame = useRef(0);
  const loop = () => {
    const now = performance.now();
    // Regeln oder Spielerliste offen: die Uhr steht.
    if (held()) startRef.current += now - frame.current;
    frame.current = now;
    const t = (performance.now() - startRef.current) / 1000;
    setDisplay(t);
    raf.current = requestAnimationFrame(loop);
  };

  const press = () => {
    if (phase === 'ready') {
      startRef.current = frame.current = performance.now();
      setDisplay(0);
      setPhase('running');
      sfx.select();
      buzz(30);
      raf.current = requestAnimationFrame(loop);
    } else if (phase === 'running') {
      const t = (performance.now() - startRef.current) / 1000;
      if (t < MIN_STOP) return;
      cancelAnimationFrame(raf.current);
      setDisplay(t);
      const r: Result = { ...cur, time: t };
      setLast(r);
      setResults((rs) => [...rs, r]);
      setPhase('stopped');
      if (players.length) turn.next();
      const d = Math.abs(t - TARGET);
      wetten.settle(d <= 0.5);
      if (d <= PERFEKT) {
        sfx.fanfare();
        buzz([80, 50, 80, 50, 200]);
        setConfetti((c) => c + 1);
      } else if (d <= 0.5) {
        sfx.success();
        buzz([40, 40, 40]);
      } else if (d > 2) {
        sfx.fail();
        buzz(300);
      } else {
        sfx.coin();
        buzz(60);
      }
    }
  };

  const next = () => {
    sfx.click();
    wetten.clear();
    if (!offen.length) {
      if (strafe && worst.p) setBooked(buchen([{ p: worst.p, n: strafe }]));
      if (winner?.p && winner !== worst) addStat(winner.p.id, 'wins', 1);
      setPhase('end');
      sfx.drumroll(1);
      window.setTimeout(() => {
        sfx.fanfare();
        setConfetti((c) => c + 1);
      }, 1000);
    } else {
      setPhase('ready');
      setDisplay(0);
    }
  };

  const reset = () => {
    setFirst(turn.index);
    setResults([]);
    setLast(null);
    setPhase('ready');
    setDisplay(0);
    setBooked([]);
  };

  const ranked = useMemo(() => results.slice().sort((a, b) => Math.abs(a.time - TARGET) - Math.abs(b.time - TARGET)), [results]);
  const worst = ranked[ranked.length - 1];
  const winner = ranked[0];
  const daneben = worst ? Math.abs(worst.time - TARGET) : 0;
  // Wer perfekt trifft, zahlt nie, auch nicht als Letzte oder Letzter.
  const strafe = ranked.length > 1 && daneben > PERFEKT ? Math.min(5, Math.ceil(daneben)) : 0;
  const perfects = results.filter((r) => Math.abs(r.time - TARGET) <= PERFEKT);

  const hidden = phase === 'running' && (hardcore || display > 3);

  if (phase === 'end') {
    return (
      <div className="screen">
        <Confetti fire={confetti} />
        <h2 className="center">🏁 Endstand der Runde</h2>
        <div className="list">
          {ranked.map((r, i) => (
            <div key={i} className="score-row gt-pop-in" style={{ animationDelay: i * 0.08 + 's', boxShadow: i === ranked.length - 1 ? '0 0 0 3px var(--red)' : undefined }}>
              <span className="rank">{i === 0 ? '👑' : `#${i + 1}`}</span>
              <span style={{ fontSize: 24 }}>{r.avatar}</span>
              <span className="grow">{r.name}</span>
              <span className="muted small">{fmt(r.time)} s</span>
              <span className="val" style={{ color: verdict(r.time - TARGET).c }}>
                {fmtDiff(r.time - TARGET)}
              </span>
            </div>
          ))}
        </div>
        {winner && (
          <Panel glow="yellow" className="center">
            <div className="muted small">Beste innere Uhr</div>
            <div className="pixel" style={{ fontSize: 14, color: 'var(--yellow)', margin: '6px 0' }}>
              {winner.avatar} {winner.name}
            </div>
            {perfects.length > 0 && (
              <p>
                🎯 Perfekt! {namen(perfects)} {perfects.length > 1 ? 'dürfen je' : 'darf'} {sipsFor(5)} verteilen.
              </p>
            )}
          </Panel>
        )}
        {perfects.length > 0 && <WhoDrinks label="Wer bekommt sie?" />}
        {strafe > 0 && (
          <Panel glow="pink" className="center">
            <div className="muted small">Am weitesten daneben ({fmtDiff(worst.time - TARGET)} s)</div>
            <div style={{ fontSize: 30, margin: '6px 0' }}>
              {worst.name} kassiert {sipsFor(strafe, worst.p)}!
            </div>
            <Notiert list={booked} />
          </Panel>
        )}
        <Button color="yellow" big block onClick={reset}>
          🔁 Neue Runde
        </Button>
      </div>
    );
  }

  const v = last ? verdict(last.time - TARGET) : null;

  return (
    <div className="screen">
      <Confetti fire={confetti} />
      {phase === 'ready' && results.length === 0 && (
        <Panel>
          {players.length === 0 && (
            <>
              <div className="muted small">Keine Spielerliste – wie viele spielen anonym mit?</div>
              <Seg<number> value={anonCount} onChange={setAnonCount} options={[2, 3, 4, 5, 6, 8].map((n) => ({ value: n, label: String(n) }))} />
            </>
          )}
          <Toggle label="Hardcore-Modus" hint="Zeit ist von Anfang an versteckt" value={hardcore} onChange={setHardcore} />
        </Panel>
      )}

      <div className="row between">
        <span className="pixel" style={{ fontSize: 10, color: 'var(--muted)' }}>
          {contestants.length - offen.length + (phase === 'stopped' ? 0 : 1)}/{contestants.length}
        </span>
        <span className="pixel" style={{ fontSize: 10, color: 'var(--cyan)' }}>
          ZIEL: 10,00 s
        </span>
      </div>

      <div className="center">
        <div className="avatar-big">{cur.avatar}</div>
        <div className="pixel" style={{ fontSize: 14, color: 'var(--yellow)', marginTop: 6 }}>
          {cur.name}
        </div>
        <div className="muted small">{phase === 'ready' ? 'du bist dran – zähl im Kopf mit!' : phase === 'running' ? 'zähl … 21, 22, 23 …' : ''}</div>
      </div>

      <div className={'gt-clock' + (hidden ? ' hidden' : '')}>{phase === 'ready' ? '0,00' : hidden ? '???' : fmt(display)}</div>

      {phase !== 'stopped' ? (
        <button
          className="gt-bigbtn"
          style={{ '--bc': phase === 'running' ? 'var(--red)' : 'var(--green)' } as CSSProperties}
          onPointerDown={(e) => {
            e.preventDefault();
            press();
          }}
        >
          {phase === 'running' ? 'STOPP' : 'START'}
        </button>
      ) : (
        last &&
        v && (
          <Panel glow={Math.abs(last.time - TARGET) <= PERFEKT ? 'yellow' : 'cyan'} className="center gt-pop-in">
            <div className="pixel" style={{ fontSize: 24, color: v.c }}>
              {fmtDiff(last.time - TARGET)} s
            </div>
            <p style={{ fontSize: 28, margin: '8px 0' }}>{v.t}</p>
            {Math.abs(last.time - TARGET) <= PERFEKT && (
              <p>
                🎯 {last.name} darf {sipsFor(5)} verteilen!
              </p>
            )}
            <WettErgebnis w={wetten} />
            <Button color="yellow" big block onClick={next}>
              {offen.length ? `Weiter: ${offen[0].name} ▶` : '🏁 Auswertung'}
            </Button>
          </Panel>
        )
      )}

      {phase === 'ready' && <WettKnopf w={wetten} frage={`Trifft ${cur.name} auf ±0,5 s genau?`} spielt={cur.p} />}

      {ranked.length > 0 && (
        <>
          <h3>Bestenliste</h3>
          <div className="list">
            {ranked.map((r, i) => (
              <div key={i} className="score-row">
                <span className="rank">#{i + 1}</span>
                <span>{r.avatar}</span>
                <span className="grow">{r.name}</span>
                <span className="val" style={{ color: verdict(r.time - TARGET).c }}>
                  {fmtDiff(r.time - TARGET)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="muted small center">Am Ende kassiert, wer am weitesten daneben liegt: pro angefangene Sekunde Abweichung {settings.drinkMode ? 'ein Schluck' : 'ein Strafpunkt'} (max. 5).</p>
    </div>
  );
}
