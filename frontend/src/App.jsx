// frontend/src/App.jsx
import React, { useState } from 'react';
import Navbar from './components/Navbar';
import AlertMessage from './components/AlertMessage';
import LoginPage from './pages/LoginPage';
import NapneDashboard from './pages/NapneDashboard';
import ProfessorDashboard from './pages/ProfessorDashboard';
import PeiConsolidado from './pages/PeiConsolidado';

export default function App({ googleOAuthEnabled }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user_data');
    return saved ? JSON.parse(saved) : null;
  });
  const [alert, setAlert] = useState(null);
  const [selectedPeiId, setSelectedPeiId] = useState(null);

  const handleLoginSuccess = (authData) => {
    localStorage.setItem('access_token', authData.access);
    localStorage.setItem('user_data', JSON.stringify(authData.user));
    setUser(authData.user);
    setAlert({ type: 'success', text: `Bem-vindo(a), ${authData.user.nome_completo}!` });
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
    setUser(null);
    setSelectedPeiId(null);
  };

  return (
    <div>
      <Navbar user={user} onLogout={handleLogout} />
      <main className="container">
        <AlertMessage alert={alert} onClose={() => setAlert(null)} />

        {!user ? (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            setAlert={setAlert}
            googleOAuthEnabled={googleOAuthEnabled}
          />
        ) : selectedPeiId ? (
          <PeiConsolidado
            peiId={selectedPeiId}
            onBack={() => setSelectedPeiId(null)}
            setAlert={setAlert}
          />
        ) : user.perfil === 'NAPNE' ? (
          <NapneDashboard setAlert={setAlert} onSelectPei={setSelectedPeiId} />
        ) : (
          <ProfessorDashboard setAlert={setAlert} onSelectPei={setSelectedPeiId} />
        )}
      </main>
    </div>
  );
}