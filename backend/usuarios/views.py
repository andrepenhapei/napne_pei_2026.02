from django.conf import settings
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib.auth import get_user_model, login
from .decorators import napne_required, professor_required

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
        return redirect(f'{settings.FRONTEND_URL}/professor')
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

    login(request, user, backend='django.contrib.auth.backends.ModelBackend')
    destination = '/napne' if role == 'NAPNE' else '/professor'
    return redirect(f'{settings.FRONTEND_URL}{destination}')

@napne_required
def painel_napne(request):
    return render(request, 'usuarios/painel_napne.html')

@professor_required
def painel_professor(request):
    return render(request, 'usuarios/painel_professor.html')
