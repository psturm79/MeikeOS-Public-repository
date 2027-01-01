import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { StoreProvider } from './components/store.tsx';
import './styles/app.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode><StoreProvider><App /></StoreProvider></StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // A reload can abort the registration; the app works without it and tries again next visit.
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
