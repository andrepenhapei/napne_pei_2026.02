// frontend/src/components/AlertMessage.jsx
import React from 'react';

export default function AlertMessage({ alert, onClose }) {
  if (!alert) return null;

  return (
    <div className={`alert ${alert.type === 'error' ? 'alert-error' : 'alert-success'}`} role="alert">
      <span>{alert.text}</span>
      <button
        onClick={onClose}
        style={{ background: 'transparent', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '1.1rem' }}
        aria-label="Fechar mensagem"
      >
        ×
      </button>
    </div>
  );
}