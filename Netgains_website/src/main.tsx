import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import App from './app/App';
import './styles/index.css';

const rootElement = document.getElementById('root')!;
const app = (
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>
);

if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}

// Favicon DOM work is non-critical and should not precede the first React render.
const initializeFavicon = async () => {
  const favicon = await import('./utils/faviconLoader');
  favicon.initializeFavicon();
};

if ('requestIdleCallback' in window) {
  window.requestIdleCallback(initializeFavicon);
} else {
  window.setTimeout(initializeFavicon, 0);
}
