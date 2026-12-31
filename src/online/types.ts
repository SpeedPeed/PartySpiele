import type { ComponentType } from 'react';
import type { Level } from '../data/types';

export interface Member {
  id: string;
  name: string;
  avatar: string;
  color: string;
  host: boolean;
  joinedAt: number;
  noAlcohol?: boolean;
  /** Verbindung gerade weg, zählt aber noch als dabei. */
  offline?: boolean;
}

/** Was ein Spielabschnitt für den Abend bringt, jeweils pro Person. */
export interface Bilanz {
  strafen?: Record<string, number>;
  siege?: Record<string, number>;
  /** Schlucke zum Verteilen. */
  geben?: Record<string, number>;
}

/** Context available to the host when creating / reducing game state. */
export interface OnlineCtx {
  players: Member[];
  now: number;
  levels: Level[];
  drinkMode: boolean;
  /** Der Host will ohne die Fehlenden weiter: Wartezeiten gelten als abgelaufen. */
  force?: boolean;
}

/** Every action carries the sender id. The host also dispatches { type: 'tick' } every second. */
export type WithFrom<A> = A & { from: string };
export type TickAction = { type: 'tick' };

export interface Stream {
  send(event: string, payload: unknown): void;
  /** Returns an unsubscribe function. */
  on(event: string, cb: (payload: unknown) => void): () => void;
}

export type Fill = (text: string, who?: Member | Member[]) => string;

export interface OnlineViewProps<S, A> {
  state: S;
  me: Member;
  isHost: boolean;
  players: Member[];
  send: (a: A) => void;
  /** Ersetzt {s:N} und {ex}. `who` = wer gemeint ist (alkoholfrei = Strafpunkte); ohne Angabe alle. */
  fill: Fill;
  /** Host only: back to the lobby. */
  endGame: () => void;
  stream: Stream;
  drinkMode: boolean;
}

export interface OnlineGameDef<S = any, A = any> {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  color: string;
  minPlayers: number;
  rules: string[];
  levels?: boolean;
  init(ctx: OnlineCtx): S;
  /** Pure-ish reducer run ONLY on the host. May use Math.random. Return the same object to skip broadcasting. */
  reduce(state: S, action: WithFrom<A> | WithFrom<TickAction>, ctx: OnlineCtx): S;
  /** Auf wen wird gerade gewartet? */
  pending?(state: S, players: Member[]): string[];
  /** Auflösung, die nach ein paar Sekunden von selbst weitergeht. */
  auto?: { phase: string; secs: number };
  /** Phasen, in denen alle zuschauen: Reaktionen und Verteilen sind offen. */
  open: string[];
  /** Strafen und Siege, einmal beim Eintritt in eine neue Phase abgefragt. */
  bilanz?(state: S, players: Member[]): Bilanz | null;
  /** Wer noch mitspielt und deshalb vom Host herausgenommen werden kann (Aktion „kick“). */
  active?(state: S): string[];
  View: ComponentType<OnlineViewProps<S, A>>;
}
