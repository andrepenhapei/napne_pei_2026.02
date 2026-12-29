import { useEffect, useState } from 'react';

const GOOGLE_LOGIN_URL = '/accounts/google/login/';

const pathsByRole = {
  NAPNE: '/napne',
  PROFESSOR: '/professor',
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

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="brand-name">NAPNE · IFRS</p>
          <h1>{title}</h1>
        </div>
        <a className="logout-link" href="/accounts/logout/">Sair</a>
      </header>
      <section className="dashboard-card">
        <p>Bem-vindo(a), <strong>{result.data.name}</strong>.</p>
        <p>{result.data.email}</p>
        <p><strong>Escopo de acesso:</strong> {result.data.scope}</p>
        {role === 'PROFESSOR' && (
          <p>Este perfil permite visualizar e editar apenas as disciplinas atribuídas ao seu usuário.</p>
        )}
        {result.data.disciplinas?.length > 0 && (
          <p><strong>Disciplinas:</strong> {result.data.disciplinas.map((disciplina) => disciplina.nome).join(', ')}</p>
        )}
      </section>
    </main>
  );
}

export default function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const requestedRole = pathname === '/napne'
    ? 'NAPNE'
    : pathname === '/professor'
      ? 'PROFESSOR'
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

  const destination = pathsByRole[role];
  if (!destination) {
    return <main className="status-page">Seu perfil não possui um painel configurado.</main>;
  }
  if (!requestedRole) {
    window.location.replace(destination);
    return <main className="status-page" role="status">Abrindo seu painel...</main>;
  }
  if (requestedRole !== role) {
    window.location.replace(destination);
    return <main className="status-page" role="status">Redirecionando para seu painel...</main>;
  }

  return <Dashboard role={role} />;
}
