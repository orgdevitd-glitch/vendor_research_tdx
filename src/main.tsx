import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import '@/styles/index.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

const app = <App />;
const e2eMode = import.meta.env.VITE_E2E_TEST_MODE === 'true';

try {
  createRoot(rootEl).render(e2eMode ? app : <StrictMode>{app}</StrictMode>);
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown error';
  rootEl.innerHTML = `<div style="padding:2rem;font-family:system-ui,sans-serif"><h1>Vendor Scope</h1><p>Не удалось запустить интерфейс.</p><pre style="color:#e5484d">${message}</pre></div>`;
  console.error(error);
}
