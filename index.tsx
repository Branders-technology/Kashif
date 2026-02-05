import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

/**
 * Modernized Entry Point for Kashif.
 * Switched to Leaflet to avoid persistent Google Maps API Key authorization errors
 * while maintaining the high-end desaturated monochrome aesthetic.
 */
const AppBootstrap = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Basic environment check
    console.log("Kashif: System Bootstrapping...");
    setReady(true);
  }, []);

  if (!ready) return null;

  return <App />;
};

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <AppBootstrap />
  </React.StrictMode>
);