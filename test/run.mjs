// Lädt die TypeScript-Prüfungen über Vite, ohne eigenes Test-Framework.
import { createServer } from 'vite';

globalThis.localStorage = globalThis.sessionStorage = (() => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) };
})();
const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
try {
  await server.ssrLoadModule('/test/logik.ts');
  await server.ssrLoadModule('/test/online.ts');
  console.log('Alle Prüfungen bestanden.');
} finally {
  await server.close();
}
