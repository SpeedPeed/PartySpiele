import { useEffect, useRef, useState } from 'react';
import { ALARME } from '../data/silvester';
import { getAlarm, newYear, setAlarm, useAlarm } from '../lib/alarm';
import { useDeck, useFill, usePrompts } from '../lib/hooks';
import { pick } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import { Button, Confetti, Rich } from './ui';
import '../games/silvester.css';

/** Vollbild-Countdown bis `target`, danach Feuerwerk. */
export function BigCountdown({ target, onClose }: { target: number; onClose: () => void }) {
  const [now, setNow] = useState(Date.now());
  const [fire, setFire] = useState(0);
  const left = Math.ceil((target - now) / 1000);
  const last = useRef(left);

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
          <p>Umarmt euch. Dann geht es weiter.</p>
        </>
      )}
      <Button color="ghost" onClick={onClose}>
        {left > 0 ? 'Ausblenden' : 'Weiterspielen'}
      </Button>
    </div>
  );
}

/** Liegt über allen Seiten: Chaos-Alarm und der Countdown um Mitternacht. */
export function PartyHost() {
  const alarm = useAlarm();
  const { players } = useStore();
  const items = usePrompts(ALARME);
  const draw = useDeck('chaosAlarm', items);
  const fill = useFill();
  const [order, setOrder] = useState('');
  const [midnight, setMidnight] = useState(0);
  const seen = useRef(0);

  useEffect(() => {
    const iv = setInterval(() => {
      const ny = newYear().getTime();
      const left = ny - Date.now();
      if (left <= 60_000 && left > 0 && seen.current !== ny) {
        seen.current = ny;
        setMidnight(ny);
      }
      const a = getAlarm();
      // In den letzten 2 Minuten des Jahres kein Alarm.
      if (a && Date.now() >= a.at && !order && !midnight && (left > 120_000 || left < 0) && players.length) {
        const c = draw();
        if (!c) return;
        setOrder(fill(c.t, pick(players)).text);
        sfx.siren();
        buzz([300, 100, 300, 100, 300]);
      }
    }, 500);
    return () => clearInterval(iv);
  }, [order, midnight, draw, fill, players]);

  if (midnight) return <BigCountdown target={midnight} onClose={() => setMidnight(0)} />;
  if (!order) return null;
  const [head, ...rest] = order.split('!');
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
        onClick={() => {
          setOrder('');
          setAlarm(alarm);
        }}
      >
        Erledigt
      </Button>
      <Button
        color="ghost"
        onClick={() => {
          setOrder('');
          setAlarm(null);
        }}
      >
        Alarm ausschalten
      </Button>
    </div>
  );
}
