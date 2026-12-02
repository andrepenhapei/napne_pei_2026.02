// frontend/src/pages/ProfessorDashboard.jsx
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Pagination from '../components/Pagination';

export default function ProfessorDashboard({ setAlert, onSelectPei }) {
  const [acompanhamentos, setAcompanhamentos] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selecionado, setSelecionado] = useState(null);

  const [formPedagogico, setFormPedagogico] = useState({
    objetivos: '',
    conteudos: '',
    metodologias: '',
    recursos_estrategias: '',
    procedimentos_avaliacao: '',
    parecer_pedagogico: '',
  });

  const carregarAcompanhamentos = async (pagina = 1) => {
    try {
      const { data } = await api.get(`/acompanhamentos/?page=${pagina}`);
      setAcompanhamentos(data.results);
      setCount(data.count);
    } catch {
      setAlert({ type: 'error', text: 'Erro ao buscar acompanhamentos da disciplina.' });
    }
  };

  useEffect(() => {
    carregarAcompanhamentos(page);
  }, [page]);

  const abrirFormulario = (acomp) => {
    setSelecionado(acomp);
    if (acomp.registro_pedagogico) {
      setFormPedagogico({ ...acomp.registro_pedagogico });
    } else {
      setFormPedagogico({
        objetivos: '',
        conteudos: '',
        metodologias: '',
        recursos_estrategias: '',
        procedimentos_avaliacao: '',
        parecer_pedagogico: '',
      });
    }
  };

  const handleSalvarRegistro = async (e) => {
    e.preventDefault();
    try {
      await api.post('/registros-pedagogicos/', {
        acompanhamento: selecionado.id,
        ...formPedagogico,
      });
      setAlert({ type: 'success', text: 'Informações pedagógicas salvas com sucesso!' });
      setSelecionado(null);
      carregarAcompanhamentos(page);
    } catch (err) {
      const erros = err.response?.data;
      const detalhe = erros ? Object.values(erros).flat().join(' ') : 'Erro ao salvar registro pedagógico.';
      setAlert({ type: 'error', text: detalhe });
    }
  };

  return (
    <div>
      <div className="card">
        <h2 className="card-title">Minhas Disciplinas com Acompanhamento PEI</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Semestre</th>
              <th>Disciplina</th>
              <th>Estudante</th>
              <th>Status do Registro</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {acompanhamentos.map((ac) => (
              <tr key={ac.id}>
                <td><strong>{ac.semestre}</strong></td>
                <td>{ac.disciplina_codigo} - {ac.disciplina_nome}</td>
                <td>{ac.estudante_nome} ({ac.estudante_matricula})</td>
                <td>
                  {ac.registro_pedagogico ? (
                    <span className="badge badge-success">Preenchido</span>
                  ) : (
                    <span className="badge badge-warning">Pendente</span>
                  )}
                </td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-primary" onClick={() => abrirFormulario(ac)}>
                    {ac.registro_pedagogico ? 'Editar Registro' : 'Registrar PEI'}
                  </button>
                  <button className="btn btn-outline" onClick={() => onSelectPei(ac.pei_geral)}>
                    Ver PEI Geral
                  </button>
                </td>
              </tr>
            ))}
            {acompanhamentos.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: '#6c757d' }}>
                  Nenhuma disciplina vinculada ao seu usuário no momento.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pagination count={count} page={page} onPageChange={setPage} />
      </div>

      {selecionado && (
        <div className="card">
          <h2 className="card-title">
            Registro Pedagógico — {selecionado.disciplina_nome} ({selecionado.semestre}) | Estudante: {selecionado.estudante_nome}
          </h2>
          <form onSubmit={handleSalvarRegistro}>
            <div className="grid-2">
              <div className="form-group">
                <label>Objetivos *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={formPedagogico.objetivos}
                  onChange={(e) => setFormPedagogico({ ...formPedagogico, objetivos: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Conteúdos *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={formPedagogico.conteudos}
                  onChange={(e) => setFormPedagogico({ ...formPedagogico, conteudos: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Metodologias *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={formPedagogico.metodologias}
                  onChange={(e) => setFormPedagogico({ ...formPedagogico, metodologias: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Recursos e Estratégias de Ensino *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={formPedagogico.recursos_estrategias}
                  onChange={(e) => setFormPedagogico({ ...formPedagogico, recursos_estrategias: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Procedimentos de Avaliação *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={formPedagogico.procedimentos_avaliacao}
                  onChange={(e) => setFormPedagogico({ ...formPedagogico, procedimentos_avaliacao: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Parecer Pedagógico *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={formPedagogico.parecer_pedagogico}
                  onChange={(e) => setFormPedagogico({ ...formPedagogico, parecer_pedagogico: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary">
                Salvar Informações Pedagógicas
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setSelecionado(null)}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}