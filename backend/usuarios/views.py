import json
from datetime import date

from django.conf import settings
from django.db import transaction
from django.views.decorators.csrf import ensure_csrf_cookie
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib.auth import get_user_model, login
from .decorators import napne_required, professor_required
from .models import AcompanhamentoSemestral, Estudante, PeiGeral

def home(request):
    if request.user.is_authenticated:
        return redirect('redirecionar')
    return render(request, 'usuarios/template_autenticacao.html', {'debug': settings.DEBUG})


def autenticar(request):
    if request.user.is_authenticated:
        return redirect('redirecionar')
    return render(request, 'usuarios/template_autenticacao.html', {'debug': settings.DEBUG})

@login_required
def redirecionar_apos_login(request):
    user = request.user
    if user.is_napne():
        return redirect(f'{settings.FRONTEND_URL}/napne')
    if user.is_professor():
        return redirect(f'{settings.FRONTEND_URL}/perfil')
    return redirect(f'{settings.FRONTEND_URL}/?status=pendente')


def api_sessao(request):
    if not request.user.is_authenticated:
        return JsonResponse({'authenticated': False}, status=401)

    user = request.user
    role = user.perfil_efetivo()
    return JsonResponse({
        'authenticated': True,
        'name': user.get_full_name() or user.email or user.username,
        'email': user.email,
        'role': role,
        'role_label': 'Profissional do NAPNE' if role == 'NAPNE' else (
            'Professor' if role == 'PROFESSOR' else 'Aguardando Aprovação'
        ),
    })


def _api_painel(request, role):
    if not request.user.is_authenticated:
        return JsonResponse({'detail': 'Autenticação necessária.'}, status=401)
    if request.user.perfil_efetivo() != role:
        return JsonResponse({'detail': 'Acesso não autorizado.'}, status=403)

    is_napne = role == 'NAPNE'
    if is_napne:
        disciplinas = request.user.__class__.objects.filter(
            disciplinas__isnull=False,
        ).values_list('disciplinas__id', 'disciplinas__nome').distinct()
        disciplinas_data = [
            {'id': disciplina_id, 'nome': nome}
            for disciplina_id, nome in disciplinas
        ]
    else:
        disciplinas_data = list(
            request.user.disciplinas.values('id', 'nome')
        )

    return JsonResponse({
        'name': request.user.get_full_name() or request.user.email or request.user.username,
        'email': request.user.email,
        'scope': 'Gestão geral da estrutura do PEI' if is_napne else 'Acesso às disciplinas atribuídas ao professor',
        'disciplinas': disciplinas_data,
        'permissions': (
            ['visualizar', 'criar', 'editar', 'gerenciar']
            if is_napne
            else ['visualizar', 'editar']
        ),
    })


def api_painel_napne(request):
    return _api_painel(request, 'NAPNE')


def api_painel_professor(request):
    return _api_painel(request, 'PROFESSOR')


def _napne_json(request):
    if not request.user.is_authenticated:
        return JsonResponse({'detail': 'Autenticação necessária.'}, status=401)
    if not request.user.is_napne():
        return JsonResponse({'detail': 'Acesso não autorizado.'}, status=403)
    return None


@ensure_csrf_cookie
def api_estudantes_pei(request):
    forbidden = _napne_json(request)
    if forbidden:
        return forbidden

    if request.method == 'POST':
        try:
            payload = json.loads(request.body or '{}')
        except json.JSONDecodeError:
            return JsonResponse({'detail': 'Dados inválidos.'}, status=400)

        nome = payload.get('nome', '').strip()
        matricula = payload.get('matricula', '').strip()
        if not nome or not matricula:
            return JsonResponse({'detail': 'Informe nome e matrícula.'}, status=400)

        estudante, created = Estudante.objects.get_or_create(
            matricula=matricula,
            defaults={
                'nome': nome,
                'curso': payload.get('curso', '').strip(),
                'turno': payload.get('turno', '').strip(),
                'necessidades_especificas': payload.get('necessidades_especificas', '').strip(),
            },
        )
        if not created:
            estudante.nome = nome
            estudante.curso = payload.get('curso', '').strip()
            estudante.turno = payload.get('turno', '').strip()
            estudante.necessidades_especificas = payload.get('necessidades_especificas', '').strip()
            estudante.save(update_fields=['nome', 'curso', 'turno', 'necessidades_especificas'])

        return JsonResponse({'estudante': _estudante_data(estudante)}, status=201 if created else 200)

    if request.method != 'GET':
        return JsonResponse({'detail': 'Método não permitido.'}, status=405)

    return JsonResponse({
        'estudantes': [_estudante_data(estudante) for estudante in Estudante.objects.all()]
    })


def _estudante_data(estudante):
    pei = getattr(estudante, 'pei_geral', None)
    return {
        'id': estudante.id,
        'nome': estudante.nome,
        'matricula': estudante.matricula,
        'curso': estudante.curso,
        'turno': estudante.turno,
        'necessidades_especificas': estudante.necessidades_especificas,
        'pei': None if pei is None else {
            'data_criacao': pei.data_criacao.isoformat(),
            'diagnostico_institucional': pei.diagnostico_institucional,
            'historico_pedagogico': pei.historico_pedagogico,
        },
    }


@ensure_csrf_cookie
def api_pei_geral(request, estudante_id):
    forbidden = _napne_json(request)
    if forbidden:
        return forbidden

    try:
        estudante = Estudante.objects.get(pk=estudante_id)
    except Estudante.DoesNotExist:
        return JsonResponse({'detail': 'Estudante não encontrado.'}, status=404)

    if request.method == 'GET':
        return JsonResponse({'estudante': _estudante_data(estudante)})

    if request.method != 'POST':
        return JsonResponse({'detail': 'Método não permitido.'}, status=405)

    try:
        payload = json.loads(request.body or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'detail': 'Dados inválidos.'}, status=400)

    data_criacao_texto = payload.get('data_criacao', '')
    if not data_criacao_texto:
        return JsonResponse({'detail': 'Informe a data de criação.'}, status=400)

    try:
        data_criacao = date.fromisoformat(data_criacao_texto)
    except (TypeError, ValueError):
        return JsonResponse({'detail': 'Data de criação inválida.'}, status=400)

    with transaction.atomic():
        estudante.curso = payload.get('curso', estudante.curso).strip()
        estudante.turno = payload.get('turno', estudante.turno).strip()
        estudante.necessidades_especificas = payload.get(
            'necessidades_especificas', estudante.necessidades_especificas
        ).strip()
        estudante.save(update_fields=['curso', 'turno', 'necessidades_especificas'])

        pei, created = PeiGeral.objects.update_or_create(
            estudante=estudante,
            defaults={
                'data_criacao': data_criacao,
                'diagnostico_institucional': payload.get('diagnostico_institucional', '').strip(),
                'historico_pedagogico': payload.get('historico_pedagogico', '').strip(),
                'criado_por': request.user,
            },
        )

    estudante.refresh_from_db()

    return JsonResponse({'estudante': _estudante_data(estudante)}, status=201 if created else 200)


def api_estudantes_perfil(request):
    if not request.user.is_authenticated:
        return JsonResponse({'detail': 'Autenticação necessária.'}, status=401)
    role = request.user.perfil_efetivo()
    if role not in ('NAPNE', 'PROFESSOR'):
        return JsonResponse({'detail': 'Acesso não autorizado.'}, status=403)

    estudantes = Estudante.objects.all()
    if role == 'PROFESSOR':
        estudantes = estudantes.filter(
            acompanhamentos__disciplina__professor=request.user,
        ).distinct()

    return JsonResponse({
        'estudantes': [
            {
                'id': estudante.id,
                'nome': estudante.nome,
                'matricula': estudante.matricula,
                'curso': estudante.curso,
            }
            for estudante in estudantes
        ]
    })


def api_perfil_longitudinal(request, estudante_id):
    if not request.user.is_authenticated:
        return JsonResponse({'detail': 'Autenticação necessária.'}, status=401)
    role = request.user.perfil_efetivo()
    if role not in ('NAPNE', 'PROFESSOR'):
        return JsonResponse({'detail': 'Acesso não autorizado.'}, status=403)

    try:
        estudante = Estudante.objects.select_related('pei_geral').get(pk=estudante_id)
    except Estudante.DoesNotExist:
        return JsonResponse({'detail': 'Estudante não encontrado.'}, status=404)

    acompanhamentos = estudante.acompanhamentos.select_related('disciplina', 'disciplina__professor')
    if role == 'PROFESSOR':
        acompanhamentos = acompanhamentos.filter(disciplina__professor=request.user)

    pei = getattr(estudante, 'pei_geral', None)
    periodos = set(acompanhamentos.values_list('periodo_letivo', flat=True))
    periodo_letivo = sorted(periodos, reverse=True)[0] if periodos else ''

    return JsonResponse({
        'estudante': {
            'id': estudante.id,
            'nome': estudante.nome,
            'matricula': estudante.matricula,
            'curso': estudante.curso,
            'turno': estudante.turno,
            'necessidades_especificas': estudante.necessidades_especificas,
            'diagnostico_institucional': pei.diagnostico_institucional if pei else '',
            'historico_pedagogico': pei.historico_pedagogico if pei else '',
        },
        'periodo_letivo': periodo_letivo,
        'acompanhamentos': [
            {
                'id': item.id,
                'disciplina': item.disciplina.nome if item.disciplina else 'Não informada',
                'professor': (
                    item.disciplina.professor.get_full_name()
                    or item.disciplina.professor.email
                    or item.disciplina.professor.username
                ) if item.disciplina else 'Não informado',
                'planejamento_pedagogico': item.planejamento_pedagogico,
                'parecer_desenvolvimento': item.parecer_desenvolvimento,
                'status': item.status,
                'status_label': item.get_status_display(),
            }
            for item in acompanhamentos
        ],
        'status_geral': 'Ativo' if acompanhamentos.exists() else 'Sem registros',
    })


def api_login_desenvolvimento(request):
    if not settings.DEBUG:
        return JsonResponse({'detail': 'Login de desenvolvimento indisponível.'}, status=404)

    role = request.GET.get('role')
    if role not in ('NAPNE', 'PROFESSOR'):
        return JsonResponse({'detail': 'Perfil inválido.'}, status=400)

    Usuario = get_user_model()
    if role == 'NAPNE':
        username = 'demo_napne'
        email = 'napne@restinga.ifrs.edu.br'
        name = 'Profissional NAPNE'
    else:
        username = 'demo_professor'
        email = 'professor@restinga.ifrs.edu.br'
        name = 'Professor de teste'

    user, _ = Usuario.objects.get_or_create(
        username=username,
        defaults={'email': email, 'first_name': name, 'tipo': role},
    )
    if user.tipo != role:
        user.tipo = role
        user.save(update_fields=['tipo'])

    if role == 'PROFESSOR':
        from .models import AcompanhamentoSemestral, Disciplina, Estudante

        disciplinas = (
            ('Programação Web II', 'Adequações curriculares inseridas'),
            ('Banco de Dados II', 'Adaptações de cronograma'),
        )
        for nome_disciplina, planejamento in disciplinas:
            disciplina, _ = Disciplina.objects.get_or_create(
                nome=nome_disciplina,
                professor=user,
            )
            for estudante in Estudante.objects.all():
                AcompanhamentoSemestral.objects.update_or_create(
                    estudante=estudante,
                    disciplina=disciplina,
                    periodo_letivo='2026/2',
                    defaults={
                        'planejamento_pedagogico': planejamento,
                        'parecer_desenvolvimento': 'Acompanhar o desenvolvimento e registrar avanços.',
                        'status': 'EM_ANDAMENTO',
                    },
                )

    login(request, user, backend='django.contrib.auth.backends.ModelBackend')
    destination = '/napne' if role == 'NAPNE' else '/perfil'
    return redirect(f'{settings.FRONTEND_URL}{destination}')

@napne_required
def painel_napne(request):
    return render(request, 'usuarios/painel_napne.html')

@professor_required
def painel_professor(request):
    return render(request, 'usuarios/painel_professor.html')
