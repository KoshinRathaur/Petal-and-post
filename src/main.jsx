import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Fonts are installed from npm and bundled with the site (no call to Google at runtime).
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/jost';
import '@fontsource/la-belle-aurore';
import '@fontsource-variable/caveat';
import '@fontsource/homemade-apple';
import '@fontsource-variable/dancing-script';
import '@fontsource/great-vibes';
import '@fontsource/parisienne';
import '@fontsource/patrick-hand';
import '@fontsource/special-elite';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource/kalam';
import App from './App.jsx';
import { AuthProvider } from './auth/AuthProvider.jsx';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
