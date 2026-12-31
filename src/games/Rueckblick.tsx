import { CardStack } from '../components/CardStack';
import { RUECKBLICK } from '../data/silvester';
import { usePrompts } from '../lib/hooks';

export default function Rueckblick() {
  const items = usePrompts(RUECKBLICK);
  return (
    <CardStack
      deckKey="rueckblick"
      items={items}
      kicker="Wer hat 2026 …"
      format={(x) => '… ' + x.t + (/[.?!]$/.test(x.t) ? '' : '?')}
      color="#ff8a1f"
      footer={() => <p className="center muted">3 … 2 … 1 … zeigen! Wer die meisten Finger bekommt, erzählt.</p>}
    />
  );
}
