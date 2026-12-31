import { useState, type CSSProperties } from 'react';
import { AVATARS, COLORS, useStore, type Player } from '../lib/store';
import { sfx } from '../lib/sound';
import { Button, Modal, Toggle } from './ui';

/** Spielerliste zum Bearbeiten – auf der Spieler-Seite und mitten im Spiel. */
export function PlayersPanel() {
  const { allPlayers, addPlayer, removePlayer, movePlayer, updatePlayer } = useStore();
  const [name, setName] = useState('');
  const [edit, setEdit] = useState<Player | null>(null);
  const [sure, setSure] = useState(false);

  const add = () => {
    if (!name.trim()) return;
    sfx.coin();
    addPlayer(name);
    setName('');
  };
  const open = (p: Player | null) => {
    setSure(false);
    setEdit(p);
  };

  return (
    <>
      <div className="row">
        <input
          className="input"
          placeholder="Name eingeben …"
          maxLength={16}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <Button color="green" onClick={add} disabled={!name.trim()}>
          +
        </Button>
      </div>

      {allPlayers.length === 0 && <p className="muted center">Noch niemand da. Wer spielt mit? 🍻</p>}

      <div className="list">
        {allPlayers.map((p, i) => (
          <div className="list-item" key={p.id} style={{ boxShadow: `0 0 0 3px var(--shadow), inset 6px 0 0 ${p.color}`, opacity: p.away ? 0.55 : 1 } as CSSProperties}>
            <button className="iconbtn" onClick={() => open(p)} style={{ fontSize: 28 }} aria-label={`${p.name} bearbeiten`}>
              {p.avatar}
            </button>
            <div className="grow" style={{ minWidth: 0 }} onClick={() => open(p)}>
              <div className="ellipsis" style={{ fontSize: 26 }}>
                {p.name}
              </div>
              {p.noAlcohol && <div className="small" style={{ color: 'var(--cyan)' }}>🚫🍺 alkoholfrei</div>}
              {p.away && <div className="muted small">macht Pause</div>}
            </div>
            <button className="iconbtn" onClick={() => updatePlayer(p.id, { away: !p.away })} aria-label={p.away ? `${p.name} spielt wieder mit` : `${p.name} macht Pause`}>
              {p.away ? '▶' : '⏸'}
            </button>
            <button className="iconbtn" disabled={i === 0} onClick={() => movePlayer(p.id, -1)} aria-label="Nach oben">
              ▲
            </button>
          </div>
        ))}
      </div>
      <p className="muted small">
        Die Reihenfolge ist die Sitzreihenfolge. ⏸ = Klo, Pause oder heimgegangen: Die Person setzt aus, bleibt aber in der Rangliste.
      </p>

      <Modal open={!!edit} onClose={() => open(null)} title="Spieler bearbeiten">
        {edit && (
          <div className="col">
            <input className="input" value={edit.name} maxLength={16} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            <Toggle
              label="🚫🍺 Spielt alkoholfrei"
              hint="Schlucke zählen für diese Person als Strafpunkte (z. B. Fahrer:in)."
              value={edit.noAlcohol}
              onChange={(v) => setEdit({ ...edit, noAlcohol: v })}
            />
            <Button
              color="green"
              block
              disabled={!edit.name.trim()}
              onClick={() => {
                updatePlayer(edit.id, { name: edit.name.trim(), noAlcohol: edit.noAlcohol, avatar: edit.avatar, color: edit.color });
                open(null);
              }}
            >
              Speichern
            </Button>
            <h3>Avatar</h3>
            <div className="row wrap">
              {AVATARS.map((a) => (
                <button key={a} className="iconbtn" style={{ outline: a === edit.avatar ? '3px solid var(--yellow)' : undefined }} onClick={() => setEdit({ ...edit, avatar: a })}>
                  {a}
                </button>
              ))}
            </div>
            <h3>Farbe</h3>
            <div className="row wrap">
              {COLORS.map((c) => (
                <button key={c} className="iconbtn" aria-label={c} style={{ background: c, outline: c === edit.color ? '3px solid #fff' : undefined }} onClick={() => setEdit({ ...edit, color: c })} />
              ))}
            </div>
            <Button
              color={sure ? 'red' : 'ghost'}
              small
              onClick={() => {
                if (!sure) return setSure(true);
                removePlayer(edit.id);
                open(null);
              }}
            >
              {sure ? 'Wirklich löschen? Auch die Punkte sind dann weg.' : 'Person löschen'}
            </Button>
          </div>
        )}
      </Modal>
    </>
  );
}
