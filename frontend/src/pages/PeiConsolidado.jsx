// frontend/src/pages/PeiConsolidado.jsx
import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function PeiConsolidado({ peiId, onBack, setAlert }) {
  const [pei, setPei] = useState(null);
  const [semestreFiltro, setSemestreFiltro] = useState('');

  const carregarConsolidado = async (semestre = '') => {
    try {
      const query = semestre ? `?semestre=${encodeURIComponent(semestre)}` : '';
      const { data } = await api.get(`/peis/${peiId}/consolidado/${query}`);
      setPei(data);
    } catch {
      setAlert({ type: 'error', text: 'Erro ao carregar a consulta consolidada do PEI.' });
    }
  };

  useEffect(() => {
    carregarConsolidado(semestreFiltro);
  }, [peiId, semestreFiltro]);

  if (!pei) return <div className="card">Carregando documento consolidado...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <button className="btn btn-outline" onClick={onBack}>
          ← Voltar ao Painel
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="filtro-semestre"><strong>Filtrar por Semestre:</strong></label>
          <input
            id="filtro-semestre"
            type="text"
            className="form-control"
            style={{ width: '130px' }}
            placeholder="Ex: 2026/2"
            value={semestreFiltro}
            onChange={(e) => setSemestreFiltro(e.target.value)}
          />
        </div>
      </div>

      {/* Bloco 1: Informações Gerais do PEI */}
      <div className="card">
        <h2 className="card-title">
          Consulta Consolidada — Plano Educacional Individualizado (PEI)
        </h2>
        <p><strong>Estudante:</strong> {pei.estudante_detalhes.nome} (Matrícula: {pei.estudante_detalhes.matricula})</p>
        <p style={{ marginBottom: '1rem' }}><strong>Curso:</strong> {pei.estudante_detalhes.curso_nome}</p>

        <div className="grid-2">
          <div>
            <strong>Necessidade Educacional Específica:</strong>
            <p>{pei.necessidade_especifica}</p>
          </div>
          <div>
            <strong>Histórico Acadêmico:</strong>
            <p>{pei.historico_academico}</p>
          </div>
          <div>
            <strong>Potencialidades:</strong>
            <p>{pei.potencialidades}</p>
          </div>
          <div>
            <strong>Barreiras Identificadas:</strong>
            <p>{pei.barreiras_identificadas}</p>
          </div>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <strong>Orientações Gerais do NAPNE:</strong>
          <p>{pei.orientacoes_gerais_napne}</p>
        </div>
      </div>

      {/* Bloco 2: Acompanhamentos Semestrais e Registros Pedagógicos */}
      <h3 style={{ color: 'var(--ifrs-verde-escuro)', marginBottom: '1rem' }}>
        Registros Pedagógicos por Disciplina ({pei.acompanhamentos.length})
      </h3>

      {pei.acompanhamentos.map((ac) => (
        <div className="card" key={ac.id}>
          <h4 className="card-title">
            [{ac.semestre}] {ac.disciplina_codigo} - {ac.disciplina_nome} | Prof.: {ac.professor_nome}
          </h4>

          {ac.registro_pedagogico ? (
            <div className="grid-2">
              <div>
                <strong>Objetivos:</strong>
                <p>{ac.registro_pedagogico.objetivos}</p>
              </div>
              <div>
                <strong>Conteúdos:</strong>
                <p>{ac.registro_pedagogico.conteudos}</p>
              </div>
              <div>
                <strong>Metodologias:</strong>
                <p>{ac.registro_pedagogico.metodologias}</p>
              </div>
              <div>
                <strong>Recursos e Estratégias de Ensino:</strong>
                <p>{ac.registro_pedagogico.recursos_estrategias}</p>
              </div>
              <div>
                <strong>Procedimentos de Avaliação:</strong>
                <p>{ac.registro_pedagogico.procedimentos_avaliacao}</p>
              </div>
              <div>
                <strong>Parecer Pedagógico:</strong>
                <p>{ac.registro_pedagogico.parecer_pedagogico}</p>
              </div>
            </div>
          ) : (
            <p style={{ color: '#856404' }}>
              O professor responsável ainda não preencheu o registro pedagógico desta disciplina.
            </p>
          )}
        </div>
      ))}
    </div>
  );
}