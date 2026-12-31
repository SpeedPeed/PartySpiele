import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GAMES, gameById } from '../games/registry';
import { phaseAt, useAbend, vorschlag, WECHSEL_MIN, type Abend } from '../lib/abend';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';
import { Button, Panel } from './ui';

const minutes = (since: number) => (Date.now() - since) / 60_000;

/** Startet den Abend oder springt ins vorgeschlagene Spiel. */
function useRegie() {
  const [abend, setAbend] = useAbend();
  const { players } = useStore();
  const nav = useNavigate();
  const allowed = (id: string) => (GAMES.find((g) => g.id === id)?.minPlayers ?? 99) <= players.length;
  const go = () => {
    const now = Date.now();
    const cur: Abend = abend ?? { start: now, since: now, played: [], next: vorschlag(0, [], allowed) };
    const played = [...cur.played, cur.next].slice(-12);
    setAbend({ ...cur, since: now, played, next: vorschlag(minutes(cur.start) + WECHSEL_MIN, played, allowed) });
    sfx.powerup();
    nav('/spiel/' + cur.next, { replace: location.hash.startsWith('#/spiel/') });
  };
  const other = () => abend && setAbend({ ...abend, next: vorschlag(minutes(abend.start), abend.played, allowed, abend.next) });
  const next = abend && gameById(abend.next);
  return { abend, next, go, other, stop: () => setAbend(null) };
}

/** Schlanke Zeile im Spiel: nach einer Viertelstunde kommt der Vorschlag für das nächste. */
export function AbendBar({ gameId }: { gameId: string }) {
  const { abend, next, go, other } = useRegie();
  const [, tick] = useState(0);
  const [hidden, setHidden] = useState('');
  useEffect(() => {
    const iv = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(iv);
  }, []);
  if (!abend || !next || next.id === gameId || hidden === gameId || minutes(abend.since) < WECHSEL_MIN) return null;
  return (
    <div className="abend-bar">
      <button onClick={go} className="grow">
        Lust auf was Neues? <b>{next.emoji} {next.name} ▶</b>
      </button>
      <button onClick={other} aria-label="Anderer Vorschlag">
        🎲
      </button>
      <button onClick={() => setHidden(gameId)} aria-label="Ausblenden">
        ✕
      </button>
    </div>
  );
}

/** Startseite: Abend starten, Vorschlag sehen, beenden. */
export function AbendPanel() {
  const { abend, next, go, other } = useRegie();
  const nav = useNavigate();
  if (!abend || !next)
    return (
      <Button block big color="pink" onClick={go}>
        🎬 Abend starten
      </Button>
    );
  return (
    <Panel glow="pink">
      <div className="muted small">Euer Abend · {phaseAt(minutes(abend.start)).name} · {abend.played.length} gespielt</div>
      <div style={{ fontSize: 26 }}>
        Als Nächstes: {next.emoji} {next.name}
      </div>
      <Button block color="pink" onClick={go}>
        Los geht’s ▶
      </Button>
      <div className="grid2">
        <Button small color="ghost" onClick={other}>
          🎲 Anderes
        </Button>
        <Button small color="ghost" onClick={() => nav('/statistik')}>
          🏁 Abend beenden
        </Button>
      </div>
    </Panel>
  );
}
