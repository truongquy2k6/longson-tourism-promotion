import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import MapApp from './MapApp.jsx';
import { registerServiceWorker } from '../registerServiceWorker.js';
import './map.css';
import './journey.css';

registerServiceWorker();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MapApp />
  </StrictMode>
);
