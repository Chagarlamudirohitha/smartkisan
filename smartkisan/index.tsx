import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Register the service worker to enable offline-first capabilities.
// This allows the app to cache assets and work without an internet connection.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // FIX: Changed path from root-relative '/service-worker.js' to document-relative './service-worker.js'.
    // This is crucial to avoid cross-origin errors in sandboxed environments where the page origin
    // differs from the root domain. The Service Worker script MUST be served from the same origin.
    navigator.serviceWorker.register('./service-worker.js')
      .then(registration => {
        console.log('Service Worker registered successfully with scope:', registration.scope);
      })
      .catch(err => {
        console.error('Service Worker registration failed:', err);
      });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);