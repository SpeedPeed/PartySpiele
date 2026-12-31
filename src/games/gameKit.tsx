import { useEffect, useRef, useState } from 'react';
import { Button, newDeck, PlayingCard, TimerBar, type PlayingCardData } from '../components/ui';
import { sips } from '../lib/format';
import { useCountdown } from '../lib/hooks';
import { shuffle } from '../lib/random';
import { buzz, sfx } from '../lib/sound';
import { JOKERS, useStore, type Player } from '../lib/store';

/** Gemischter Stapel aus n × 52 Karten. */
export function freshDeck(n = 1): PlayingCardData[] {
  const all: PlayingCardData[] = [];
  for (let i = 0; i < n; i++) all.push(...newDeck());
  return shuffle(all);
}

/** Schluck-/Strafpunkt-Text für eine bestimmte Person (berücksichtigt "alkoholfrei"). */
export function useSipsFor() {
  const { settings } = useStore();
  return (n: number, p?: Player | null) => sips(n, settings.drinkMode && !p?.noAlcohol);
}

/**
 * Spielkarte mit Flip-Animation. Ändert sich `flipKey`, dreht sich die alte Karte weg
 * und die neue (`card`) dreht sich herein.
 */
export function FlipCard({ card, flipKey, big, small, hidden }: { card: PlayingCardData | null | undefined; flipKey: string | number; big?: boolean; small?: boolean; hidden?: boolean }) {
  const [shown, setShown] = useState(card);
  const [shownKey, setShownKey] = useState(flipKey);
  const [stage, setStage] = useState<'' | 'out' | 'in'>('');
  const latest = useRef(card);
  latest.current = card;

  useEffect(() => {
    if (flipKey === shownKey) return;
    setStage('out');
    const t = setTimeout(() => {
      setShown(latest.current);
      setShownKey(flipKey);
      setStage('in');
    }, 190);
    return () => clearTimeout(t);
  }, [flipKey, shownKey]);

  // Hidden toggles (z. B. aufdecken ohne neue Karte) sofort übernehmen
  const showCard = flipKey === shownKey ? card : shown;

  return (
    <div className={big ? 'ga-card-big' : undefined}>
      <div key={String(shownKey)} className={stage === 'out' ? 'ga-flip-out' : stage === 'in' ? 'ga-flip-in' : undefined}>
        <PlayingCard card={showCard} small={small} hidden={hidden || !showCard} />
      </div>
    </div>
  );
}

/** Uhr für Aufgaben mit Zeitangabe. Pro Karte über `key` neu anlegen. */
export function TaskTimer({ secs }: { secs: number }) {
  const timer = useCountdown(
    secs,
    () => {
      sfx.buzzer();
      buzz([200, 80, 200]);
    },
    { tick: true },
  );
  if (!timer.running && timer.left > 0)
    return (
      <Button block small color="purple" onClick={() => timer.start()}>
        ⏱ {secs} Sekunden starten
      </Button>
    );
  return (
    <div>
      <div className={'gx-timer-num' + (timer.left <= 5 ? ' pulse' : '')}>{timer.left === 0 ? 'ZEIT!' : timer.left + 's'}</div>
      <TimerBar left={timer.left} total={secs} />
    </div>
  );
}

/** Joker: Karte tauschen, ohne Strafe und ohne Kommentar. */
export function JokerButton({ player, onSwap }: { player: Player; onSwap: () => void }) {
  const { jokers, spendJoker } = useStore();
  const left = Math.max(0, JOKERS - (jokers[player.id] ?? 0));
  return (
    <Button
      block
      small
      color="ghost"
      disabled={!left}
      onClick={() => {
        spendJoker(player.id);
        onSwap();
      }}
    >
      {left ? `🃏 Andere Karte, ohne Strafe (noch ${left})` : `🃏 ${player.name} hat keinen Joker mehr`}
    </Button>
  );
}

/** Zahl von 0 bis max mit einem Tipp wählen. */
export function NumberPick({ max, value, onChange, label }: { max: number; value: number | null; onChange: (n: number) => void; label: string }) {
  return (
    <div className="num-pick" role="group" aria-label={label}>
      {Array.from({ length: max + 1 }, (_, n) => (
        <button
          key={n}
          className={n === value ? 'on' : ''}
          onClick={() => {
            sfx.click();
            onChange(n);
          }}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
