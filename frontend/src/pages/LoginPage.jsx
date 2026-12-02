// frontend/src/pages/LoginPage.jsx
import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import api from '../services/api';

export default function LoginPage({ onLoginSuccess, setAlert, googleOAuthEnabled }) {
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const { data } = await api.post('/auth/google/', {
        credential: credentialResponse.credential,
      });
      onLoginSuccess(data);
    } catch (err) {
      setAlert({
        type: 'error',
        text: err.response?.data?.detail || 'Falha ao autenticar com a conta Google.',
      });
    }
  };

  const handleDemoLogin = async (email) => {
    try {
      const { data } = await api.post('/auth/demo/', { email });
      onLoginSuccess(data);
    } catch (err) {
      setAlert({
        type: 'error',
        text: 'Execute o comando python manage.py seed_mvp no backend para habilitar os perfis de demonstração.',
      });
    }
  };

  return (
    <div className="card" style={{ maxWidth: '480px', margin: '3rem auto', textAlign: 'center' }}>
      <h2 className="card-title">Acesso ao Sistema PEI</h2>
      <p style={{ marginBottom: '1.5rem', color: '#495057' }}>
        Utilize sua conta institucional Google para acessar os planos educacionais individualizados.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
        {googleOAuthEnabled ? (
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setAlert({ type: 'error', text: 'Erro na comunicação com o Google OAuth.' })}
          />
        ) : (
          <p role="status">
            Client ID Google ausente ou inválido. Use o OAuth Client ID do Google
            Cloud (terminado em apps.googleusercontent.com) no frontend e backend.
          </p>
        )}
      </div>

      <hr style={{ margin: '1.5rem 0', borderColor: '#eee' }} />
      <p style={{ fontSize: '0.85rem', color: '#6c757d', marginBottom: '0.75rem' }}>
        Acesso rápido para validação do MVP (dados fictícios):
      </p>
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => handleDemoLogin('napne.restinga@ifrs.edu.br')}
        >
          Entrar como NAPNE
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => handleDemoLogin('prof.silva@ifrs.edu.br')}
        >
          Entrar como Prof. Carlos
        </button>
      </div>
    </div>
  );
}