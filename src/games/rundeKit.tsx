import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import { WhoDrinks } from '../components/RoundSheet';
import { Button, Modal, PlayerChip } from '../components/ui';
import { shuffle } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { useStore, type Player } from '../lib/store';
import { useSipsFor } from './gameKit';
import './silvester.css';

/** Gegen Doppeltipps: liefert höchstens einmal pro `ms` true. */
export function useTapLock(ms = 600) {
  const last = useRef(0);
  return () => {
    const now = Date.now();
    if (now - last.current < ms) return false;
    last.current = now;
    return true;
  };
}

const liste = new Intl.ListFormat('de');
export const namen = (list: { name: string }[]) => liste.format(list.map((p) => p.name));

export type Buchung = { p: Player; n: number }[];

/** Bucht Schlucke und gibt die Liste zurück, damit <Notiert> sie anzeigen kann. */
export function useBuchen() {
  const { addStat } = useStore();
  return (list: Buchung) => {
    for (const { p, n } of list) addStat(p.id, 'sips', n);
    return list;
  };
}

/** Zeigt, was schon mitgezählt ist, damit niemand doppelt einträgt. Bei neuer Buchung neuen `key` geben. */
export function Notiert({ list }: { list: Buchung }) {
  const { addStat, players, settings } = useStore();
  const [undone, setUndone] = useState(false);
  if (!list.length) return null;
  const alle = list.length > 1 && list.length === players.length && list.every((x) => x.n === list[0].n);
  const nuechtern = settings.drinkMode ? list.filter((x) => x.p.noAlcohol) : [];
  return (
    <div className="ga-notiert">
      <span>{undone ? 'Nicht gezählt' : '✔ Notiert: ' + (alle ? `alle +${list[0].n}` : list.map((x) => `${x.p.name} +${x.n}`).join(', ')) + (nuechtern.length ? ` (Strafpunkte für ${namen(nuechtern.map((x) => x.p))})` : '')}</span>
      {!undone && (
        <button
          className="who-undo"
          onClick={() => {
            list.forEach(({ p, n }) => addStat(p.id, 'sips', -n));
            setUndone(true);
            sfx.click();
          }}
        >
          ↩ zurück
        </button>
      )}
    </div>
  );
}

/**
 * Auflösung für Spiele, in denen die Runde etwas errät. Erkannt lohnt sich für beide Seiten,
 * sonst drückt die Runde am besten immer „Keine Ahnung“.
 */
export function Erkannt({ ok, actors, booked }: { ok: boolean; actors: Player[]; booked: Buchung }) {
  const { players } = useStore();
  const sipsFor = useSipsFor();
  const [first, setFirst] = useState('');
  if (!ok)
    return (
      <>
        <div className="notice">Nicht erkannt. {booked.length < players.length ? namen(booked.map((b) => b.p)) + (booked.length > 1 ? ' nehmen' : ' nimmt') : 'Alle nehmen'} {sipsFor(1)}.</div>
        <Notiert list={booked} />
      </>
    );
  const rater = players.filter((p) => !actors.some((a) => a.id === p.id));
  const geber = [...actors, ...rater.filter((p) => p.id === first)];
  return (
    <>
      {rater.length > 1 && (
        <>
          <p className="center">Wer hat es zuerst erkannt?</p>
          <div className="row wrap center">
            {rater.map((p) => (
              <PlayerChip key={p.id} player={p} selected={first === p.id} onClick={() => setFirst(p.id)} />
            ))}
          </div>
        </>
      )}
      <div className="ok-notice">
        {rater.length > 1 && !first ? 'Erkannt! Tippt an, wer es wusste.' : `${namen(rater.length > 1 ? geber : [...actors, ...rater])}: je ${sipsFor(1)} verteilen.`}
      </div>
      {(first || rater.length < 2) && <WhoDrinks label="Wer bekommt sie?" />}
    </>
  );
}

/** Wetten der Zuschauenden. Wer falsch liegt, nimmt 1. */
export function useWetten() {
  const { players } = useStore();
  const buchen = useBuchen();
  const [tips, setTips] = useState<Record<string, boolean>>({});
  const [lost, setLost] = useState<Buchung | null>(null);
  return {
    tips,
    setTips,
    lost,
    settle(ok: boolean) {
      if (!Object.keys(tips).length) return;
      setLost(buchen(players.filter((p) => p.id in tips && tips[p.id] !== ok).map((p) => ({ p, n: 1 }))));
      setTips({});
    },
    clear() {
      setTips({});
      setLost(null);
    },
  };
}
type Wetten = ReturnType<typeof useWetten>;

/** Knopf, der die Wett-Liste öffnet: ein Tipp pro Person, die gerade nicht spielt. */
export function WettKnopf({ w, frage, spielt }: { w: Wetten; frage: string; spielt: Player | null }) {
  const { players } = useStore();
  const [open, setOpen] = useState(false);
  const rest = players.filter((p) => p.id !== spielt?.id);
  if (!spielt || !rest.length) return null;
  const n = rest.filter((p) => p.id in w.tips).length;
  return (
    <>
      <Button small block color="purple" onClick={() => setOpen(true)}>
        🎰 Wetten{n ? ` (${n}/${rest.length})` : ''}: {frage}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={frage}>
        <p className="muted small">Wer nicht spielt, wettet. Falsch getippt = 1.</p>
        <div className="list">
          {rest.map((p) => (
            <div className="list-item" key={p.id}>
              <span className="grow ellipsis">
                {p.avatar} {p.name}
              </span>
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  className={'iconbtn ga-wette' + (w.tips[p.id] === v ? ' on' : '')}
                  aria-label={`${p.name}: ${v ? 'schafft es' : 'schafft es nicht'}`}
                  aria-pressed={w.tips[p.id] === v}
                  onClick={() => {
                    sfx.click();
                    w.setTips((t) => ({ ...t, [p.id]: v }));
                  }}
                >
                  {v ? '👍' : '👎'}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div style={{ height: 12 }} />
        <Button block color="green" onClick={() => setOpen(false)}>
          Fertig
        </Button>
      </Modal>
    </>
  );
}

export function WettErgebnis({ w }: { w: Wetten }) {
  if (!w.lost) return null;
  return (
    <div>
      <p className="center small" style={{ margin: 0 }}>
        🎰 {w.lost.length ? `Falsch gewettet: ${w.lost.map((x) => x.p.name).join(', ')}` : 'Alle Wetten richtig!'}
      </p>
      <Notiert list={w.lost} />
    </div>
  );
}

/** Erscheint, wenn beim Öffnen noch eine Partie gespeichert ist. */
export function Weiterspielen({ stand, onWeiter, onNeu }: { stand: ReactNode; onWeiter: () => void; onNeu: () => void }) {
  return (
    <div className="screen centered center">
      <div className="avatar-big">💾</div>
      <h2>Da läuft noch eine Partie</h2>
      <p>{stand}</p>
      <Button big block color="green" onClick={onWeiter}>
        Weiterspielen
      </Button>
      <Button block color="ghost" onClick={onNeu}>
        Neu anfangen
      </Button>
    </div>
  );
}

/** Antippen schaltet die Person durch die Teams. */
export function TeamWahl({ assign, onChange, colors }: { assign: Record<string, number>; onChange: (a: Record<string, number>) => void; colors: string[] }) {
  const { players } = useStore();
  if (!players.length) return null;
  return (
    <>
      <h3>Spieler zuordnen (optional, antippen)</h3>
      <div className="row wrap">
        {players.map((p) => {
          const a = assign[p.id] < colors.length ? assign[p.id] : undefined;
          return (
            <PlayerChip
              key={p.id}
              player={{ ...p, color: a === undefined ? p.color : colors[a] }}
              selected={a !== undefined}
              onClick={() => {
                const { [p.id]: _, ...rest } = assign;
                const n = a === undefined ? 0 : a + 1;
                onChange(n < colors.length ? { ...rest, [p.id]: n } : rest);
              }}
              extra={<span className="pixel" style={{ fontSize: 8 }}>{a === undefined ? '–' : 'ABCD'[a]}</span>}
            />
          );
        })}
      </div>
      <Button small color="purple" onClick={() => onChange(Object.fromEntries(shuffle(players).map((p, i) => [p.id, i % colors.length])))}>
        🎲 Zufällig aufteilen
      </Button>
    </>
  );
}

/** Kein Mikrofon: erklären, wie es geht, und einen Ausweg anbieten. */
export function MicFehler() {
  const nav = useNavigate();
  return (
    <div className="notice">
      <p>Kein Zugriff auf das Mikrofon.</p>
      <p>Tippe oben neben der Adresse auf das Schloss-Symbol (am iPhone „aA“), dann Mikrofon → Erlauben. Danach noch einmal probieren.</p>
      <Button small color="cyan" onClick={() => nav('/')}>
        Anderes Spiel
      </Button>
    </div>
  );
}

export type Point = { x: number; y: number };
export const SIZE = 600;

export function strich(ctx: CanvasRenderingContext2D, a: Point, b: Point) {
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1c1710';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

/** Zeichenfläche. `blind`: Striche werden nur gesammelt, nicht gezeigt. */
export function Zeichenflaeche({ canvas, strokes, aktiv, blind }: { canvas: RefObject<HTMLCanvasElement | null>; strokes: RefObject<Point[][]>; aktiv: boolean; blind?: boolean }) {
  const at = (e: PointerEvent<HTMLCanvasElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: Math.round(((e.clientX - r.left) / r.width) * SIZE), y: Math.round(((e.clientY - r.top) / r.height) * SIZE) };
  };
  const add = (e: PointerEvent<HTMLCanvasElement>, s: Point[]) => {
    const pt = at(e);
    s.push(pt);
    const ctx = canvas.current?.getContext('2d');
    if (!blind && ctx) strich(ctx, s[s.length - 2] ?? pt, pt);
  };
  return (
    <canvas
      ref={canvas}
      className="sv-canvas"
      width={SIZE}
      height={SIZE}
      onPointerDown={(e) => {
        if (!aktiv) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const s: Point[] = [];
        strokes.current.push(s);
        add(e, s);
      }}
      onPointerMove={(e) => {
        const s = strokes.current.at(-1);
        if (aktiv && s && e.currentTarget.hasPointerCapture(e.pointerId)) add(e, s);
      }}
    />
  );
}

/** Erst nach 1,5 s tippbar: neue Overlays erscheinen oft genau unter einem tippenden Finger. */
export function useArmed(on: boolean) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setArmed(true), 1500);
    return () => {
      clearTimeout(t);
      setArmed(false);
    };
  }, [on]);
  return armed;
}

export const jubel = (ok: boolean) => {
  if (ok) sfx.fanfare();
  else {
    sfx.fail();
    buzz([80, 40, 80]);
  }
};
