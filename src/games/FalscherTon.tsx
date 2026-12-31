import { useState } from 'react';
import { Button, Confetti, PassPhone, PromptCard, Seg } from '../components/ui';
import { TON_ROLLEN, TON_SAETZE } from '../data/silvester';
import { useDeck, useTurn } from '../lib/hooks';
import { useBusy } from '../lib/pause';
import { sample, shuffle } from '../lib/random';
import { sfx } from '../lib/sound';
import { useStore, type Player } from '../lib/store';
import { Erkannt, jubel, namen, useBuchen, type Buchung } from './rundeKit';

type Phase = 'start' | 'pass' | 'secret' | 'guess' | 'done';

export default function FalscherTon() {
  const drawText = useDeck('tonSaetze', TON_SAETZE);
  const drawRole = useDeck('tonRollen', TON_ROLLEN);
  const { players } = useStore();
  const buchen = useBuchen();
  const turn = useTurn();
  const [mode, setMode] = useState<'solo' | 'duell'>('solo');
  const [phase, setPhase] = useState<Phase>('start');
  const [cast, setCast] = useState<{ p: Player; role: string }[]>([]);
  const [text, setText] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  /** Wer liest gerade die geheime Rolle bzw. wird gerade geraten? */
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<string[]>([]);
  const [booked, setBooked] = useState<Buchung>([]);
  const [party, setParty] = useState(0);
  useBusy(phase === 'secret');

  const deal = () => {
    const actors = [0, 1].slice(0, mode === 'duell' ? 2 : 1).map((k) => players[(turn.index + k) % players.length]);
    const roles = actors.map(() => drawRole()!);
    setCast(actors.map((p, k) => ({ p, role: roles[k] })));
    setText(drawText()!);
    setOptions(shuffle([...roles, ...sample(TON_ROLLEN.filter((r) => !roles.includes(r)), 4 - roles.length)]));
    setI(0);
    setChoice([]);
    setPhase('pass');
  };

  if (phase === 'start')
    return (
      <div className="screen centered center">
        <div className="avatar-big">🎭</div>
        <Seg
          options={[
            { value: 'solo', label: 'Solo' },
            { value: 'duell', label: 'Duell' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <p>
          {mode === 'solo'
            ? 'Eine Person sagt einen Alltagssatz in einer geheimen Rolle. Die Runde errät die Rolle.'
            : 'Zwei Personen sagen denselben Satz, aber jede in einer anderen Rolle. Die Runde ordnet zu.'}
        </p>
        <Button big block color="yellow" onClick={deal}>
          Los
        </Button>
      </div>
    );

  const cur = cast[i];
  if (phase === 'pass')
    return (
      <PassPhone
        key={i}
        to={`${cur.p.avatar} ${cur.p.name}`}
        onReady={() => {
          setPhase('secret');
          sfx.card();
        }}
      />
    );

  const guess = (r: string) => {
    const all = [...choice, r];
    setChoice(all);
    if (all.length < cast.length) {
      sfx.click();
      return setI(i + 1);
    }
    const right = cast.filter((c, k) => c.role === all[k]);
    const ok = right.length === cast.length;
    // Im Duell bleibt verschont, wessen Rolle erkannt wurde.
    setBooked(ok ? [] : buchen(players.filter((p) => !right.some((c) => c.p.id === p.id)).map((p) => ({ p, n: 1 }))));
    setPhase('done');
    jubel(ok);
    if (ok) setParty((n) => n + 1);
  };

  return (
    <div className="screen">
      <Confetti fire={party} />
      <PromptCard kicker={phase === 'secret' ? 'Sag nur diesen Satz' : phase === 'guess' && cast.length > 1 ? `Zuerst ${cast[0].p.name}, dann ${cast[1].p.name}` : `${namen(cast.map((c) => c.p))} ${cast.length > 1 ? 'sagen' : 'sagt'}`} text={`„${text}“`} color="#a64dff">
        {phase === 'secret' && <div style={{ color: 'var(--yellow)', fontSize: 26 }}>als: {cur.role}</div>}
        {phase === 'done' &&
          cast.map((c, k) => (
            <div key={c.p.id} style={{ color: 'var(--yellow)', fontSize: 24 }}>
              {cast.length > 1 && c.p.name + ' '}als: {c.role}
              {choice[k] !== c.role && <div className="muted small">Ihr habt „{choice[k]}“ gehört.</div>}
            </div>
          ))}
      </PromptCard>
      {phase === 'secret' && (
        <>
          <p className="center muted">{i + 1 < cast.length ? 'Merk dir Satz und Rolle. Dann gib das Handy weiter.' : 'Merk dir Satz und Rolle. Dann leg das Handy in die Mitte und leg los.'}</p>
          <Button
            big
            block
            color="green"
            onClick={() => {
              const more = i + 1 < cast.length;
              setI(more ? i + 1 : 0);
              setPhase(more ? 'pass' : 'guess');
            }}
          >
            Gemerkt
          </Button>
        </>
      )}
      {phase === 'guess' && (
        <>
          <p className="center">
            {cast.length > 1 ? (
              <>
                Welche Rolle war <b style={{ color: 'var(--yellow)' }}>{cur.p.name}</b>? Einigt euch.
              </>
            ) : (
              'Welche Rolle war das? Einigt euch.'
            )}
          </p>
          <div className="sv-rollen">
            {options.map((r) => (
              <Button key={r} block color="purple" disabled={choice.includes(r)} onClick={() => guess(r)}>
                {r}
              </Button>
            ))}
          </div>
        </>
      )}
      {phase === 'done' && (
        <>
          <Erkannt ok={!booked.length} actors={cast.map((c) => c.p)} booked={booked} />
          <Button
            big
            block
            color="yellow"
            onClick={() => {
              turn.next();
              setPhase('start');
            }}
          >
            Nächste Runde
          </Button>
        </>
      )}
    </div>
  );
}
