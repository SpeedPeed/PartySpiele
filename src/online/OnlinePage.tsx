import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { Button, Modal, Panel, Seg, Toggle, TopBar } from '../components/ui';
import type { Level } from '../data/types';
import { exText, LEVELS } from '../lib/format';
import { AVATARS, COLORS, useStore } from '../lib/store';
import { uid } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { useWakeLock } from '../lib/hooks';
import { ONLINE_GAMES } from './games';
import { MemberChip, RoomUi } from './kit';
import { phaseOf, stageOf, strafe, type AbendRow, type RoomState } from './core';
import { supabaseConfig } from './supabase';
import type { Fill, Member, OnlineViewProps, Stream } from './types';
import { createRoom, lastRoomCode, loadIdentity, saveIdentity, useRoom, type Identity } from './useRoom';
import './online.css';

export default function OnlinePage() {
  const { settings, setSettings } = useStore();
  const cfg = supabaseConfig(settings.supabaseUrl, settings.supabaseKey);
  const [params, setParams] = useSearchParams();
  const [identity, setIdentity] = useState<Identity | null>(loadIdentity);
  const code = (params.get('code') ?? '').toUpperCase();
  const change = (i: Identity) => (saveIdentity(i), setIdentity(i));

  if (!cfg.ok) return <SetupBackend onSave={(url, key) => setSettings({ supabaseUrl: url, supabaseKey: key })} />;
  if (!identity) return <IdentityForm onDone={change} />;
  if (!code)
    return (
      <JoinOrCreate
        identity={identity}
        onEditIdentity={() => setIdentity(null)}
        onCreate={() => setParams({ code: createRoom(identity, settings.drinkMode, settings.levels) })}
        onJoin={(c) => setParams({ code: c })}
      />
    );
  return <Room key={code} code={code} me={identity} onChangeMe={change} url={cfg.url} anonKey={cfg.key} onLeave={() => setParams({}, { replace: true })} />;
}

function SetupBackend({ onSave }: { onSave: (url: string, key: string) => void }) {
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  return (
    <div className="app online">
      <TopBar title="Multi-Handy" />
      <div className="screen">
        <Panel glow="cyan">
          <h2>📡 Server einrichten</h2>
          <p>
            Für Spiele mit mehreren Handys braucht die App einen kostenlosen <b>Supabase</b>-Server. Einmalig einrichten (5 Minuten):
          </p>
          <ol className="small" style={{ paddingLeft: 20 }}>
            <li>
              Auf <a href="https://supabase.com" target="_blank" rel="noreferrer">supabase.com</a> gratis registrieren und ein neues Projekt anlegen.
            </li>
            <li>Im Projekt: <i>Project Settings → API</i> (bzw. „Data API“ / „API Keys“).</li>
            <li>„Project URL“ und den „anon public“-Key (oder „publishable key“) kopieren und hier einfügen.</li>
          </ol>
          <p className="muted small">Tabellen braucht ihr keine – die App nutzt nur Supabase Realtime. Alle Handys müssen dieselben Daten haben (oder der Entwickler hinterlegt sie beim Build).</p>
        </Panel>
        <input className="input" placeholder="https://xxxx.supabase.co" value={url} onChange={(e) => setUrl(e.target.value)} />
        <input className="input" placeholder="anon / publishable key" value={key} onChange={(e) => setKey(e.target.value)} />
        <Button color="green" block big disabled={!url.trim().startsWith('http') || key.trim().length < 20} onClick={() => onSave(url.trim(), key.trim())}>
          Speichern
        </Button>
      </div>
    </div>
  );
}

function IdentityForm({ onDone }: { onDone: (i: Identity) => void }) {
  const old = loadIdentity();
  const [name, setName] = useState(old?.name ?? '');
  const [avatar, setAvatar] = useState(old?.avatar ?? AVATARS[Math.floor(Math.random() * AVATARS.length)]);
  const [color, setColor] = useState(old?.color ?? COLORS[Math.floor(Math.random() * COLORS.length)]);
  const [noAlcohol, setNoAlcohol] = useState(old?.noAlcohol ?? false);
  return (
    <div className="app online">
      <TopBar title="Wer bist du?" />
      <div className="screen">
        <div className="center avatar-big">{avatar}</div>
        <input className="input" placeholder="Dein Name" maxLength={16} value={name} onChange={(e) => setName(e.target.value)} />
        <SoberToggle value={noAlcohol} onChange={setNoAlcohol} />
        <h3>Avatar</h3>
        <div className="row wrap">
          {AVATARS.map((a) => (
            <button key={a} className="iconbtn" style={{ outline: a === avatar ? '3px solid var(--yellow)' : undefined }} onClick={() => (sfx.click(), setAvatar(a))}>
              {a}
            </button>
          ))}
        </div>
        <h3>Farbe</h3>
        <div className="row wrap">
          {COLORS.map((c) => (
            <button key={c} className="iconbtn" style={{ background: c, outline: c === color ? '3px solid #fff' : undefined }} onClick={() => (sfx.click(), setColor(c))} aria-label={c} />
          ))}
        </div>
        <Button color="green" block big disabled={!name.trim()} onClick={() => onDone({ id: old?.id ?? uid(), name: name.trim(), avatar, color, noAlcohol })}>
          Los geht’s
        </Button>
      </div>
    </div>
  );
}

function SoberToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return <Toggle label="🚗 Ich trinke heut nix" hint="Du bekommst Strafpunkte statt Schlucke." value={value} onChange={onChange} />;
}

function JoinOrCreate({ identity, onCreate, onJoin, onEditIdentity }: { identity: Identity; onCreate: () => void; onJoin: (c: string) => void; onEditIdentity: () => void }) {
  const [code, setCode] = useState('');
  const last = lastRoomCode();
  const nav = useNavigate();
  return (
    <div className="app online">
      <TopBar title="Multi-Handy" onBack={() => nav('/')} />
      <div className="screen">
        <Panel>
          <div className="row">
            <span style={{ fontSize: 40 }}>{identity.avatar}</span>
            <div className="grow">
              <div className="muted small">Du spielst als</div>
              <div style={{ fontSize: 28, color: identity.color }}>{identity.name}</div>
            </div>
            <Button small color="ghost" onClick={onEditIdentity}>
              Ändern
            </Button>
          </div>
        </Panel>
        {last && (
          <Button color="green" block big onClick={() => onJoin(last)}>
            ↩️ Zurück in Raum {last}
          </Button>
        )}
        <Panel glow="yellow">
          <h2>🕹️ Raum erstellen</h2>
          <p className="small">Du bist Host: Du wählst die Spiele, die anderen treten mit dem Code bei.</p>
          <Button color="yellow" block big onClick={onCreate}>
            Neuen Raum öffnen
          </Button>
        </Panel>
        <Panel glow="cyan">
          <h2>🔑 Raum beitreten</h2>
          <input
            className="input pixel"
            style={{ fontSize: 26, textAlign: 'center', letterSpacing: 8 }}
            placeholder="CODE"
            maxLength={4}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
          />
          <Button color="cyan" block big disabled={code.length !== 4} onClick={() => onJoin(code)}>
            Beitreten
          </Button>
        </Panel>
        <h2>Spiele für mehrere Handys</h2>
        <div className="col" style={{ gap: 8 }}>
          {ONLINE_GAMES.map((g) => (
            <div className="list-item" key={g.id}>
              <span style={{ fontSize: 30 }}>{g.emoji}</span>
              <div className="grow">
                <div style={{ color: g.color }}>{g.name}</div>
                <div className="muted small">{g.tagline} · ab {g.minPlayers}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Zurück-Geste abfangen: ein eigener Verlaufseintrag, der beim Zurückgehen verbraucht wird. */
function useBackGuard(onBack: () => void) {
  const cb = useRef(onBack);
  cb.current = onBack;
  const leaving = useRef(false);
  useEffect(() => {
    const arm = () => !window.history.state?.guard && window.history.pushState({ ...window.history.state, guard: true }, '');
    const pop = () => {
      if (leaving.current) return;
      arm();
      cb.current();
    };
    arm();
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  /** Eintrag wieder entfernen und dann `done`. */
  return useCallback((done: () => void) => {
    leaving.current = true;
    window.addEventListener('popstate', done, { once: true });
    window.history.back();
  }, []);
}

const LATE_MS = 10_000;

function Room({ code, me, onChangeMe, url, anonKey, onLeave }: { code: string; me: Identity; onChangeMe: (i: Identity) => void; url: string; anonKey: string; onLeave: () => void }) {
  const room = useRoom({ code, me, url, anonKey });
  const { isHost, members, stream } = room;
  const { drinkMode, nextAt, geben } = room.room;
  const [modal, setModal] = useState<'rules' | 'leave' | 'end' | null>(null);
  const [late, setLate] = useState(false);
  const { flying, react } = useReactions(stream, me.name);
  useWakeLock(true);

  const unguard = useBackGuard(() => setModal((m) => (m ? null : 'leave')));
  const leave = () => {
    room.leave();
    unguard(onLeave);
  };

  const game = room.room.game as OnlineViewProps<any, any>['state'];
  const def = game != null ? ONLINE_GAMES.find((g) => g.id === room.room.gameId) : undefined;
  const meMember: Member = members.find((m) => m.id === me.id) ?? { ...me, host: isHost, joinedAt: 0 };
  const phase = phaseOf(room.room);
  const stage = stageOf(room.room);
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? game?.info?.[id]?.name ?? '?';

  useEffect(() => {
    if (phase) {
      sfx.select();
      buzz(30);
    }
    // Neuer Abschnitt: von oben zeigen, auch wenn vorher gescrollt wurde.
    window.scrollTo(0, 0);
  }, [phase]);

  useEffect(() => {
    setModal((m) => (m === 'end' ? null : m));
    setLate(false);
    const t = setTimeout(() => setLate(true), LATE_MS);
    return () => clearTimeout(t);
  }, [stage]);

  // Wer die anderen aufhält, bekommt nach einer Weile einen Stupser.
  const pending = def?.pending?.(game, members) ?? [];
  const nudge = late && pending.includes(me.id) && pending.length <= Math.max(1, members.length / 2);
  useEffect(() => {
    if (nudge) buzz([200, 100, 200, 100, 200]);
  }, [nudge]);

  const fill = useCallback<Fill>(
    (text, who = members) => text.replace(/\{s:(\d+)\}/g, (_, n) => strafe(Number(n), drinkMode, [who].flat())).replace(/\{ex\}/g, exText(drinkMode)),
    [drinkMode, members],
  );

  if (room.status === 'error' || room.unknown) {
    const alone = members.length <= 1;
    return (
      <div className="app online">
        <TopBar title={`Raum ${code}`} onBack={leave} />
        <div className="screen centered center">
          <div className="avatar-big">{room.unknown ? '🤷' : '💥'}</div>
          {room.unknown ? (
            <>
              <h2>{alone ? `Raum ${code} gibt’s nicht` : 'Der Host ist gerade weg'}</h2>
              <p>{alone ? 'Vielleicht ein Tippfehler? Oder der Host ist noch nicht da.' : 'Sobald der Host oder eine Vertretung wieder da ist, geht’s hier von selbst los.'}</p>
            </>
          ) : (
            <>
              <h2>Keine Verbindung</h2>
              <p>{room.error}</p>
              <p className="muted small">Hast du Internet? Wir versuchen es weiter.</p>
            </>
          )}
          <Button color="yellow" onClick={leave}>
            Anderen Code eingeben
          </Button>
        </div>
      </div>
    );
  }

  const away = members.filter((m) => m.offline).map((m) => m.name);
  const status: { text: string; kind?: 'warn' | 'turn'; late?: boolean } =
    room.status === 'connecting'
      ? { text: 'Verbinde …' }
      : room.status === 'lost'
        ? { text: '📶 Verbindung weg – verbinde neu …', kind: 'warn' }
        : room.failed
          ? { text: '⚠️ Nicht angekommen – nochmal tippen', kind: 'warn' }
          : room.sending
            ? { text: '⏳ Wird gesendet …', late: true }
            : nudge
              ? { text: '⏰ Alle warten auf DICH!', kind: 'turn' }
              : def && members.length < def.minPlayers
                ? { text: `Nur ${members.length} von mindestens ${def.minPlayers} da`, kind: 'warn' }
                : away.length
                  ? { text: `📵 Handy weg: ${away.join(', ')}`, kind: 'warn' }
                  : { text: `Raum ${code} · ${members.length} dabei` };

  const open = !!def && def.open.includes(phase ?? '');
  const mayGive = (geben[me.id] ?? 0) > 0 && (!def || open);
  const gone = isHost && def?.active ? def.active(game).filter((id) => !members.some((m) => m.id === id)) : [];

  return (
    <div className="app online">
      <TopBar
        title={def ? `${def.emoji} ${def.name}` : `Raum ${code}`}
        onBack={() => setModal('leave')}
        right={
          def ? (
            <button className="iconbtn" onClick={() => setModal('rules')} aria-label="Regeln">
              ?
            </button>
          ) : undefined
        }
      />
      <div className={'on-status ' + (status.kind ?? '')} role="status">
        <span key={status.text} className={status.late ? 'late' : ''}>
          {status.text}
        </span>
      </div>
      <RoomUi.Provider
        value={{
          nextAt,
          nextSecs: def?.auto?.secs ?? 1,
          pause: () => room.patch({ nextAt: null }),
          open,
          react,
          sending: room.sending,
          skip: isHost && late && !pending.includes(me.id) ? () => room.send({ type: 'force' }) : null,
        }}
      >
        <div className="screen">
          {room.hostLost && (
            <Panel glow="yellow">
              <p className="center">Der Host ist weg, das Spiel steht. Wer macht weiter?</p>
              <Button color="yellow" block onClick={room.takeOver}>
                👑 Ich übernehme
              </Button>
            </Panel>
          )}
          {room.room.seq < 0 && room.status === 'connected' && <p className="center pulse">Warte auf den Host …</p>}
          {mayGive && <GiveBar left={geben[me.id]} members={members.filter((m) => m.id !== me.id)} fill={fill} onGive={(to) => (room.send({ type: 'gib', to } as { type: string }), stream.send('geschenk', { to, from: meMember.name }))} />}

          {def ? (
            <def.View state={game} me={meMember} isHost={isHost} players={members} send={room.send} fill={fill} endGame={room.endGame} stream={stream} drinkMode={drinkMode} />
          ) : (
            room.room.seq >= 0 && <Lobby code={code} isHost={isHost} me={me} onChangeMe={onChangeMe} members={members} room={room.room} patch={room.patch} onStart={room.startGame} />
          )}

          {gone.map((id) => (
            <Button key={id} color="ghost" small onClick={() => room.send({ type: 'kick', id } as { type: string })}>
              🚪 {nameOf(id)} ist weg – rausnehmen
            </Button>
          ))}
          {def && isHost && (
            <Button color="ghost" small onClick={() => setModal('end')}>
              ⏹ Spiel beenden
            </Button>
          )}
        </div>
      </RoomUi.Provider>

      {flying.map((f) => (
        <div key={f.id} className="on-fly" style={{ left: f.x + '%' }}>
          <b>{f.emoji}</b>
          {f.name}
        </div>
      ))}
      <Gift stream={stream} me={meMember} fill={fill} drinkMode={drinkMode} />

      <Modal open={modal === 'rules'} onClose={() => setModal(null)} title="Regeln">
        {def?.rules.map((r, i) => (
          <p key={i}>▸ {fill(r)}</p>
        ))}
      </Modal>
      <Modal open={modal === 'end'} onClose={() => setModal(null)} title="Spiel beenden?">
        <p>Alle landen in der Lobby, der Spielstand ist weg. Die Abend-Wertung bleibt.</p>
        <Button color="red" block onClick={room.endGame}>
          Beenden
        </Button>
      </Modal>
      <Modal open={modal === 'leave'} onClose={() => setModal(null)} title="Raum verlassen?">
        <p>{isHost ? 'Du bist Host. Ohne dich muss jemand anderes übernehmen.' : 'Du kannst mit dem Code jederzeit wieder beitreten.'}</p>
        <Button color="red" block onClick={leave}>
          Verlassen
        </Button>
      </Modal>
    </div>
  );
}

interface Flying {
  id: string;
  emoji: string;
  name: string;
  x: number;
}

function useReactions(stream: Stream, name: string) {
  const [flying, setFlying] = useState<Flying[]>([]);
  const show = useCallback((emoji: string, from: string) => {
    const id = uid();
    setFlying((f) => [...f.slice(-14), { id, emoji, name: from, x: 5 + Math.random() * 75 }]);
    setTimeout(() => setFlying((f) => f.filter((x) => x.id !== id)), 2400);
  }, []);
  useEffect(
    () =>
      stream.on('reaktion', (raw) => {
        const m = raw as { emoji: string; name: string };
        show(m.emoji, m.name);
      }),
    [stream, show],
  );
  const react = (emoji: string) => {
    show(emoji, name);
    stream.send('reaktion', { emoji, name });
  };
  return { flying, react };
}

function GiveBar({ left, members, fill, onGive }: { left: number; members: Member[]; fill: Fill; onGive: (id: string) => void }) {
  // Tipps zählen sofort, auch bevor der Host sie bestätigt.
  const [given, setGiven] = useState(0);
  const prev = useRef(left);
  useEffect(() => {
    const used = prev.current - left;
    prev.current = left;
    setGiven((n) => Math.max(0, n - Math.max(0, used)));
  }, [left]);
  if (left - given <= 0) return null;
  return (
    <Panel glow="yellow">
      <p>🎁 Verteile {fill(`{s:${left - given}}`, [])}:</p>
      <div className="on-give">
        {members.map((m) => (
          <MemberChip key={m.id} m={m} onClick={() => (setGiven((n) => n + 1), onGive(m.id))} />
        ))}
      </div>
    </Panel>
  );
}

/** Großer Hinweis am Handy der Person, die Schlucke bekommt. */
function Gift({ stream, me, fill, drinkMode }: { stream: Stream; me: Member; fill: Fill; drinkMode: boolean }) {
  const [gift, setGift] = useState<{ from: string; n: number } | null>(null);
  useEffect(
    () =>
      stream.on('geschenk', (raw) => {
        const m = raw as { to: string; from: string };
        if (m.to !== me.id) return;
        setGift((g) => ({ from: m.from, n: g?.from === m.from ? g.n + 1 : 1 }));
        sfx.buzzer();
        buzz([200, 80, 200, 80, 400]);
      }),
    [stream, me.id],
  );
  useEffect(() => {
    if (!gift) return;
    const t = setTimeout(() => setGift(null), 4000);
    return () => clearTimeout(t);
  }, [gift]);
  if (!gift) return null;
  return (
    <button className="on-gift" onClick={() => setGift(null)}>
      <span className="avatar-big">{!drinkMode || me.noAlcohol ? '🎁' : '🍺'}</span>
      <span className="pixel" style={{ fontSize: 18, color: 'var(--yellow)' }}>
        {fill(`{s:${gift.n}}`, me)} von {gift.from}!
      </span>
      <span className="muted small">Antippen zum Schließen</span>
    </button>
  );
}

function AbendWertung({ abend, drinkMode }: { abend: Record<string, AbendRow>; drinkMode: boolean }) {
  const rows = Object.values(abend).sort((a, b) => b.siege - a.siege || b.strafen - a.strafen);
  if (!rows.length) return null;
  const best = (key: 'siege' | 'strafen') => {
    const max = Math.max(...rows.map((r) => r[key]));
    return max > 0 ? rows.filter((r) => r[key] === max).map((r) => r.name).join(' & ') : '–';
  };
  return (
    <Panel glow="cyan">
      <h3>🏆 Der Abend bisher</h3>
      <p className="small">
        👑 Gaudi-König: <b>{best('siege')}</b>
        <br />
        {drinkMode ? '🧽 Größter Schluckspecht' : '🧽 Meiste Strafpunkte'}: <b>{best('strafen')}</b>
      </p>
      <div className="col" style={{ gap: 6 }}>
        {rows.map((r, i) => (
          <div className="score-row" key={i}>
            <span>{r.avatar}</span>
            <span className="grow">{r.name}</span>
            <span className="val">🏆 {r.siege}</span>
            <span className="val">🧽 {r.strafen}</span>
          </div>
        ))}
      </div>
      <p className="muted small">🏆 Sieg 3, zweiter Platz 1 · 🧽 {drinkMode ? 'angesagte Schlucke und Strafpunkte' : 'angesagte Strafpunkte'}</p>
    </Panel>
  );
}

function Lobby({
  code,
  isHost,
  me,
  onChangeMe,
  members,
  room,
  patch,
  onStart,
}: {
  code: string;
  isHost: boolean;
  me: Identity;
  onChangeMe: (i: Identity) => void;
  members: Member[];
  room: RoomState;
  patch: (p: Partial<RoomState>) => void;
  onStart: (id: string) => void;
}) {
  const [qr, setQr] = useState('');
  const link = `${location.origin}${location.pathname}#/online?code=${code}`;

  useEffect(() => {
    QRCode.toDataURL(link, { margin: 1, width: 220, color: { dark: '#0b0620', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [link]);

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Gaudi Games', text: `Komm in meinen Raum: ${code}`, url: link });
      else {
        await navigator.clipboard.writeText(link);
        sfx.coin();
      }
    } catch {
      /* cancelled */
    }
  };

  const used = members.filter((m) => m.id !== me.id).map((m) => m.avatar);
  const free = AVATARS.filter((a) => !used.includes(a));
  const toggleLevel = (l: Level) => {
    sfx.click();
    const levels = room.levels.includes(l) ? room.levels.filter((x) => x !== l) : [...room.levels, l].sort();
    if (levels.length) patch({ levels });
  };

  return (
    <div className="col">
      <Panel glow="yellow" className="center">
        <div className="muted small">Raum-Code</div>
        <div className="code-display">{code}</div>
        {qr && <img src={qr} alt="QR-Code zum Beitreten" style={{ width: 160, height: 160, imageRendering: 'pixelated', margin: '0 auto', display: 'block' }} />}
        <Button small color="cyan" onClick={share}>
          🔗 Link teilen
        </Button>
      </Panel>

      <h2>Im Raum ({members.length})</h2>
      <div className="row wrap">
        {members.map((m) => (
          <MemberChip key={m.id} m={m} extra={m.host ? <span>👑</span> : null} />
        ))}
      </div>
      {used.includes(me.avatar) && free.length > 0 && (
        <button className="notice" style={{ border: 'none', textAlign: 'left', cursor: 'pointer' }} onClick={() => onChangeMe({ ...me, avatar: free[Math.floor(Math.random() * free.length)] })}>
          {me.avatar} hat schon wer anderer. <u>Neuen Avatar holen</u>
        </button>
      )}
      <SoberToggle value={!!me.noAlcohol} onChange={(noAlcohol) => onChangeMe({ ...me, noAlcohol })} />
      <AbendWertung abend={room.abend} drinkMode={room.drinkMode} />

      {isHost ? (
        <>
          <h2>Einstellungen</h2>
          <Seg
            options={[
              { value: 'drink', label: '🍺 Trinken' },
              { value: 'points', label: '⭐ Strafpunkte' },
            ]}
            value={room.drinkMode ? 'drink' : 'points'}
            onChange={(v) => patch({ drinkMode: v === 'drink' })}
          />
          <div className="seg">
            {([1, 2, 3, 4] as Level[]).map((l) => (
              <button key={l} className={room.levels.includes(l) ? 'on' : ''} aria-pressed={room.levels.includes(l)} onClick={() => toggleLevel(l)}>
                {LEVELS[l].emoji} {LEVELS[l].name}
              </button>
            ))}
          </div>
          <h2>Spiel wählen</h2>
          <div className="tiles">
            {ONLINE_GAMES.map((g) => {
              const ok = members.length >= g.minPlayers;
              return (
                <button
                  key={g.id}
                  className="tile"
                  style={{ '--tc': g.color, opacity: ok ? 1 : 0.5 } as CSSProperties}
                  onClick={() => {
                    if (!ok) {
                      sfx.fail();
                      return;
                    }
                    sfx.powerup();
                    onStart(g.id);
                  }}
                >
                  <span className="t-emoji">{g.emoji}</span>
                  <span className="t-name">{g.name}</span>
                  <span className="t-tag">{ok ? g.tagline : `Ab ${g.minPlayers} Spielern`}</span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <Panel>
          <p className="center pulse">Der Host wählt gleich ein Spiel …</p>
        </Panel>
      )}
    </div>
  );
}
