import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/pieceTypes.css';
import App from './App.tsx';
import { registerServiceWorker } from '../shared/pwa/registerServiceWorker';

if (import.meta.env.PROD) registerServiceWorker();

// Après un déploiement, une app restée ouverte demande des pages qui n'existent plus :
// on recharge une fois pour prendre la nouvelle version.
const RELOADED_AT_KEY = 'cintre.reloadedForNewVersionAt';
const RELOAD_COOLDOWN_MS = 60_000;

window.addEventListener('vite:preloadError', (event) => {
  const reloadedAt = Number(sessionStorage.getItem(RELOADED_AT_KEY));
  if (Date.now() - reloadedAt < RELOAD_COOLDOWN_MS) return;
  sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
