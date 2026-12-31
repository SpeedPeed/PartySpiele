import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { Level, Prompt } from '../data/types';
import { useStore, type CustomKey, type Player } from './store';
import { fill, type Filled } from './format';
import { getDeck } from './random';
import { held, useBusy } from './pause';
import { sfx } from './sound';

/** Built-in prompts plus the user's own, filtered by the selected levels. */
export function usePrompts<T extends { l: Level }>(builtin: readonly T[], customKey?: CustomKey, extra?: (p: Prompt) => T): T[] {
  const { settings, custom } = useStore();
  return useMemo(() => {
    const own = customKey ? (custom[customKey] ?? []).map((p) => (extra ? extra(p) : (p as unknown as T))) : [];
    const all = [...builtin, ...own];
    const levels = settings.levels.length ? settings.levels : [1, 2, 3];
    const res = all.filter((x) => levels.includes(x.l));
    return res.length ? res : all;
  }, [builtin, custom, customKey, settings.levels, extra]);
}

/** Draw from a no-repeat deck. */
export function useDeck<T>(key: string, items: readonly T[]) {
  const deck = useMemo(() => getDeck(key, items), [key, items]);
  return useCallback(() => deck.draw(), [deck]);
}

export function useFill() {
  const { players, settings } = useStore();
  return useCallback(
    (text: string, current?: Player | null, fixed?: { p?: Player | null; p2?: Player | null; p3?: Player | null }): Filled =>
      fill(text, { players, current, drinkMode: settings.drinkMode, fixed }),
    [players, settings.drinkMode],
  );
}

/** Wie useState, aber übersteht Spielwechsel und Neuladen. */
export function useStored<T>(key: string, init: T): [T, Dispatch<SetStateAction<T>>] {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : init;
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* kein Speicher: gilt nur für diese Sitzung */
    }
  }, [key, v]);
  return [v, setV];
}

const TURN_KEY = 'gaudi-turn';

/**
 * Wer ist dran? Das nächste Spiel beginnt bei der Person nach der letzten, nicht immer bei der ersten.
 * Merkt sich die Person statt der Position, damit Nachzügler und Pausen die Reihe nicht verschieben.
 */
export function useTurn(startId?: string) {
  const { players } = useStore();
  const len = players.length;
  const [seat, setSeat] = useState(() => {
    if (startId && players.some((p) => p.id === startId)) return { id: startId, idx: players.findIndex((p) => p.id === startId) };
    const last = players.findIndex((p) => p.id === sessionStorage.getItem(TURN_KEY));
    const idx = len ? (last + 1) % len : 0;
    return { id: players[idx]?.id ?? '', idx };
  });
  const found = players.findIndex((p) => p.id === seat.id);
  const index = found >= 0 ? found : len ? seat.idx % len : 0;
  const current = players[index] ?? null;

  useEffect(() => {
    if (current) sessionStorage.setItem(TURN_KEY, current.id);
  }, [current]);

  const go = useCallback((i: number) => len && setSeat({ id: players[i % len].id, idx: i % len }), [players, len]);
  // Ist die Person am Zug weg, sitzt auf ihrem Platz schon die nächste.
  const next = useCallback(() => go(index + 1), [go, index]);
  const random = useCallback(() => go(len > 1 ? index + 1 + Math.floor(Math.random() * (len - 1)) : 0), [go, index, len]);
  const set = useCallback((id: string) => go(Math.max(0, players.findIndex((p) => p.id === id))), [go, players]);
  return { current, next, random, set, index };
}

/** Countdown timer in seconds. Calls onEnd once when reaching 0. */
export function useCountdown(seconds: number, onEnd?: () => void, opts: { tick?: boolean } = {}) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  const deadline = useRef(0);

  useBusy(running);

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const iv = setInterval(() => {
      const now = Date.now();
      if (held()) deadline.current += now - last;
      last = now;
      const l = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft((prev) => {
        if (l !== prev && opts.tick && l > 0 && l <= 5) sfx.tick();
        return l;
      });
      if (l <= 0) {
        setRunning(false);
        endRef.current?.();
      }
    }, 100);
    return () => clearInterval(iv);
  }, [running, opts.tick]);

  const start = useCallback(
    (s = seconds) => {
      deadline.current = Date.now() + s * 1000;
      setLeft(s);
      setRunning(true);
    },
    [seconds],
  );
  const stop = useCallback(() => setRunning(false), []);
  const reset = useCallback(
    (s = seconds) => {
      setRunning(false);
      setLeft(s);
    },
    [seconds],
  );
  const addTime = useCallback((s: number) => {
    deadline.current += s * 1000;
  }, []);
  return { left, running, start, stop, reset, addTime, total: seconds };
}

/** Wake lock to keep the screen on while playing. */
export function useWakeLock(active = true) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let lock: { release(): Promise<void> } | null = null;
    let cancelled = false;
    const req = async () => {
      try {
        lock = await (navigator as unknown as { wakeLock: { request(t: string): Promise<{ release(): Promise<void> }> } }).wakeLock.request('screen');
        if (cancelled) void lock.release();
      } catch {
        /* denied */
      }
    };
    void req();
    const onVis = () => document.visibilityState === 'visible' && void req();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      void lock?.release();
    };
  }, [active]);
}
