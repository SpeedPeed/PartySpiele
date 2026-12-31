import { useState } from 'react';
import { Button, PlayerChip, Rich } from '../components/ui';
import { ARTIKEL, type Artikel } from '../data/silvester';
import { useDeck, useFill, useStored, useTurn } from '../lib/hooks';
import { vorsatzJahr } from '../lib/alarm';
import { sips } from '../lib/format';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';

export default function Zeitung() {
  const draw = useDeck('zeitung', ARTIKEL);
  const fill = useFill();
  const { players, settings } = useStore();
  const turn = useTurn();
  const [round, setRound] = useStored('gaudi-zeitung-runde', 0);
  const [art, setArt] = useState<Artikel>(() => draw()!);
  const [words, setWords] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [print, setPrint] = useState<{ titel: string; text: string } | null>(null);

  const star = players[round % players.length];
  // Die Schreibenden wechseln über alle Ausgaben hinweg. Wer in der Schlagzeile steht, setzt ab 3 Leuten aus.
  const w = players[turn.index].id === star.id && players.length > 2 ? (turn.index + 1) % players.length : turn.index;
  const writer = players[w];

  const submit = () => {
    const word = input.trim();
    if (!word) return;
    const all = [...words, word];
    setWords(all);
    setInput('');
    turn.set(players[(w + 1) % players.length].id);
    sfx.tick();
    if (all.length < art.fragen.length) return;
    const p2 = fill('{p2}', star).p2;
    setPrint({ titel: fill(art.titel, star, { p: star, p2 }).text, text: fill(art.text, star, { p: star, p2 }).text });
    sfx.fanfare();
  };

  /** Setzt die eingetippten Wörter erst beim Anzeigen ein und hebt sie hervor. */
  const show = (t: string) =>
    t.split(/(\{\d\})/).map((part, i) => {
      const m = part.match(/^\{(\d)\}$/);
      return m ? <mark key={i}>{words[Number(m[1])]}</mark> : <Rich key={i} text={part} />;
    });

  if (print)
    return (
      <div className="screen">
        <article className="sv-paper">
          <div className="mast">Gaudi-Zeitung</div>
          <div className="date">
            <span>Ausgabe {vorsatzJahr()}</span>
            <span>Preis: {settings.drinkMode ? '1 Bier' : '1 Apfelsaft'}</span>
          </div>
          <div className="headline">{show(print.titel)}</div>
          <div className="body">{show(print.text)}</div>
        </article>
        <p className="center">
          {star.name} liest laut und ernst vor. Wer lacht, nimmt {sips(1, settings.drinkMode)}.
        </p>
        <Button
          big
          block
          color="yellow"
          onClick={() => {
            setPrint(null);
            setWords([]);
            setArt(draw()!);
            setRound((r) => r + 1);
          }}
        >
          Nächste Ausgabe
        </Button>
      </div>
    );

  return (
    <form
      className="screen"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <p className="center muted">
        Wort {words.length + 1} von {art.fragen.length}
      </p>
      <div className="row center">
        <PlayerChip player={writer} selected />
      </div>
      <label className="center" htmlFor="zeitung-wort" style={{ fontSize: 28 }}>
        {art.fragen[words.length]}
      </label>
      <input id="zeitung-wort" key={words.length} className="input" maxLength={60} autoComplete="off" autoFocus value={input} onChange={(e) => setInput(e.target.value)} />
      <button type="submit" className="btn yellow block big" disabled={!input.trim()}>
        {words.length + 1 < art.fragen.length ? 'Weitergeben' : 'Drucken!'}
      </button>
      <p className="center muted small">Niemand weiß, wofür das Wort ist. Je blöder, desto besser.</p>
    </form>
  );
}
