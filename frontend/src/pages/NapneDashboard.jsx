// frontend/src/pages/NapneDashboard.jsx
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Pagination from '../components/Pagination';

export default function NapneDashboard({ setAlert, onSelectPei }) {
  const [peis, setPeis] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [apoio, setApoio] = useState({ estudantes: [], disciplinas: [], professores: [] });

  const [formPei, setFormPei] = useState({
    estudante: '',
    necessidade_especifica: '',
    historico_academico: '',
    potencialidades: '',
    barreiras_identificadas: '',
    orientacoes_gerais_napne: '',
  });

  const [formAcomp, setFormAcomp] = useState({
    pei_geral: '',
    semestre: '2026/2',
    disciplina: '',
    professor: '',
  });

  const carregarDados = async (pagina = 1) => {
    try {
      const [resPeis, resApoio] = await Promise.all([
        api.get(`/peis/?page=${pagina}`),
        api.get('/dados-apoio/'),
      ]);
      setPeis(resPeis.data.results);
      setCount(resPeis.data.count);
      setApoio(resApoio.data);
    } catch {
      setAlert({ type: 'error', text: 'Erro ao carregar informações do PEI.' });
    }
  };

  useEffect(() => {
    carregarDados(page);
  }, [page]);

  const handleCriarPei = async (e) => {
    e.preventDefault();
    try {
      await api.post('/peis/', formPei);
      setAlert({ type: 'success', text: 'PEI Geral registrado com sucesso!' });
      setFormPei({
        estudante: '',
        necessidade_especifica: '',
        historico_academico: '',
        potencialidades: '',
        barreiras_identificadas: '',
        orientacoes_gerais_napne: '',
      });
      carregarDados(page);
    } catch (err) {
      const msg = err.response?.data?.estudante?.[0] || 'Verifique os campos obrigatórios do PEI Geral.';
      setAlert({ type: 'error', text: msg });
    }
  };

  const handleCriarAcompanhamento = async (e) => {
    e.preventDefault();
    try {
      await api.post('/acompanhamentos/', formAcomp);
      setAlert({ type: 'success', text: 'Acompanhamento semestral vinculado com sucesso!' });
      setFormAcomp({ ...formAcomp, disciplina: '', professor: '' });
      carregarDados(page);
    } catch (err) {
      const erros = err.response?.data;
      const detalhe = erros ? Object.values(erros).flat().join(' ') : 'Erro ao criar acompanhamento.';
      setAlert({ type: 'error', text: detalhe });
    }
  };

  return (
    <div>
      {/* 1. Registro do PEI Geral */}
      <div className="card">
        <h2 className="card-title">1. Registrar PEI Geral do Estudante (NAPNE)</h2>
        <form onSubmit={handleCriarPei}>
          <div className="form-group">
            <label>Estudante *</label>
            <select
              className="form-control"
              required
              value={formPei.estudante}
              onChange={(e) => setFormPei({ ...formPei, estudante: e.target.value })}
            >
              <option value="">Selecione um estudante...</option>
              {apoio.estudantes.map((est) => (
                <option key={est.id} value={est.id}>
                  {est.nome} — Matrícula: {est.matricula} ({est.curso_nome})
                </option>
              ))}
            </select>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>Necessidade Educacional Específica *</label>
              <textarea
                className="form-control"
                rows="3"
                required
                value={formPei.necessidade_especifica}
                onChange={(e) => setFormPei({ ...formPei, necessidade_especifica: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Histórico e Contexto Acadêmico *</label>
              <textarea
                className="form-control"
                rows="3"
                required
                value={formPei.historico_academico}
                onChange={(e) => setFormPei({ ...formPei, historico_academico: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Potencialidades e Habilidades *</label>
              <textarea
                className="form-control"
                rows="3"
                required
                value={formPei.potencialidades}
                onChange={(e) => setFormPei({ ...formPei, potencialidades: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Barreiras Identificadas *</label>
              <textarea
                className="form-control"
                rows="3"
                required
                value={formPei.barreiras_identificadas}
                onChange={(e) => setFormPei({ ...formPei, barreiras_identificadas: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Orientações Gerais do NAPNE aos Docentes *</label>
            <textarea
              className="form-control"
              rows="2"
              required
              value={formPei.orientacoes_gerais_napne}
              onChange={(e) => setFormPei({ ...formPei, orientacoes_gerais_napne: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Salvar PEI Geral
          </button>
        </form>
      </div>

      {/* 2. Criação de Acompanhamentos Semestrais */}
      <div className="card">
        <h2 className="card-title">2. Vincular Acompanhamento Semestral e Professor</h2>
        <form onSubmit={handleCriarAcompanhamento} className="grid-2">
          <div className="form-group">
            <label>PEI Geral (Estudante) *</label>
            <select
              className="form-control"
              required
              value={formAcomp.pei_geral}
              onChange={(e) => setFormAcomp({ ...formAcomp, pei_geral: e.target.value })}
            >
              <option value="">Selecione o PEI...</option>
              {peis.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.estudante_detalhes.nome} ({p.estudante_detalhes.matricula})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Semestre Letivo (AAAA/1 ou AAAA/2) *</label>
            <input
              type="text"
              className="form-control"
              required
              placeholder="2026/2"
              value={formAcomp.semestre}
              onChange={(e) => setFormAcomp({ ...formAcomp, semestre: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Disciplina *</label>
            <select
              className="form-control"
              required
              value={formAcomp.disciplina}
              onChange={(e) => setFormAcomp({ ...formAcomp, disciplina: e.target.value })}
            >
              <option value="">Selecione a disciplina...</option>
              {apoio.disciplinas.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.codigo} - {d.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Professor Responsável *</label>
            <select
              className="form-control"
              required
              value={formAcomp.professor}
              onChange={(e) => setFormAcomp({ ...formAcomp, professor: e.target.value })}
            >
              <option value="">Selecione o docente...</option>
              {apoio.professores.map((prof) => (
                <option key={prof.id} value={prof.id}>
                  {prof.nome_completo} ({prof.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <button type="submit" className="btn btn-primary">
              Criar Acompanhamento Semestral
            </button>
          </div>
        </form>
      </div>

      {/* 3. Listagem e Acesso à Consulta Consolidada */}
      <div className="card">
        <h2 className="card-title">PEIs Gerais Cadastrados</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Estudante</th>
              <th>Matrícula</th>
              <th>Curso</th>
              <th>Acompanhamentos</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {peis.map((pei) => (
              <tr key={pei.id}>
                <td><strong>{pei.estudante_detalhes.nome}</strong></td>
                <td>{pei.estudante_detalhes.matricula}</td>
                <td>{pei.estudante_detalhes.curso_nome}</td>
                <td>{pei.acompanhamentos.length} disciplina(s)</td>
                <td>
                  <button
                    className="btn btn-outline"
                    onClick={() => onSelectPei(pei.id)}
                  >
                    Consulta Consolidada
                  </button>
                </td>
              </tr>
            ))}
            {peis.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: '#6c757d' }}>
                  Nenhum PEI Geral cadastrado até o momento.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pagination count={count} page={page} onPageChange={setPage} />
      </div>
    </div>
  );
}