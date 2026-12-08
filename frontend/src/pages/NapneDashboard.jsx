// frontend/src/pages/NapneDashboard.jsx
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Pagination from '../components/Pagination';

export default function NapneDashboard({ setAlert, onSelectPei }) {
  const [peis, setPeis] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [apoio, setApoio] = useState({ estudantes: [], disciplinas: [], professores: [], cursos: [] });

  const [formProfessor, setFormProfessor] = useState({
    nome: '', sobrenome: '', email: '', siape: '', password: '',
  });
  const [formCurso, setFormCurso] = useState({ codigo: '', nome: '' });
  const [formEstudante, setFormEstudante] = useState({
    nome: '', matricula: '', email: '', curso: '', ingresso: '',
  });
  const [formDisciplina, setFormDisciplina] = useState({
    codigo: '', nome: '', curso: '',
  });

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

  const extrairErro = (err, fallback) => {
    const erros = err.response?.data;
    if (!erros) return fallback;
    if (typeof erros.detail === 'string') return erros.detail;
    return Object.values(erros).flat().join(' ') || fallback;
  };

  const handleCriarProfessor = async (event) => {
    event.preventDefault();
    try {
      await api.post('/professores/cadastro/', formProfessor);
      setAlert({ type: 'success', text: 'Professor cadastrado com sucesso!' });
      setFormProfessor({ nome: '', sobrenome: '', email: '', siape: '', password: '' });
      carregarDados(page);
    } catch (err) {
      setAlert({ type: 'error', text: extrairErro(err, 'Erro ao cadastrar professor.') });
    }
  };

  const handleCriarCurso = async (event) => {
    event.preventDefault();
    try {
      await api.post('/cursos/', formCurso);
      setAlert({ type: 'success', text: 'Curso cadastrado com sucesso!' });
      setFormCurso({ codigo: '', nome: '' });
      carregarDados(page);
    } catch (err) {
      setAlert({ type: 'error', text: extrairErro(err, 'Erro ao cadastrar curso.') });
    }
  };

  const handleCriarEstudante = async (event) => {
    event.preventDefault();
    try {
      await api.post('/estudantes/', formEstudante);
      setAlert({ type: 'success', text: 'Estudante cadastrado com sucesso!' });
      setFormEstudante({ nome: '', matricula: '', email: '', curso: '', ingresso: '' });
      carregarDados(page);
    } catch (err) {
      setAlert({ type: 'error', text: extrairErro(err, 'Erro ao cadastrar estudante.') });
    }
  };

  const handleCriarDisciplina = async (event) => {
    event.preventDefault();
    try {
      await api.post('/disciplinas/', formDisciplina);
      setAlert({ type: 'success', text: 'Disciplina cadastrada com sucesso!' });
      setFormDisciplina({ codigo: '', nome: '', curso: '' });
      carregarDados(page);
    } catch (err) {
      setAlert({ type: 'error', text: extrairErro(err, 'Erro ao cadastrar disciplina.') });
    }
  };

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
      <div className="card">
        <h2 className="card-title">Cadastros Gerais</h2>
        <div className="grid-2">
          <form onSubmit={handleCriarProfessor}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Novo professor</h3>
            <div className="form-group">
              <label>Nome *</label>
              <input className="form-control" required value={formProfessor.nome} onChange={(e) => setFormProfessor({ ...formProfessor, nome: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Sobrenome</label>
              <input className="form-control" value={formProfessor.sobrenome} onChange={(e) => setFormProfessor({ ...formProfessor, sobrenome: e.target.value })} />
            </div>
            <div className="form-group">
              <label>E-mail *</label>
              <input type="email" className="form-control" required value={formProfessor.email} onChange={(e) => setFormProfessor({ ...formProfessor, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>SIAPE</label>
              <input className="form-control" value={formProfessor.siape} onChange={(e) => setFormProfessor({ ...formProfessor, siape: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Senha *</label>
              <input type="password" className="form-control" required value={formProfessor.password} onChange={(e) => setFormProfessor({ ...formProfessor, password: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">Cadastrar professor</button>
          </form>

          <form onSubmit={handleCriarCurso}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Novo curso</h3>
            <div className="form-group">
              <label>Código *</label>
              <input className="form-control" required value={formCurso.codigo} onChange={(e) => setFormCurso({ ...formCurso, codigo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Nome *</label>
              <input className="form-control" required value={formCurso.nome} onChange={(e) => setFormCurso({ ...formCurso, nome: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">Cadastrar curso</button>
          </form>

          <form onSubmit={handleCriarEstudante}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Novo estudante</h3>
            <div className="form-group">
              <label>Nome *</label>
              <input className="form-control" required value={formEstudante.nome} onChange={(e) => setFormEstudante({ ...formEstudante, nome: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Matrícula *</label>
              <input className="form-control" required value={formEstudante.matricula} onChange={(e) => setFormEstudante({ ...formEstudante, matricula: e.target.value })} />
            </div>
            <div className="form-group">
              <label>E-mail</label>
              <input type="email" className="form-control" value={formEstudante.email} onChange={(e) => setFormEstudante({ ...formEstudante, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Ano/período de ingresso *</label>
              <input className="form-control" required placeholder="2026/1" value={formEstudante.ingresso} onChange={(e) => setFormEstudante({ ...formEstudante, ingresso: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Curso *</label>
              <select className="form-control" required value={formEstudante.curso} onChange={(e) => setFormEstudante({ ...formEstudante, curso: e.target.value })}>
                <option value="">Selecione um curso...</option>
                {apoio.cursos.map((curso) => <option key={curso.id} value={curso.id}>{curso.codigo} - {curso.nome}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">Cadastrar estudante</button>
          </form>

          <form onSubmit={handleCriarDisciplina}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Nova disciplina</h3>
            <div className="form-group">
              <label>Código *</label>
              <input className="form-control" required value={formDisciplina.codigo} onChange={(e) => setFormDisciplina({ ...formDisciplina, codigo: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Nome *</label>
              <input className="form-control" required value={formDisciplina.nome} onChange={(e) => setFormDisciplina({ ...formDisciplina, nome: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Curso *</label>
              <select className="form-control" required value={formDisciplina.curso} onChange={(e) => setFormDisciplina({ ...formDisciplina, curso: e.target.value })}>
                <option value="">Selecione um curso...</option>
                {apoio.cursos.map((curso) => <option key={curso.id} value={curso.id}>{curso.codigo} - {curso.nome}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">Cadastrar disciplina</button>
          </form>
        </div>
      </div>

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