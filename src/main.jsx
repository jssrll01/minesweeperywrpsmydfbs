import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/animations.css';
import './styles/components.css';
import './styles/game.css';
import './styles/extra.css';
import './styles/pages.css';
import App from './App.jsx';
import { installProtection } from './lib/protect.js';

installProtection();
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
