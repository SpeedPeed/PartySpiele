import { PlayersPanel } from '../components/PlayersPanel';
import { TopBar } from '../components/ui';

export default function Players() {
  return (
    <div className="app">
      <TopBar title="Spieler" />
      <div className="screen">
        <PlayersPanel />
      </div>
    </div>
  );
}
