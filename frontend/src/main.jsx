// frontend/src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App';
import './index.css';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || '';
const isValidGoogleClientId = /^\d+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(
  googleClientId
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isValidGoogleClientId ? (
      <GoogleOAuthProvider clientId={googleClientId}>
        <App googleOAuthEnabled />
      </GoogleOAuthProvider>
    ) : (
      <App googleOAuthEnabled={false} />
    )}
  </React.StrictMode>
);