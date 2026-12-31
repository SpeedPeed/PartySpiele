import { Suspense, useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AbendBar } from '../components/AbendBar';
import { LevelPicker } from '../components/LevelPicker';
import { RoundSheet } from '../components/RoundSheet';
import { Button, Modal, NeedPlayers, TopBar } from '../components/ui';
import { gameById } from '../games/registry';
import { hasMissions } from '../games/missionen';
import { regelText } from '../lib/format';
import { useWakeLock } from '../lib/hooks';
import { useStore } from '../lib/store';

export default function GamePage() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const game = gameById(id);
  const { settings } = useStore();
  const [rules, setRules] = useState(false);
  useWakeLock(true);
  useEffect(() => void window.scrollTo(0, 0), [id]);
  if (!game) return <Navigate to="/" replace />;
  const Comp = game.component;
  return (
    <div className="app">
      <TopBar
        title={`${game.emoji} ${game.name}`}
        right={
          <>
            {id !== 'geheimauftrag' && hasMissions() && (
              <button className="iconbtn" onClick={() => nav('/spiel/geheimauftrag')} aria-label="Geheimaufträge">
                🕵️
              </button>
            )}
            <RoundSheet />
            <button className="iconbtn" onClick={() => setRules(true)} aria-label="Regeln & Einstellungen">
              ?
            </button>
          </>
        }
      />
      <AbendBar gameId={id} />
      <NeedPlayers min={game.minPlayers}>
        <Suspense fallback={<div className="screen centered center pulse">LOADING…</div>}>
          <Comp key={id} />
        </Suspense>
      </NeedPlayers>
      <Modal open={rules} onClose={() => setRules(false)} title="So geht’s">
        {game.rules.map((r, i) => (
          <p key={i}>▸ {regelText(r, settings.drinkMode)}</p>
        ))}
        {game.levels && (
          <>
            <h2>Stufen</h2>
            <LevelPicker />
          </>
        )}
        <div style={{ height: 12 }} />
        <Button block color="green" onClick={() => setRules(false)}>
          Alles klar!
        </Button>
      </Modal>
    </div>
  );
}
