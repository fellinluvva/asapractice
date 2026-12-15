import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './app/App';
import { store } from './app/store';
import { wireFeatures } from './app/wiring';
import { ThemeProvider } from './features/settings';
import { OutcomeProvider } from './shared/filters/OutcomeContext';
import './styles.css';

wireFeatures();
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}><ThemeProvider><OutcomeProvider><App /></OutcomeProvider></ThemeProvider></Provider>
  </React.StrictMode>,
);
