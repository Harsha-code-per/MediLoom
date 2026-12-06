/**
 * Browser entry point mounting the React 19 root inside index.html.
 * Imports design tokens and base accessible stylesheet before rendering App.
 * Collaborators: src/client/App.tsx, src/client/styles/tokens.css
 * Governs: EFFICIENCY.md › Minimal Entrypoint
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.js';
import './styles/tokens.css';
import './styles/base.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root mount element not found.');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
