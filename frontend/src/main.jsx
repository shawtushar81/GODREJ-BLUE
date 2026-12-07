import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/design-system.css';

const rootEl = document.getElementById('root');
const appTree = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

if (rootEl.innerHTML.trim().length > 0) {
  ReactDOM.hydrateRoot(rootEl, appTree);
} else {
  ReactDOM.createRoot(rootEl).render(appTree);
}
