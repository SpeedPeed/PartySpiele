import { useEffect, useRef, useState } from 'react';
import { Button, PassPhone, PromptCard } from '../components/ui';
import { RUECKWAERTS } from '../data/silvester';
import { sips } from '../lib/format';
import { useDeck } from '../lib/hooks';
import { closeMic, openMic, playClip, reversed, stopClip } from '../lib/mic';
import { audioContext, buzz, sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import './mixSpiele.css';

const MAX_MS = 6000;

/** Aufnahmeknopf: einmal tippen startet, noch einmal tippen stoppt. */
function Recorder({ onClip }: { onClip: (b: AudioBuffer) => void }) {
  const [state, setState] = useState<'idle' | 'rec' | 'busy'>('idle');
  const [err, setErr] = useState('');
  const rec = useRef<MediaRecorder | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (rec.current?.state === 'recording') rec.current.stop();
    };
  }, []);

  const start = async () => {
    setErr('');
    setState('busy');
    stopClip();
    try {
      const a = audioContext();
      const stream = await openMic();
      if (!alive.current || !a) return closeMic(stream);
      const r = new MediaRecorder(stream);
      const parts: Blob[] = [];
      const timeout = setTimeout(() => r.state === 'recording' && r.stop(), MAX_MS);
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = async () => {
        clearTimeout(timeout);
        closeMic(stream);
        if (!alive.current) return;
        setState('busy');
        try {
          const clip = await a.decodeAudioData(await new Blob(parts, { type: r.mimeType }).arrayBuffer());
          if (alive.current) onClip(clip);
        } catch {
          setErr('Die Aufnahme war zu kurz. Bitte noch einmal.');
          setState('idle');
        }
      };
      rec.current = r;
      r.start();
      setState('rec');
      buzz(40);
    } catch {
      setErr('Kein Zugriff auf das Mikrofon. Erlaube es in den Browser-Einstellungen für diese Seite.');
      setState('idle');
    }
  };

  return (
    <>
      <Button big block silent color={state === 'rec' ? 'red' : 'green'} disabled={state === 'busy'} onClick={state === 'rec' ? () => rec.current?.stop() : start}>
        {state === 'rec' ? '■ Stopp' : state === 'busy' ? '…' : '● Aufnehmen'}
      </Button>
      {err && <div className="notice">{err}</div>}
    </>
  );
}

type Phase = 'pass' | 'record' | 'imitate' | 'result' | 'done';

export default function Rueckwaerts() {
  const draw = useDeck('rueckwaerts', RUECKWAERTS);
  const { players, settings, addStat } = useStore();
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('pass');
  const [phrase, setPhrase] = useState(() => draw() ?? '');
  const [orig, setOrig] = useState<AudioBuffer | null>(null);
  const [copy, setCopy] = useState<AudioBuffer | null>(null);
  const [won, setWon] = useState(false);
  const one = players[idx % players.length];
  const two = players[(idx + 1) % players.length];

  useEffect(() => stopClip, []);

  if (phase === 'pass')
    return <PassPhone to={`${one.avatar} ${one.name}`} hint="Alle anderen halten sich jetzt die Ohren zu!" onReady={() => setPhase('record')} />;

  const finish = (ok: boolean) => {
    stopClip();
    setWon(ok);
    if (ok) sfx.fanfare();
    else {
      sfx.fail();
      addStat(one.id, 'sips', 2);
      addStat(two.id, 'sips', 2);
    }
    setPhase('done');
  };

  return (
    <div className="screen">
      {phase === 'record' && (
        <>
          <PromptCard kicker="Sprich deutlich ins Handy" text={phrase} color="#19e3ff" />
          <Recorder
            onClip={(b) => {
              setOrig(b);
              setPhase('imitate');
              sfx.coin();
            }}
          />
          <p className="center muted small">Danach geht das Handy an {two.name}.</p>
        </>
      )}

      {phase === 'imitate' && orig && (
        <>
          <h2 className="center">{two.name}, sprich das nach!</h2>
          <p className="center">Hör dir das Kauderwelsch so oft an, wie du willst. Dann nimm deine beste Kopie auf.</p>
          <Button big block silent color="cyan" onClick={() => playClip(reversed(orig))}>
            ▶ Rückwärts anhören
          </Button>
          <Recorder
            onClip={(b) => {
              setCopy(b);
              setPhase('result');
              sfx.coin();
            }}
          />
        </>
      )}

      {phase === 'result' && copy && (
        <>
          <h2 className="center">Was sagt {two.name} da?</h2>
          <p className="center">Die App hat die Kopie umgedreht. Die Runde rät den Satz.</p>
          <Button big block silent color="yellow" onClick={() => playClip(reversed(copy))}>
            ▶ Abspielen
          </Button>
          <div className="grid2">
            <Button color="green" onClick={() => finish(true)}>
              Erkannt
            </Button>
            <Button color="red" onClick={() => finish(false)}>
              Keine Chance
            </Button>
          </div>
        </>
      )}

      {phase === 'done' && orig && copy && (
        <>
          <PromptCard kicker="Der Satz war" text={phrase} color="#19e3ff" />
          <div className="notice">
            {won ? `${one.name} und ${two.name} verteilen je ${sips(2, settings.drinkMode)}.` : `${one.name} und ${two.name} nehmen je ${sips(2, settings.drinkMode)}.`}
          </div>
          <div className="grid2">
            <Button silent color="cyan" onClick={() => playClip(orig)}>
              ▶ Original
            </Button>
            <Button silent color="yellow" onClick={() => playClip(reversed(copy))}>
              ▶ Kopie
            </Button>
          </div>
          <Button
            big
            block
            color="green"
            onClick={() => {
              stopClip();
              setIdx((i) => i + 1);
              setPhrase(draw() ?? '');
              setPhase('pass');
            }}
          >
            Nächste Runde
          </Button>
        </>
      )}
    </div>
  );
}
