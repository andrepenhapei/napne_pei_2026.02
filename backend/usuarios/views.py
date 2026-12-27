from django.conf import settings
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from .decorators import napne_required, professor_required

def home(request):
    if request.user.is_authenticated:
        return redirect('redirecionar')
    return redirect(settings.FRONTEND_URL)

@login_required
def redirecionar_apos_login(request):
    user = request.user
    if user.is_napne() or user.is_superuser:
        return redirect(f'{settings.FRONTEND_URL}/napne')
    if user.is_professor():
        return redirect(f'{settings.FRONTEND_URL}/professor')
    return redirect(f'{settings.FRONTEND_URL}/?status=pendente')


def api_sessao(request):
    if not request.user.is_authenticated:
        return JsonResponse({'authenticated': False}, status=401)

    user = request.user
    role = 'NAPNE' if user.is_superuser else user.tipo
    return JsonResponse({
        'authenticated': True,
        'name': user.get_full_name() or user.email or user.username,
        'email': user.email,
        'role': role,
        'role_label': user.get_tipo_display(),
    })


def _api_painel(request, role):
    if not request.user.is_authenticated:
        return JsonResponse({'detail': 'Autenticação necessária.'}, status=401)
    if not request.user.is_superuser and request.user.tipo != role:
        return JsonResponse({'detail': 'Acesso não autorizado.'}, status=403)

    return JsonResponse({
        'name': request.user.get_full_name() or request.user.email or request.user.username,
        'email': request.user.email,
    })


def api_painel_napne(request):
    return _api_painel(request, 'NAPNE')


def api_painel_professor(request):
    return _api_painel(request, 'PROFESSOR')

@napne_required
def painel_napne(request):
    return render(request, 'usuarios/painel_napne.html')

@professor_required
def painel_professor(request):
    return render(request, 'usuarios/painel_professor.html')
