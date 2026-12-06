/**
 * Browser entry point mounting the React 19 root inside index.html.
 * Self-hosts variable Noto Sans (Latin + Devanagari) and IBM Plex Mono subsets.
 * Collaborators: src/client/App.tsx, src/client/styles/*
 * Governs: EFFICIENCY.md › Self-Hosted Subset Fonts
 */
import '@fontsource-variable/noto-sans/wght.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.js';
import './styles/tokens.css';
import './styles/base.css';
import './styles/landing.css';
import './styles/hero3d.css';
import './styles/workspace.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root mount element not found.');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
