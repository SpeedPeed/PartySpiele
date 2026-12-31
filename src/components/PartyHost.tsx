import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ALARME } from '../data/silvester';
import { getAlarm, newYear, programmAt, setAlarm, showCountdown, useAlarm } from '../lib/alarm';
import { useDeck, useFill, usePrompts, useStored } from '../lib/hooks';
import { busy, held, useHold } from '../lib/pause';
import { pick } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import { needsWater } from '../lib/wasser';
import { useArmed } from '../games/rundeKit';
import { Button, Confetti, Modal, Rich } from './ui';
import '../games/silvester.css';

/** Vollbild-Countdown bis `target`, danach Feuerwerk. */
export function BigCountdown({ target, onClose }: { target: number; onClose: () => void }) {
  const [now, setNow] = useState(Date.now());
  const [fire, setFire] = useState(0);
  const left = Math.ceil((target - now) / 1000);
  const last = useRef(left);
  useHold(true);

  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (left === last.current) return;
    last.current = left;
    if (left > 0) {
      if (left <= 10) {
        sfx.tock();
        buzz(60);
      }
    } else if (left === 0) {
      sfx.fanfare();
      buzz([200, 80, 200, 80, 400]);
      setFire(1);
    } else if (left > -30 && left % 3 === 0) {
      sfx.boom();
      setFire((n) => n + 1);
    }
  }, [left]);

  return (
    <div className="sv-full" role="dialog" aria-label="Countdown">
      <Confetti fire={fire} />
      {left > 0 ? (
        <>
          <div className="pixel">{left <= 10 ? 'ALLE MITZÄHLEN!' : 'GLÄSER FÜLLEN!'}</div>
          <div className="sv-num" key={left <= 10 ? left : 'x'}>
            {left}
          </div>
        </>
      ) : (
        <>
          <div className="sv-year">{newYear(new Date(target)).getFullYear()}</div>
          <h1>PROSIT NEUJAHR!</h1>
          <p>Umarmt euch. Dann rückt zusammen: Gruppenfoto!</p>
        </>
      )}
      {/* In den letzten 10 Sekunden soll niemand das Feuerwerk versehentlich wegtippen. */}
      {(left > 10 || left <= 0) && (
        <Button color="ghost" onClick={onClose}>
          {left > 0 ? 'Ausblenden' : 'Weiterspielen'}
        </Button>
      )}
    </div>
  );
}

type Overlay = { kind: 'alarm'; text: string } | { kind: 'wasser'; name: string } | { kind: 'vorsatz' | 'zeitung' };

/** Liegt über allen Seiten: Chaos-Alarm, Wasser-Bremse und das Programm rund um Mitternacht. */
export function PartyHost() {
  const alarm = useAlarm();
  const nav = useNavigate();
  const { players, log, settings } = useStore();
  const items = usePrompts(ALARME);
  const draw = useDeck('chaosAlarm', items);
  const fill = useFill();
  const [over, setOver] = useState<Overlay | null>(null);
  const [midnight, setMidnight] = useState(0);
  const [water, setWater] = useStored<Record<string, number>>('gaudi-wasser', {});
  const [shown, setShown] = useStored<string[]>('gaudi-programm', []);
  const gone = useRef<0 | 1 | 2>(0);
  const armed = useArmed(!!over);
  useHold(!!over);

  useEffect(() => {
    const iv = setInterval(() => {
      const ny = newYear().getTime();
      const left = (ny - Date.now()) / 1000;
      if (showCountdown(left, gone.current)) return setMidnight(ny);
      if (over || midnight || held() || busy() || !players.length) return;

      const step = programmAt(left);
      const id = step + '-' + new Date(ny).getFullYear();
      if (step && players.length > 1 && !shown.includes(id)) {
        setShown((s) => [...s.slice(-3), id]);
        setOver({ kind: step });
        return sfx.powerup();
      }
      const p = settings.drinkMode && needsWater(players, log, water);
      if (p) {
        setWater((w) => ({ ...w, [p.id]: Date.now() }));
        setOver({ kind: 'wasser', name: p.name });
        return sfx.powerup();
      }
      const a = getAlarm();
      // In den letzten 2 Minuten des Jahres kein Alarm.
      if (a && Date.now() >= a.at && (left > 120 || left < 0)) {
        const c = draw();
        if (!c) return;
        setOver({ kind: 'alarm', text: fill(c.t, pick(players)).text });
        sfx.siren();
        buzz([300, 100, 300, 100, 300]);
      }
    }, 500);
    return () => clearInterval(iv);
  }, [over, midnight, draw, fill, players, log, settings.drinkMode, water, setWater, shown, setShown]);

  if (midnight)
    return (
      <BigCountdown
        target={midnight}
        onClose={() => {
          gone.current = Date.now() < midnight ? 1 : 2;
          setMidnight(0);
        }}
      />
    );
  if (!over) return null;
  const close = () => armed && setOver(null);

  if (over.kind === 'wasser')
    return (
      <Modal open onClose={close} title={`💧 ${over.name}: Wasserrunde!`}>
        <p>Die nächste Strafe ist ein Glas Wasser.</p>
        <Button block color="cyan" disabled={!armed} onClick={close}>
          Mach ich
        </Button>
      </Modal>
    );
  if (over.kind !== 'alarm') {
    const vor = over.kind === 'vorsatz';
    return (
      <Modal open onClose={close} title={vor ? '🎆 Gleich ist Mitternacht' : '📰 Extrablatt!'}>
        <p>{vor ? 'Zeit für Vorsätze: Jede Person zieht einen. Danach Gruppenfoto und Gläser füllen.' : 'Das neue Jahr ist da und die erste Gaudi-Zeitung gehört gedruckt.'}</p>
        <div className="grid2">
          <Button color="ghost" disabled={!armed} onClick={close}>
            Später
          </Button>
          <Button
            color="yellow"
            disabled={!armed}
            onClick={() => {
              setOver(null);
              nav(vor ? '/spiel/silvester' : '/spiel/zeitung');
            }}
          >
            {vor ? 'Vorsätze' : 'Drucken'}
          </Button>
        </div>
      </Modal>
    );
  }

  const [head, ...rest] = over.text.split('!');
  return (
    <div className="sv-full sv-alarm" role="alertdialog" aria-label="Chaos-Alarm">
      <div className="pixel">🚨 CHAOS-ALARM 🚨</div>
      <h1>{head}!</h1>
      <p className="sv-order">
        <Rich text={rest.join('!').trim()} />
      </p>
      <Button
        big
        color="yellow"
        disabled={!armed}
        onClick={() => {
          setOver(null);
          setAlarm(alarm);
        }}
      >
        Erledigt
      </Button>
      <Button
        color="ghost"
        disabled={!armed}
        onClick={() => {
          setOver(null);
          setAlarm(null);
        }}
      >
        Alarm ausschalten
      </Button>
    </div>
  );
}
