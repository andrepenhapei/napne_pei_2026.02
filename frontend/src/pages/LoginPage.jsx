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
      const message = !err.response
        ? 'Não foi possível conectar ao backend. Verifique se o servidor está ativo e se VITE_API_URL aponta para a API correta.'
        : err.response.status === 404
          ? 'Perfil de demonstração não encontrado. No diretório backend, execute: python manage.py seed_mvp.'
          : err.response.data?.detail || 'Falha ao entrar com o perfil de demonstração.';
      setAlert({
        type: 'error',
        text: message,
      });
    }
  };

  return (
    <div className="card" style={{ maxWidth: '480px', margin: '3rem auto', textAlign: 'center' }}>
      <h2 className="card-title">Acesso ao Sistema PEI</h2>

      {googleOAuthEnabled && (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setAlert({ type: 'error', text: 'Erro na comunicação com o Google OAuth.' })}
          />
        </div>
      )}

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