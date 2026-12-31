import { useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { AbendPanel } from '../components/AbendBar';
import { Button } from '../components/ui';
import { CATEGORIES, GAMES, type Category } from '../games/registry';
import { ONLINE_META } from '../online/meta';
import { drawN } from '../lib/random';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';

const TICKER = [
  'Trinkt verantwortungsvoll – oder zumindest lustig',
  'Wasser ist auch ein Getränk',
  'Keine Gaudi ohne Jause',
  'Prost, Servus & Habedere',
  'Der Taxischein ist der beste Freund des Menschen',
  'Nein heißt nein – auch bei Pflicht',
];

export default function Home() {
  const nav = useNavigate();
  const { players, settings, log, resetStats } = useStore();
  const lastBooking = log[log.length - 1]?.t;
  const [cat, setCat] = useState<Category | 'online' | 'alle'>(() => (sessionStorage.getItem('gaudi-cat') as Category) || 'alle');

  const choose = (c: typeof cat) => {
    sfx.click();
    setCat(c);
    sessionStorage.setItem('gaudi-cat', c);
  };

  // Pro Kategorie ein Abschnitt, neue Spiele zuerst; „Alle“ zeigt alle Abschnitte mit Überschrift.
  const sections = CATEGORIES.filter((c) => c.id !== 'alle' && (cat === 'alle' || c.id === cat)).map((c) => ({
    ...c,
    tiles:
      c.id === 'online'
        ? ONLINE_META.map((g) => ({ ...g, key: 'o-' + g.id, to: '/online', badge: <span className="t-online">ONLINE</span> }))
        : GAMES.filter((g) => g.category === c.id)
            .sort((x, y) => Number(!!y.isNew) - Number(!!x.isNew))
            .map((g) => ({ ...g, key: g.id, to: '/spiel/' + g.id, badge: g.isNew ? <span className="t-online t-new">NEU</span> : null })),
  }));

  return (
    <div className="app">
      <div className="screen">
        <div className="logo">
          <div className="l1">GAUDI</div>
          <div className="l2">GAMES</div>
          <div className="coin">▶ INSERT BEER TO START ◀</div>
        </div>

        <div className="marquee">
          <span>{TICKER.join('   ★   ')}</span>
        </div>

        <div className="grid2">
          <Button color="yellow" onClick={() => nav('/spieler')}>
            👥 Spieler ({players.length})
          </Button>
          <Button color="green" onClick={() => nav('/online')}>
            📡 Multi-Handy
          </Button>
        </div>
        {players.length === 0 && <div className="notice">Tipp: Trag zuerst eure Namen ein – dann setzt die App sie in Aufgaben ein!</div>}

        {lastBooking && Date.now() - lastBooking > 12 * 3600_000 && (
          <div className="notice row between">
            <span>Es stehen noch Punkte vom letzten Mal.</span>
            <Button small color="yellow" onClick={resetStats}>
              Neuer Abend
            </Button>
          </div>
        )}

        <AbendPanel />

        <Button
          block
          color="purple"
          onClick={() => {
            // Nur Spiele, für die genug Leute eingetragen sind und die sofort losgehen.
            const ok = GAMES.filter((g) => g.category !== 'tools' && !['silvester', 'chaos-alarm', 'turnier', 'regel-generator'].includes(g.id) && players.length >= g.minPlayers);
            sfx.powerup();
            nav('/spiel/' + drawN('ueberrasch', ok.map((g) => g.id), 1)[0]);
          }}
        >
          🎰 Überrasch mich!
        </Button>

        <div className="grid3">
          <Button small color="purple" onClick={() => nav('/statistik')}>
            🏆 Stats
          </Button>
          <Button small color="cyan" onClick={() => nav('/eigene')}>
            ✏️ Eigene
          </Button>
          <Button small color="ghost" onClick={() => nav('/einstellungen')}>
            ⚙️ Setup
          </Button>
        </div>

        <div className="cat-tabs">
          {CATEGORIES.map((c) => (
            <button key={c.id} className={'cat-tab' + (cat === c.id ? ' active' : '')} onClick={() => choose(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        {sections.map((sec) => (
          <section key={sec.id}>
            {cat === 'alle' && (
              <h2 className="home-sec" style={{ color: sec.color }}>
                {sec.label} <span className="muted small">{sec.tiles.length}</span>
              </h2>
            )}
            <div className="tiles">
              {sec.tiles.map((g) => (
                <button
                  key={g.key}
                  className="tile"
                  style={{ '--tc': g.color } as CSSProperties}
                  onClick={() => {
                    sfx.select();
                    nav(g.to);
                  }}
                >
                  {g.badge}
                  <span className="t-emoji">{g.emoji}</span>
                  <span className="t-name">{g.name}</span>
                  <span className="t-tag">{g.tagline}</span>
                </button>
              ))}
            </div>
          </section>
        ))}

        <p className="muted small center">
          Modus: {settings.drinkMode ? '🍺 Trinkspiel' : '⭐ Alkoholfrei (Strafpunkte)'} · Bitte trinkt verantwortungsvoll. Ab 18.
        </p>
      </div>
    </div>
  );
}
