import { useState, type CSSProperties } from 'react';
import { sips } from '../lib/format';
import { statsOf, useStore } from '../lib/store';
import { buzz, sfx } from '../lib/sound';
import { PlayersPanel } from './PlayersPanel';
import { Button, Modal, Seg } from './ui';

/** Knopf in der Kopfzeile: Schluck-Zähler und Spielerliste, ohne das Spiel zu verlassen. */
export function RoundSheet() {
  const { players, addStat, undoStat, log, stats, settings } = useStore();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'count' | 'players'>('count');
  const last = log[log.length - 1];
  return (
    <>
      <button
        className="iconbtn"
        aria-label="Zähler und Spieler"
        onClick={() => {
          sfx.click();
          setTab(players.length ? 'count' : 'players');
          setOpen(true);
        }}
      >
        {settings.drinkMode ? '🍺' : '⭐'}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Eure Runde">
        <Seg
          value={tab}
          onChange={setTab}
          options={[
            { value: 'count', label: settings.drinkMode ? '🍺 Schlucke' : '⭐ Strafpunkte' },
            { value: 'players', label: '👥 Spieler' },
          ]}
        />
        <div style={{ height: 12 }} />
        {tab === 'players' ? (
          <PlayersPanel />
        ) : (
          <>
            <div className="list">
              {players.map((p) => (
                <div className="list-item" key={p.id}>
                  <span style={{ fontSize: 26 }}>{p.avatar}</span>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="ellipsis">{p.name}</div>
                    <div className="muted small">{sips(statsOf(stats, p.id).sips, settings.drinkMode && !p.noAlcohol)}</div>
                  </div>
                  {[-1, 1, 2].map((n) => (
                    <button
                      key={n}
                      className={'iconbtn count-btn' + (n < 0 ? '' : ' add')}
                      disabled={n < 0 && !statsOf(stats, p.id).sips}
                      aria-label={`${p.name} ${n > 0 ? '+' : ''}${n}`}
                      onClick={() => {
                        sfx.coin();
                        buzz(20);
                        addStat(p.id, 'sips', n);
                      }}
                    >
                      {n > 0 ? '+' + n : '−1'}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <div style={{ height: 12 }} />
            <Button block small color="ghost" disabled={!last} onClick={undoStat}>
              ↩ Letzte Buchung rückgängig
            </Button>
          </>
        )}
      </Modal>
    </>
  );
}

/** Chip-Reihe unter einer Karte: ein Tipp = n Schlucke für diese Person. */
export function WhoDrinks({ n = 1, label }: { n?: number; label?: string }) {
  const { players, addStat, settings } = useStore();
  const [taps, setTaps] = useState<string[]>([]);
  if (!players.length) return null;
  const book = (ids: string[]) => {
    sfx.coin();
    buzz(20);
    ids.forEach((id) => addStat(id, 'sips', n));
    setTaps((t) => [...t, ...ids]);
  };
  return (
    <div className="who" role="group" aria-label={label ?? 'Wer trinkt?'}>
      <div className="who-head">
        <span>{label ?? (settings.drinkMode ? 'Wer trinkt?' : 'Wer kassiert?')} Antippen = +{n}</span>
        {taps.length > 0 && (
          <button
            className="who-undo"
            onClick={() => {
              addStat(taps[taps.length - 1], 'sips', -n);
              setTaps((t) => t.slice(0, -1));
              sfx.click();
            }}
          >
            ↩ zurück
          </button>
        )}
      </div>
      <div className="who-chips">
        {players.map((p) => {
          const k = taps.filter((id) => id === p.id).length;
          return (
            <button key={p.id} className={k ? 'on' : ''} style={{ '--pc': p.color } as CSSProperties} onClick={() => book([p.id])}>
              <span>{p.avatar}</span> <span className="ellipsis">{p.name}</span> {k > 0 && <b>+{k * n}</b>}
            </button>
          );
        })}
        <button onClick={() => book(players.map((p) => p.id))}>Alle</button>
      </div>
    </div>
  );
}
