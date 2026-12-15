import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/geist';
import './styles/tokens.css';
import './styles/global.css';
import './styles/theme.css';
import './styles/narration.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

