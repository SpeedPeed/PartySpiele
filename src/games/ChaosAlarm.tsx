import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Seg } from '../components/ui';
import { setAlarm, useAlarm } from '../lib/alarm';
import { sfx } from '../lib/sound';

const RANGES = { oft: { min: 1, max: 4 }, normal: { min: 5, max: 12 }, selten: { min: 12, max: 25 } };

export default function ChaosAlarm() {
  const alarm = useAlarm();
  const nav = useNavigate();
  const [mode, setMode] = useState<keyof typeof RANGES>('normal');
  return (
    <div className="screen centered center">
      <div className="avatar-big">🚨</div>
      <h2>{alarm ? 'Alarm ist scharf' : 'Alarm ist aus'}</h2>
      {alarm ? (
        <>
          <p>
            Er geht irgendwann los, spätestens {alarm.max} Minuten nach dem Start. Spielt einfach etwas anderes.
          </p>
          <Button big block color="green" onClick={() => nav('/')}>
            Zu den Spielen
          </Button>
          <Button block color="ghost" onClick={() => setAlarm(null)}>
            Ausschalten
          </Button>
        </>
      ) : (
        <>
          <p>Wie oft soll das Chaos kommen?</p>
          <Seg
            options={[
              { value: 'oft', label: '1–4 min' },
              { value: 'normal', label: '5–12 min' },
              { value: 'selten', label: '12–25 min' },
            ]}
            value={mode}
            onChange={setMode}
          />
          <Button
            big
            block
            color="red"
            onClick={() => {
              setAlarm(RANGES[mode]);
              sfx.powerup();
            }}
          >
            Scharf stellen
          </Button>
        </>
      )}
      <p className="muted small">Die App muss offen und der Bildschirm an sein. Läuft gerade eine Uhr oder eine Geheimphase, wartet der Alarm. In den letzten 2 Minuten des Jahres ist Ruhe.</p>
    </div>
  );
}
