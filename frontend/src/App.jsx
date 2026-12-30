import { useEffect, useState } from 'react';

const GOOGLE_LOGIN_URL = '/accounts/google/login/';

const pathsByRole = {
  NAPNE: '/napne',
  PROFESSOR: '/perfil',
};

async function getJson(url) {
  const response = await fetch(url, { credentials: 'include' });
  if (!response.ok) {
    throw Object.assign(new Error('Não foi possível carregar seus dados.'), {
      status: response.status,
    });
  }
  return response.json();
}

function getCookie(name) {
  const match = document.cookie
    .split('; ') 
    .find((cookie) => cookie.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
}

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCookie('csrftoken'),
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(data.detail || 'Não foi possível salvar.'), {
      status: response.status,
    });
  }
  return data;
}

function GoogleMark() {
  return (
    <svg className="google-icon" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.73 7.18l7.63 5.91c4.45-4.11 7.14-10.16 7.14-17.56z" />
      <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.63-5.91c-2.12 1.42-4.84 2.26-8.27 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function LoginPage({ pending = false }) {
  return (
    <main className="login-layout">
      <aside className="institution">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">N</div>
          <div>
            <p className="brand-name">NAPNE · IFRS</p>
            <p className="brand-subtitle">Instituto Federal do Rio Grande do Sul</p>
          </div>
        </div>

        <section className="intro">
          <span className="eyebrow">ACESSO RESTRITO · PEI</span>
          <h1>Sistema de Gestão de PEI</h1>
          <p>
            Núcleo de Atendimento às Pessoas com Necessidades Educacionais
            Específicas — Campus Restinga.
          </p>
        </section>

        <section className="roles" aria-label="Perfis de acesso">
          <h2>Acesso seguro por perfil</h2>
          <div className="role"><span aria-hidden="true">●</span> Profissional do NAPNE</div>
          <div className="role"><span aria-hidden="true">●</span> Professor (docente)</div>
        </section>
      </aside>

      <section className="login-area">
        <div className="login-card">
          <h2>{pending ? 'Aguardando aprovação' : 'Entrar no sistema'}</h2>
          <p className="description">
            {pending
              ? 'Sua conta foi autenticada, mas ainda não tem um perfil de acesso.'
              : 'Use seu e-mail institucional do Google para autenticar.'}
          </p>

          {pending ? (
            <>
              <div className="notice" role="status">
                Solicite ao administrador do NAPNE a liberação do seu perfil.
              </div>
              <p><a className="logout-link" href="/accounts/logout/">Sair</a></p>
            </>
          ) : (
            <>
              <a className="google-button" href={GOOGLE_LOGIN_URL}>
                <GoogleMark />
                Continuar com o Google
              </a>
              {['localhost', '127.0.0.1'].includes(window.location.hostname) && (
                <div className="dev-profile-links">
                  <p>Testar perfis localmente</p>
                  <a className="profile-button" href="/api/login-desenvolvimento/?role=NAPNE">
                    Entrar como NAPNE
                  </a>
                  <a className="profile-button" href="/api/login-desenvolvimento/?role=PROFESSOR">
                    Entrar como Professor
                  </a>
                </div>
              )}
            </>
          )}

          {!pending && (
            <>
              <div className="divider">ACESSO POR CONTA INSTITUCIONAL</div>
              <p className="role-note">
                O painel é definido pelo perfil
                <strong> cadastrado pelo administrador</strong>. Não é possível
                escolher ou alterar o próprio nível de acesso.
              </p>
            </>
          )}

          <p className="support">
            Problemas para acessar? Procure o suporte técnico:<br />
            <a href="mailto:napne@restinga.ifrs.edu.br">
              NITP / NAPNE · napne@restinga.ifrs.edu.br
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}

function PeiGeralForm() {
  const emptyForm = {
    estudanteId: '',
    nome: '',
    matricula: '',
    curso: '',
    turno: '',
    necessidades_especificas: '',
    data_criacao: '',
    diagnostico_institucional: '',
    historico_pedagogico: '',
  };
  const [estudantes, setEstudantes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [novoEstudante, setNovoEstudante] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getJson('/api/napne/estudantes/')
      .then((data) => active && setEstudantes(data.estudantes))
      .catch(() => active && setFeedback('Não foi possível carregar os estudantes.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function selecionarEstudante(event) {
    const id = event.target.value;
    if (!id) {
      setForm(emptyForm);
      setNovoEstudante(false);
      return;
    }

    const estudante = estudantes.find((item) => String(item.id) === id);
    if (!estudante) return;

    setNovoEstudante(false);
    setFeedback('');
    setForm({
      estudanteId: String(estudante.id),
      nome: estudante.nome,
      matricula: estudante.matricula,
      curso: estudante.curso,
      turno: estudante.turno,
      necessidades_especificas: estudante.necessidades_especificas,
      data_criacao: estudante.pei?.data_criacao || '',
      diagnostico_institucional: estudante.pei?.diagnostico_institucional || '',
      historico_pedagogico: estudante.pei?.historico_pedagogico || '',
    });
  }

  async function salvar(event) {
    event.preventDefault();
    setFeedback('');

    try {
      let estudante = estudantes.find((item) => String(item.id) === form.estudanteId);
      if (!form.estudanteId) {
        const created = await postJson('/api/napne/estudantes/', {
          nome: form.nome,
          matricula: form.matricula,
          curso: form.curso,
          turno: form.turno,
          necessidades_especificas: form.necessidades_especificas,
        });
        estudante = created.estudante;
      }

      const saved = await postJson(`/api/napne/pei/${estudante.id}/`, {
        data_criacao: form.data_criacao,
        curso: form.curso,
        turno: form.turno,
        necessidades_especificas: form.necessidades_especificas,
        diagnostico_institucional: form.diagnostico_institucional,
        historico_pedagogico: form.historico_pedagogico,
      });

      setEstudantes((current) => {
        const others = current.filter((item) => item.id !== saved.estudante.id);
        return [...others, saved.estudante].sort((a, b) => a.nome.localeCompare(b.nome));
      });
      setForm((current) => ({ ...current, estudanteId: String(saved.estudante.id) }));
      setNovoEstudante(false);
      setFeedback('PEI Geral salvo com sucesso.');
    } catch (error) {
      setFeedback(error.message);
    }
  }

  function cancelar() {
    setForm(emptyForm);
    setNovoEstudante(false);
    setFeedback('');
  }

  return (
    <section className="pei-layout">
      <nav className="breadcrumb" aria-label="Navegação">
        <span>PEIs</span><span aria-hidden="true">›</span><strong>Novo PEI Geral</strong>
      </nav>

      <form className="pei-card" onSubmit={salvar}>
        <section className="pei-section">
          <h2>1. Dados do Estudante</h2>
          <div className="student-select-row">
            <select
              className="field full-field"
              aria-label="Selecionar estudante"
              value={novoEstudante ? '' : form.estudanteId}
              onChange={selecionarEstudante}
              disabled={novoEstudante}
            >
              <option value="">Selecionar Estudante (Nome / Matrícula)</option>
              {estudantes.map((estudante) => (
                <option key={estudante.id} value={estudante.id}>
                  {estudante.nome} / {estudante.matricula}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="new-student-button"
              onClick={() => {
                setNovoEstudante(true);
                setForm(emptyForm);
                setFeedback('');
              }}
            >Novo estudante</button>
          </div>

          {novoEstudante && (
            <div className="form-grid new-student-grid">
              <label>Nome do estudante
                <input className="field" name="nome" value={form.nome} onChange={updateField} required />
              </label>
              <label>Matrícula
                <input className="field" name="matricula" value={form.matricula} onChange={updateField} required />
              </label>
            </div>
          )}

          <div className="form-grid">
            <label>Curso
              <input className="field" name="curso" placeholder="Curso" value={form.curso} onChange={updateField} />
            </label>
            <label>Turno
              <input className="field" name="turno" placeholder="Turno" value={form.turno} onChange={updateField} />
            </label>
          </div>
          <label>Necessidades Específicas
            <textarea
              className="field"
              name="necessidades_especificas"
              value={form.necessidades_especificas}
              onChange={updateField}
            />
          </label>
        </section>

        <section className="pei-section pei-general">
          <h2>2. Informações do PEI Geral</h2>
          <label className="date-label">Data de Criação
            <input
              className="field date-field"
              type="date"
              name="data_criacao"
              value={form.data_criacao}
              onChange={updateField}
              required
            />
          </label>
          <label>Diagnóstico Institucional
            <textarea
              className="field"
              name="diagnostico_institucional"
              value={form.diagnostico_institucional}
              onChange={updateField}
            />
          </label>
          <label>Histórico Pedagógico
            <textarea
              className="field"
              name="historico_pedagogico"
              value={form.historico_pedagogico}
              onChange={updateField}
            />
          </label>
        </section>

        {feedback && <p className="pei-feedback" role="status">{feedback}</p>}

        <footer className="pei-actions">
          <button type="button" className="cancel-button" onClick={cancelar}>Cancelar</button>
          <button type="submit" className="save-button" disabled={loading || (!novoEstudante && !form.estudanteId)}>
            Salvar PEI Geral
          </button>
        </footer>
      </form>
    </section>
  );
}

function PerfilLongitudinal({ role }) {
  const [estudantes, setEstudantes] = useState([]);
  const [estudanteId, setEstudanteId] = useState('');
  const [perfil, setPerfil] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let active = true;
    getJson('/api/perfil-longitudinal/estudantes/')
      .then((data) => active && setEstudantes(data.estudantes))
      .catch((error) => active && setErro(error.message));
    return () => { active = false; };
  }, []);

  function selecionarEstudante(event) {
    const id = event.target.value;
    setEstudanteId(id);
    setPerfil(null);
    setErro('');
    if (!id) return;

    getJson(`/api/perfil-longitudinal/${id}/`)
      .then((data) => setPerfil(data))
      .catch((error) => setErro(error.message));
  }

  const estudante = perfil?.estudante;

  return (
    <main className="perfil-page">
      <header className="perfil-header">
        <p>IFRS · Campus Restinga | NAPNE · Gestão de PEI</p>
        <a className="perfil-user perfil-user-link" href="/accounts/logout/">Usuário {role === 'NAPNE' ? 'NAPNE' : 'Professor'} · Sair</a>
      </header>

      <div className="perfil-content">
        <h1>Detalhamento de PEI e Acompanhamento Semestral (Visão {role === 'NAPNE' ? 'NAPNE' : 'Professor'})</h1>

        <div className="perfil-selector">
          <label htmlFor="perfil-estudante">Estudante</label>
          <select id="perfil-estudante" value={estudanteId} onChange={selecionarEstudante}>
            <option value="">Selecione um estudante</option>
            {estudantes.map((item) => (
              <option key={item.id} value={item.id}>{item.nome} - {item.matricula}</option>
            ))}
          </select>
        </div>

        {erro && <p className="perfil-error" role="alert">{erro}</p>}

        {perfil && estudante && (
          <>
            <section className="perfil-panel">
              <h2>Informações Gerais do PEI</h2>
              <div className="perfil-info-grid">
                <div><strong>Estudante</strong><span>{estudante.nome}</span></div>
                <div><strong>Curso</strong><span>{estudante.curso || 'Não informado'}</span></div>
                <div><strong>Matrícula</strong><span>{estudante.matricula}</span></div>
              </div>
              <p><strong>Necessidades Específicas</strong><span>{estudante.necessidades_especificas || 'Não informadas'}</span></p>
              <p><strong>Diagnóstico Institucional</strong><span>{estudante.diagnostico_institucional || 'Não informado'}</span></p>
              <p><strong>Histórico Pedagógico</strong><span>{estudante.historico_pedagogico || 'Não informado'}</span></p>
            </section>

            <section className="perfil-panel">
              <h2>Acompanhamento Semestral</h2>
              <div className="periodo-row">
                <div><strong>Período Letivo</strong><span>{perfil.periodo_letivo || 'Não informado'}</span></div>
                <div><strong>Status</strong><span className="status-badge">{perfil.status_geral}</span></div>
              </div>

              <div className="perfil-table-wrap">
                <table className="perfil-table">
                  <thead>
                    <tr>
                      <th>Disciplina</th>
                      <th>Professor</th>
                      <th>Planejamento Pedagógico</th>
                      <th>Parecer de Desenvolvimento</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perfil.acompanhamentos.length > 0 ? perfil.acompanhamentos.map((item) => (
                      <tr key={item.id}>
                        <td>{item.disciplina}</td>
                        <td>{item.professor}</td>
                        <td>{item.planejamento_pedagogico || 'Não informado'}</td>
                        <td>{item.parecer_desenvolvimento || 'Não informado'}</td>
                        <td><span className={`table-status ${item.status.toLowerCase().replaceAll('_', '-')}`}>{item.status_label}</span></td>
                      </tr>
                    )) : (
                      <tr><td colSpan="5" className="empty-row">Nenhum acompanhamento registrado.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <footer className="perfil-actions">
          <button type="button" className="perfil-back" onClick={() => window.history.back()}>Voltar</button>
          {perfil && <button type="button" className="perfil-print" onClick={() => window.print()}>Baixar Documento Consolidado (PDF)</button>}
        </footer>
      </div>
    </main>
  );
}

function Dashboard({ role }) {
  const [result, setResult] = useState({ state: 'loading' });
  const endpoint = role === 'NAPNE' ? '/api/napne/' : '/api/professor/';
  const title = role === 'NAPNE' ? 'Painel do NAPNE' : 'Painel do Professor';

  useEffect(() => {
    let active = true;
    getJson(endpoint)
      .then((data) => {
        if (active) setResult({ state: 'ready', data });
      })
      .catch((error) => {
        if (active) setResult({ state: 'error', status: error.status });
      });
    return () => {
      active = false;
    };
  }, [endpoint]);

  if (result.state === 'loading') {
    return <main className="status-page" role="status">Carregando seu painel...</main>;
  }
  if (result.state === 'error') {
    const message = result.status === 401
      ? 'Sua sessão expirou. Entre novamente.'
      : result.status === 403
        ? 'Seu perfil não tem permissão para acessar este painel.'
        : 'Não foi possível carregar o painel. Tente novamente.';
    return (
      <main className="status-page">
        <h1>Acesso indisponível</h1>
        <p>{message}</p>
        <a className="google-button" href={GOOGLE_LOGIN_URL}>Voltar ao login</a>
      </main>
    );
  }

  if (window.location.pathname.replace(/\/+$/, '') === '/perfil') {
    return <PerfilLongitudinal role={role} />;
  }

  return (
    <main className={role === 'NAPNE' ? 'napne-dashboard' : 'dashboard'}>
      <header className="dashboard-header">
        <div>
          <p className="brand-name">IFRS · Campus Restinga | NAPNE · Gestão de PEI</p>
          {role === 'PROFESSOR' && <h1>{title}</h1>}
        </div>
        {role === 'NAPNE' && (
          <a className="home-link" href="/accounts/logout/">Página inicial</a>
        )}
        {role === 'PROFESSOR' && (
          <a className="logout-link" href="/accounts/logout/">Sair</a>
        )}
      </header>
      {role === 'NAPNE' ? (
        <>
          <div className="napne-profile-link">
            <a href="/perfil">Perfil longitudinal do estudante</a>
          </div>
          <PeiGeralForm />
        </>
      ) : (
        <section className="dashboard-card">
          <p>Bem-vindo(a), <strong>{result.data.name}</strong>.</p>
          <p>{result.data.email}</p>
          <p><strong>Escopo de acesso:</strong> {result.data.scope}</p>
          <p>Este perfil permite visualizar apenas os acompanhamentos das disciplinas atribuídas ao seu usuário.</p>
          {result.data.disciplinas?.length > 0 && (
            <p><strong>Disciplinas:</strong> {result.data.disciplinas.map((disciplina) => disciplina.nome).join(', ')}</p>
          )}
          <a className="google-button" href="/perfil">Perfil longitudinal do estudante</a>
        </section>
      )}
    </main>
  );
}

export default function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const requestedRole = pathname === '/napne'
    ? 'NAPNE'
    : pathname === '/professor'
      ? 'PROFESSOR'
      : pathname === '/perfil'
        ? 'PROFILE'
        : null;
  const [session, setSession] = useState({ state: 'loading' });

  useEffect(() => {
    let active = true;
    getJson('/api/sessao/')
      .then((data) => {
        if (active) setSession({ state: 'ready', data });
      })
      .catch((error) => {
        if (active) {
          setSession({ state: error.status === 401 ? 'anonymous' : 'error' });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (session.state === 'loading') {
    return <main className="status-page" role="status">Carregando...</main>;
  }
  if (session.state === 'error') {
    return <main className="status-page">Não foi possível verificar sua sessão. Atualize a página.</main>;
  }
  if (session.state === 'anonymous') {
    return <LoginPage />;
  }

  const { role } = session.data;
  if (role === 'PENDENTE') {
    return <LoginPage pending />;
  }

  if (role === 'PROFESSOR' && pathname === '/professor') {
    window.location.replace('/perfil');
    return <main className="status-page" role="status">Abrindo o perfil longitudinal...</main>;
  }

  const destination = pathsByRole[role];
  if (!destination) {
    return <main className="status-page">Seu perfil não possui um painel configurado.</main>;
  }
  if (!requestedRole) {
    return <Dashboard role={role} />;
  }
  if (requestedRole === 'PROFILE') {
    return <Dashboard role={role} />;
  }
  if (requestedRole !== role) {
    window.location.replace(destination);
    return <main className="status-page" role="status">Redirecionando para seu painel...</main>;
  }

  return <Dashboard role={role} />;
}
