// frontend/src/pages/LoginPage.jsx
import React, { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import api from '../services/api';

export default function LoginPage({ onLoginSuccess, setAlert, googleOAuthEnabled }) {
  const [professores, setProfessores] = useState([]);
  const [mostrarProfessores, setMostrarProfessores] = useState(false);
  const [professorEmail, setProfessorEmail] = useState('');
  const [senha, setSenha] = useState('');

  useEffect(() => {
    api.get('/auth/professores/')
      .then(({ data }) => {
        setProfessores(data);
        if (data.length > 0) setProfessorEmail(data[0].email);
      })
      .catch(() => {
        setAlert({
          type: 'error',
          text: 'Não foi possível carregar os professores cadastrados.',
        });
      });
  }, [setAlert]);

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

  const handleProfessorLogin = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/auth/professor/', {
        email: professorEmail,
        password: senha,
      });
      onLoginSuccess(data);
    } catch (err) {
      setAlert({
        type: 'error',
        text: err.response?.data?.detail || 'Falha ao entrar como professor.',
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
          onClick={() => setMostrarProfessores((mostrar) => !mostrar)}
        >
          Entrar como professor
        </button>
      </div>

      {mostrarProfessores && (
        <form onSubmit={handleProfessorLogin} style={{ marginTop: '1.25rem', textAlign: 'left' }}>
          <div className="form-group">
            <label htmlFor="professor-login">Professor cadastrado</label>
            <select
              id="professor-login"
              className="form-control"
              value={professorEmail}
              onChange={(event) => setProfessorEmail(event.target.value)}
              disabled={professores.length === 0}
            >
              {professores.length === 0 && <option value="">Nenhum professor cadastrado</option>}
              {professores.map((professor) => (
                <option key={professor.id} value={professor.email}>
                  {professor.nome_completo} - {professor.siape || 'Sem SIAPE'}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="professor-senha">Senha</label>
            <input
              id="professor-senha"
              type="password"
              className="form-control"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              placeholder="Digite a senha cadastrada"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Entrar
          </button>
        </form>
      )}
    </div>
  );
}