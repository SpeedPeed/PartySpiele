import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/press-start-2p/400.css';
import '@fontsource/vt323/400.css';
import './styles.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js');
      if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
      // Alle Spiele vorladen, damit sie offline auch ohne vorherigen Besuch laufen.
      await Promise.all(Object.values(import.meta.glob(['./games/*.tsx', './tools/*.tsx', './pages/*.tsx'])).map((load) => load()));
      // Was vor der Aktivierung des Service Workers geladen wurde, liegt noch nicht im Cache.
      const urls = [location.pathname, ...performance.getEntriesByType('resource').map((e) => e.name)].filter((u) => new URL(u, location.href).origin === location.origin);
      const cache = await caches.open('gaudi-v1');
      await Promise.all(urls.map(async (u) => (await cache.match(u)) ?? cache.add(u)));
    } catch {
      /* offline oder nicht unterstützt */
    }
  });
}
