// frontend/src/components/Navbar.jsx
import React from 'react';

export default function Navbar({ user, onLogout }) {
  return (
    <header className="ifrs-header">
      <div className="ifrs-brand">
        <div className="ifrs-logo-box" aria-hidden="true">
          <span className="ifrs-dot-red"></span>
          <span className="ifrs-dot-green"></span>
          <span className="ifrs-dot-green"></span>
          <span className="ifrs-dot-green"></span>
          <span className="ifrs-dot-green"></span>
          <span></span>
          <span className="ifrs-dot-green"></span>
          <span className="ifrs-dot-green"></span>
          <span className="ifrs-dot-green"></span>
        </div>
        <div>
          <strong style={{ fontSize: '1.1rem', display: 'block' }}>
            Sistema de Gestão de PEI — IFRS
          </strong>
          <small style={{ opacity: 0.9 }}>
            Núcleo de Atendimento às Pessoas com Necessidades Educacionais Específicas (NAPNE)
          </small>
        </div>
      </div>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 600 }}>{user.nome_completo}</div>
            <small>{user.perfil_display}</small>
          </div>
          <button className="btn btn-outline" onClick={onLogout}>
            Sair
          </button>
        </div>
      )}
    </header>
  );
}