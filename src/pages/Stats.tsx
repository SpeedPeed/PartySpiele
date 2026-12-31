import { useNavigate } from 'react-router-dom';
import { Button, Confetti, Panel, TopBar } from '../components/ui';
import { sips } from '../lib/format';
import { useAbend } from '../lib/abend';
import { MISSION_KEY } from '../games/missionen';
import { statsOf, useStore, type Player, type PlayerStats } from '../lib/store';
import { awards, TITLES } from '../lib/titel';
import { useEffect, useState } from 'react';
import { sfx } from '../lib/sound';

export default function Stats() {
  // Auch wer schon heimgegangen ist, bleibt in der Wertung.
  const { allPlayers: players, stats, settings, resetStats } = useStore();
  const [, setAbend] = useAbend();
  const nav = useNavigate();
  const [step, setStep] = useState(-1);
  const [fire, setFire] = useState(0);
  useEffect(() => {
    if (players.length) {
      sfx.fanfare();
      setFire(1);
    }
  }, [players.length]);

  const best = (k: keyof PlayerStats): Player | null => {
    let top: Player | null = null;
    let v = 0;
    for (const p of players) {
      const x = statsOf(stats, p.id)[k];
      if (x > v) {
        v = x;
        top = p;
      }
    }
    return top;
  };

  const ranking = players.slice().sort((a, b) => statsOf(stats, b.id).sips - statsOf(stats, a.id).sips);

  const list = awards(players, stats);
  const show = () => {
    setStep((x) => x + 1);
    setFire((x) => x + 1);
    sfx.fanfare();
  };
  const finish = () => {
    resetStats();
    setAbend(null);
    localStorage.removeItem(MISSION_KEY);
    nav('/', { replace: true });
  };

  if (step >= 0) {
    const a = list[step];
    return (
      <div className="app">
        <Confetti fire={fire} />
        <TopBar title="Siegerehrung" onBack={() => setStep(-1)} />
        <div className="screen centered center" key={step}>
          {a ? (
            <>
              <div className="avatar-big">{a.player.avatar}</div>
              <div className="big-num" style={{ fontSize: 26 }}>
                {a.player.name}
              </div>
              <h1>
                {a.emoji} {a.name}
              </h1>
              <p>{a.desc}</p>
              <Button big block color="yellow" onClick={show}>
                Applaus! Weiter ▶
              </Button>
            </>
          ) : (
            <>
              <div className="avatar-big">🌙</div>
              <h1>Das war euer Abend</h1>
              <p>Kommt gut heim. Wer getrunken hat, fährt nicht.</p>
              <Button block color="ghost" onClick={() => setStep(-1)}>
                Punkte behalten
              </Button>
              <Button big block color="green" onClick={finish}>
                Abend beenden, alles auf null
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Confetti fire={fire} />
      <TopBar title="Hall of Fame" />
      <div className="screen">
        <h2>🏅 Titel des Abends</h2>
        <div className="col">
          {TITLES.map((t) => {
            const p = best(t.key);
            return (
              <Panel key={t.key}>
                <div className="row">
                  <span style={{ fontSize: 36 }}>{t.emoji}</span>
                  <div className="grow">
                    <div className="pixel" style={{ fontSize: 10, color: 'var(--yellow)' }}>
                      {t.name}
                    </div>
                    <div className="muted small">{t.desc}</div>
                  </div>
                  <div style={{ fontSize: 24 }}>{p ? `${p.avatar} ${p.name}` : '–'}</div>
                </div>
              </Panel>
            );
          })}
        </div>

        <h2>📊 Rangliste</h2>
        {players.length === 0 && <p className="muted">Noch keine Spieler.</p>}
        {ranking.map((p, i) => {
          const s = statsOf(stats, p.id);
          return (
            <div className="score-row" key={p.id}>
              <span className="rank">{i + 1}.</span>
              <span style={{ fontSize: 26 }}>{p.avatar}</span>
              <div className="grow">
                <div>{p.name}</div>
                <div className="muted small">
                  ✔ {s.done} · ✘ {s.refused} · 🏆 {s.wins} · ⭐ {s.points}
                </div>
              </div>
              <span className="val">{sips(s.sips, settings.drinkMode && !p.noAlcohol)}</span>
            </div>
          );
        })}
        <p className="muted small center">Mitzählen könnt ihr in jedem Spiel über {settings.drinkMode ? '🍺' : '⭐'} oben rechts.</p>
        {players.length > 0 && (
          <Button big block color="pink" onClick={show}>
            🏁 Siegerehrung &amp; Abend beenden
          </Button>
        )}
      </div>
    </div>
  );
}
