import { CardStack } from '../components/CardStack';
import { RUECKBLICK } from '../data/silvester';
import { vorsatzJahr } from '../lib/alarm';
import { usePrompts } from '../lib/hooks';

export default function Rueckblick() {
  const items = usePrompts(RUECKBLICK);
  return (
    <CardStack
      deckKey="rueckblick"
      items={items}
      kicker={`Wer hat ${vorsatzJahr() - 1} …`}
      format={(x) => '… ' + x.t + (/[.?!]$/.test(x.t) ? '' : '?')}
      color="#ff8a1f"
      drinkers
      footer={() => <p className="center muted">3 … 2 … 1 … zeigen! Wer die meisten Finger bekommt, erzählt.</p>}
    />
  );
}
