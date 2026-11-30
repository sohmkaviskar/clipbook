import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { initClipbookBridge } from './utils/tauriBridge';
import App from './App';

initClipbookBridge();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
