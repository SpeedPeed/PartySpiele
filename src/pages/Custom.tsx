import { useMemo, useState } from 'react';
import { Button, LevelBadge, Panel, Rich, Seg, TopBar } from '../components/ui';
import type { Level } from '../data/types';
import { LEVELS } from '../lib/format';
import { CUSTOM_LABELS, useStore, type CustomKey } from '../lib/store';
import { useFill } from '../lib/hooks';
import { pick } from '../lib/random';
import { sfx } from '../lib/sound';

/** Die Karte setzt den Satzanfang selbst davor. */
const PREFIX: Partial<Record<CustomKey, RegExp>> = {
  ichHabNochNie: /^(ich hab(e)? noch nie)\s*/i,
  werWuerdeEher: /^(wer (hier )?würde (am )?eher(sten)?)\s*/i,
};

/** Satzanfang, Auslassungspunkte und Schlusszeichen weg, damit sie nicht doppelt auf der Karte stehen. */
export function cleanCustom(key: CustomKey, text: string): string {
  const t = text.trim();
  if (!PREFIX[key]) return t;
  return t.replace(/^[….\s]+/, '').replace(PREFIX[key], '').replace(/^[….\s]+/, '').replace(/[.?!…\s]+$/, '');
}

const HINTS: Record<CustomKey, string> = {
  wahrheit: 'Frage an die Person, die dran ist. z. B. „Wen hier würdest du nie küssen?“',
  pflicht: 'Aufgabe. {p} = wer dran ist, {p2} = jemand anderes. z. B. „Massiere {p2} 30 Sekunden die Schultern.“',
  ichHabNochNie: 'Nur den Rest des Satzes: „… beim Heurigen eingeschlafen“',
  werWuerdeEher: 'Nur den Rest: „… nackt durch den Schnee laufen“',
  paranoia: 'Ganze Frage: „Wer hier hat den schlechtesten Musikgeschmack?“',
  gaudiMix: 'Karte für den Gaudi-Mix. {p}, {p2}, {s:2} (= 2 Schlucke) sind erlaubt.',
  regeln: 'Hausregel: „Wer „Prost“ sagt, nimmt {s:1}.“',
  kategorien: 'Kategorie für die Wortbombe: „Biermarken“',
  heisserStuhl: 'Frage für den heißen Stuhl.',
  gluecksrad: 'Feld fürs Glücksrad: „{p2} trinkt mit“ oder „Lied singen“',
};

export default function Custom() {
  const { custom, players, addCustom, removeCustom } = useStore();
  const fill = useFill();
  const [key, setKey] = useState<CustomKey>('pflicht');
  const [text, setText] = useState('');
  const [level, setLevel] = useState<Level>(2);
  const list = custom[key] ?? [];
  const clean = cleanCustom(key, text);
  const unknown = clean.match(/\{(?!(?:p|p2|p3|ex|s:\d+)\})[^}]*\}?/g);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const preview = useMemo(() => fill(clean, players.length ? pick(players) : null).text, [clean, key]);

  return (
    <div className="app">
      <TopBar title="Eigene Inhalte" />
      <div className="screen">
        <select className="input" value={key} onChange={(e) => setKey(e.target.value as CustomKey)}>
          {(Object.keys(CUSTOM_LABELS) as CustomKey[]).map((k) => (
            <option key={k} value={k}>
              {CUSTOM_LABELS[k]} ({(custom[k] ?? []).length})
            </option>
          ))}
        </select>
        <Panel>
          <p className="muted small">{HINTS[key]}</p>
          <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Dein Text …" maxLength={300} />
          {unknown && <div className="notice">Unbekannt: {unknown.join(' ')}. Erlaubt sind {'{p} {p2} {p3} {s:2} {ex}'}.</div>}
          {clean && !unknown && (
            <p className="small">
              <span className="muted">Vorschau:</span> {key === 'ichHabNochNie' ? 'Ich hab noch nie … ' : key === 'werWuerdeEher' ? 'Wer würde eher … ' : ''}
              <Rich text={preview} />
            </p>
          )}
          <h3>Stufe</h3>
          <Seg
            options={([1, 2, 3, 4] as Level[]).map((l) => ({ value: l, label: `${LEVELS[l].emoji} ${LEVELS[l].name}` }))}
            value={level}
            onChange={setLevel}
            color={LEVELS[level].color}
          />
          <div style={{ height: 10 }} />
          <Button
            color="green"
            block
            disabled={!clean || !!unknown}
            onClick={() => {
              sfx.coin();
              addCustom(key, { t: clean, l: level });
              setText('');
            }}
          >
            Hinzufügen
          </Button>
        </Panel>
        <h2>
          {CUSTOM_LABELS[key]} ({list.length})
        </h2>
        {list.length === 0 && <p className="muted">Noch nichts Eigenes. Werdet kreativ!</p>}
        <div className="list">
          {list.map((p, i) => (
            <div className="list-item" key={i}>
              <div className="grow">
                <div>{p.t}</div>
                <LevelBadge l={p.l} />
              </div>
              <button
                className="iconbtn"
                aria-label="Bearbeiten"
                onClick={() => {
                  // Zurück ins Textfeld; ein angefangener Text bleibt als eigener Eintrag erhalten.
                  if (clean && !unknown) addCustom(key, { t: clean, l: level });
                  setText(p.t);
                  setLevel(p.l);
                  removeCustom(key, i);
                  window.scrollTo(0, 0);
                }}
              >
                ✏️
              </button>
              <button className="iconbtn" onClick={() => removeCustom(key, i)} aria-label="Löschen">
                🗑
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
