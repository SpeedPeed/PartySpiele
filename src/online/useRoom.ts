import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import type { Level } from '../data/types';
import { uid } from '../lib/random';
import { heard, lastHeard, resumeAt, roomNow } from './clock';
import { membersOf, newer, newRoom, present, stageOf, step, syncEntries, type Entry, type Msg, type RoomState } from './core';
import { getSupabase } from './supabase';
import { ONLINE_GAMES } from './games';
import type { Member, OnlineCtx, Stream } from './types';

export interface Identity {
  id: string;
  name: string;
  avatar: string;
  color: string;
  noAlcohol?: boolean;
}

/** `lost` = war schon verbunden und verbindet sich gerade neu. */
export type RoomStatus = 'connecting' | 'connected' | 'lost' | 'error';

const ID_KEY = 'gaudi-identity';
const ROOM_KEY = 'gaudi-raum';
const ROOM_TTL = 6 * 3600_000;
const BEAT_SECS = 5;
const HOST_LOST_MS = 12_000;
const RETRY_MS = 2000;
const GIVE_UP_MS = 45_000;

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* kein Speicher: gilt nur für diese Sitzung */
  }
}

export const loadIdentity = () => read<Identity>(ID_KEY);
export const saveIdentity = (i: Identity) => write(ID_KEY, i);

/** Letzter Raum auf diesem Handy, damit niemand nach Neustart oder Verlassen vor der Tür steht. */
interface Saved {
  code: string;
  /** Handy-Uhrzeit und Raum-Uhrzeit beim Speichern. */
  at: number;
  now: number;
  /** 0 = bewusst verlassen. */
  joinedAt: number;
  room: RoomState;
  /** Wer zuletzt da war, damit nach einem Neustart niemand als gegangen gilt. */
  known: Member[];
}

function savedRoom(code?: string): Saved | null {
  const s = read<Saved>(ROOM_KEY);
  return s && s.room && Date.now() - s.at < ROOM_TTL && (!code || s.code === code) ? s : null;
}
export const lastRoomCode = () => savedRoom()?.code ?? null;

/** Neuer Raum mit mir als Host. Gibt den Code zurück. */
export function createRoom(me: Identity, drinkMode: boolean, levels: Level[]): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const code = Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  write(ROOM_KEY, { code, at: Date.now(), now: Date.now(), joinedAt: 0, room: newRoom(me.id, drinkMode, levels), known: [] } satisfies Saved);
  return code;
}

type Conn = { status: RoomStatus; error: string };

export function useRoom({ code, me, url, anonKey }: { code: string; me: Identity; url: string; anonKey: string }) {
  const [{ status, error }, setConn] = useState<Conn>({ status: 'connecting', error: '' });
  const [members, setMembers] = useState<Member[]>([]);
  const [room, setRoom] = useState<RoomState>(() => {
    const s = savedRoom(code);
    if (s) resumeAt(s.now);
    return s?.room ?? newRoom('', true, []);
  });
  const [joinedAt] = useState(() => savedRoom(code)?.joinedAt || Date.now());
  /** Der Host meldet sich nicht mehr: jemand darf übernehmen. */
  const [hostLost, setHostLost] = useState(false);
  /** Verbunden, aber seit ein paar Sekunden kennt niemand diesen Raum. */
  const [unknown, setUnknown] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const roomRef = useRef(room);
  const online = useRef(false);
  const [entries] = useState(() => {
    const now = Date.now();
    const map = new Map<string, Entry>((savedRoom(code)?.known ?? []).map((m) => [m.id, { m, offAt: now, bye: false }]));
    return map.set(me.id, { m: { ...me, host: false, joinedAt }, offAt: null, bye: false });
  });
  const chanRef = useRef<RealtimeChannel | null>(null);
  const listeners = useRef(new Map<string, Set<(p: unknown) => void>>());
  const pending = useRef(new Map<string, { msg: Msg; at: number; last: number }>());
  const hostSeen = useRef(0);
  const since = useRef(0);
  const meRef = useRef(me);
  meRef.current = me;

  const amHost = useCallback(() => roomRef.current.host === meRef.current.id, []);

  const broadcast = useCallback((event: string, payload: unknown) => {
    void chanRef.current?.send({ type: 'broadcast', event, payload });
  }, []);
  const tellState = useCallback(() => broadcast('state', { r: roomRef.current, now: roomNow() }), [broadcast]);

  const save = useCallback(
    (joined = joinedAt) => {
      if (roomRef.current.seq >= 0) write(ROOM_KEY, { code, at: Date.now(), now: amHost() ? roomNow() : lastHeard(), joinedAt: joined, room: roomRef.current, known: present(entries, Date.now()).map((e) => e.m) } satisfies Saved);
    },
    [code, amHost, joinedAt, entries],
  );

  const players = useCallback(() => {
    const list = membersOf(entries, roomRef.current.host, Date.now());
    // Eigene Änderungen (z. B. alkoholfrei) gelten sofort, auch bevor der Server sie bestätigt.
    return list.map((m) => (m.id === meRef.current.id ? { ...m, ...meRef.current, name: m.name, offline: false } : m));
  }, [entries]);
  const refresh = useCallback(() => {
    const next = players();
    setMembers((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  }, [players]);

  const put = useCallback(
    (r: RoomState) => {
      const newHost = r.host !== roomRef.current.host;
      if (stageOf(r) !== stageOf(roomRef.current)) setFailed(false);
      roomRef.current = r;
      setRoom(r);
      save();
      if (newHost) {
        hostSeen.current = Date.now();
        setHostLost(false);
        refresh();
      }
    },
    [save, refresh],
  );

  /** Host: neuen Stand übernehmen und allen schicken. */
  const commit = useCallback(
    (r: RoomState) => {
      put({ ...r, seq: r.seq + 1 });
      tellState();
    },
    [put, tellState],
  );

  const ctx = useCallback((): OnlineCtx => ({ players: players(), now: roomNow(), levels: roomRef.current.levels, drinkMode: roomRef.current.drinkMode }), [players]);

  const dispatch = useCallback(
    (msg: Msg) => {
      const r = roomRef.current;
      try {
        const next = step(r, msg, ctx(), ONLINE_GAMES.find((g) => g.id === r.gameId));
        if (next !== r) commit(next);
      } catch (e) {
        console.error('reduce failed', e);
      }
    },
    [commit, ctx],
  );

  useEffect(() => {
    let channel: RealtimeChannel;
    let client: ReturnType<typeof getSupabase>;
    let dead = false;
    let timer = 0;
    try {
      client = getSupabase(url, anonKey);
      channel = client.channel(`gaudi-room-${code}`, { config: { broadcast: { self: false, ack: false }, presence: { key: me.id } } });
    } catch (e) {
      setConn({ status: 'error', error: String(e) });
      return;
    }
    chanRef.current = channel;

    channel.on('presence', { event: 'sync' }, () => {
      const here = Object.values(channel.presenceState<Member>()).flatMap((metas) => metas.slice(-1));
      syncEntries(entries, here, Date.now());
      refresh();
    });

    channel.on('broadcast', { event: 'state' }, ({ payload }) => {
      const { r, now } = payload as { r: RoomState; now: number };
      const cur = roomRef.current;
      if (newer(r, cur)) put(r);
      else if (r.host !== cur.host) {
        // Ein früherer Host ist zurück und weiß noch nichts von der Übergabe.
        if (amHost()) tellState();
        return;
      }
      if (!amHost()) {
        hostSeen.current = Date.now();
        heard(now);
      }
    });

    channel.on('broadcast', { event: 'beat' }, ({ payload }) => {
      const b = payload as { term: number; host: string; seq: number; now: number };
      const cur = roomRef.current;
      if (newer(b, cur)) broadcast('hello', {});
      if (b.host !== cur.host) {
        if (amHost()) tellState();
      } else if (!amHost()) {
        hostSeen.current = Date.now();
        heard(b.now);
      }
    });

    channel.on('broadcast', { event: 'hello' }, () => {
      if (amHost()) tellState();
    });

    channel.on('broadcast', { event: 'action' }, ({ payload }) => {
      const msg = payload as Msg;
      if (!amHost()) return;
      dispatch(msg);
      broadcast('ack', { id: msg.id });
    });

    channel.on('broadcast', { event: 'ack' }, ({ payload }) => {
      pending.current.delete((payload as { id: string }).id);
      setSending(pending.current.size > 0);
    });

    channel.on('broadcast', { event: 'bye' }, ({ payload }) => {
      const e = entries.get((payload as { id: string }).id);
      if (!e) return;
      e.bye = true;
      if (e.m.id === roomRef.current.host) setHostLost(true);
      refresh();
    });

    channel.on('broadcast', { event: 'stream' }, ({ payload }) => {
      const { ev, data } = payload as { ev: string; data: unknown };
      listeners.current.get(ev)?.forEach((cb) => cb(data));
    });

    channel.subscribe(async (s) => {
      if (dead) return;
      if (s === 'SUBSCRIBED') {
        online.current = true;
        since.current = hostSeen.current = Date.now();
        setConn({ status: 'connected', error: '' });
        await channel.track({ ...meRef.current, joinedAt });
        if (amHost()) tellState();
        else broadcast('hello', {});
      } else {
        online.current = false;
        const lost = since.current > 0;
        setConn({ status: lost ? 'lost' : 'error', error: s === 'TIMED_OUT' ? 'Zeitüberschreitung beim Verbinden.' : 'Verbindung zum Server fehlgeschlagen.' });
        // Nach einem Fehler verbindet sich der Kanal selbst neu, nach dem Schließen durch den Server nicht.
        if (s === 'CLOSED') timer = window.setTimeout(() => setAttempt((n) => n + 1), RETRY_MS);
      }
    });

    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      if (amHost()) tellState();
      else broadcast('hello', {});
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      dead = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      online.current = false;
      chanRef.current = null;
      void channel.untrack();
      void client.removeChannel(channel);
    };
  }, [code, me.id, url, anonKey, attempt, joinedAt, entries, amHost, broadcast, dispatch, put, refresh, tellState]);

  // Name, Avatar oder „alkoholfrei“ geändert
  useEffect(() => {
    if (online.current) void chanRef.current?.track({ ...me, joinedAt });
    refresh();
  }, [me, joinedAt, refresh]);

  // Ein Takt pro Sekunde für alles, was von selbst passiert.
  useEffect(() => {
    let last = Date.now();
    let n = 0;
    const iv = setInterval(() => {
      const now = Date.now();
      const gap = now - last;
      last = now;
      refresh();
      if (amHost()) {
        // War das Handy gesperrt oder ohne Netz, stand auch die Raum-Uhr.
        if (gap > 4000 || !online.current) resumeAt(roomNow() - gap);
        if (online.current) {
          dispatch({ a: { type: 'tick', from: meRef.current.id } });
          const { term, host, seq } = roomRef.current;
          if (++n % BEAT_SECS === 0) {
            broadcast('beat', { term, host, seq, now: roomNow() });
            save();
          }
        }
        setHostLost(false);
      } else if (online.current) {
        if (gap > 4000) hostSeen.current = now;
        const e = entries.get(roomRef.current.host);
        setHostLost(roomRef.current.seq >= 0 && (!!e?.bye || now - hostSeen.current > HOST_LOST_MS));
        if (roomRef.current.seq < 0 && ++n % 2 === 0) broadcast('hello', {});
      }
      setUnknown(online.current && roomRef.current.seq < 0 && now - since.current > 4000);

      const stage = stageOf(roomRef.current);
      for (const [id, p] of pending.current) {
        if (p.msg.stage !== undefined && p.msg.stage !== stage) pending.current.delete(id);
        else if (now - p.at > GIVE_UP_MS) {
          pending.current.delete(id);
          setFailed(true);
        } else if (now - p.last >= RETRY_MS) {
          p.last = now;
          if (amHost()) {
            pending.current.delete(id);
            dispatch(p.msg);
          } else broadcast('action', p.msg);
        }
      }
      setSending(pending.current.size > 0);
    }, 1000);
    return () => clearInterval(iv);
  }, [entries, amHost, broadcast, dispatch, refresh, save]);

  const send = useCallback(
    (a: { type: string }) => {
      const msg: Msg = { id: uid(), stage: a.type === 'gib' ? undefined : stageOf(roomRef.current), a: { ...a, from: meRef.current.id } };
      if (amHost()) return dispatch(msg);
      // Umentschieden, bevor die erste Wahl ankam: nur die letzte zählt.
      if (a.type !== 'guess' && a.type !== 'gib') for (const [id, p] of pending.current) if (p.msg.a.type === a.type) pending.current.delete(id);
      pending.current.set(msg.id!, { msg, at: Date.now(), last: Date.now() });
      setSending(true);
      setFailed(false);
      broadcast('action', msg);
    },
    [amHost, broadcast, dispatch],
  );

  const patch = useCallback((p: Partial<RoomState>) => amHost() && commit({ ...roomRef.current, ...p }), [amHost, commit]);

  const startGame = useCallback(
    (gameId: string) => patch({ gameId, game: ONLINE_GAMES.find((g) => g.id === gameId)!.init(ctx()), nextAt: null }),
    [patch, ctx],
  );
  const endGame = useCallback(() => patch({ gameId: null, game: null, nextAt: null }), [patch]);

  const takeOver = useCallback(() => {
    resumeAt(lastHeard() || Date.now());
    commit({ ...roomRef.current, term: roomRef.current.term + 1, host: meRef.current.id });
  }, [commit]);

  const leave = useCallback(() => {
    broadcast('bye', { id: meRef.current.id });
    save(0);
  }, [broadcast, save]);

  const stream = useMemo<Stream>(
    () => ({
      send(ev, data) {
        broadcast('stream', { ev, data });
      },
      on(ev, cb) {
        let set = listeners.current.get(ev);
        if (!set) listeners.current.set(ev, (set = new Set()));
        set.add(cb);
        return () => set!.delete(cb);
      },
    }),
    [broadcast],
  );

  return { status, error, members, room, isHost: room.host === me.id, hostLost, unknown, sending, failed, send, startGame, endGame, patch, takeOver, leave, stream };
}
