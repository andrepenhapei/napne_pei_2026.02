from django.core.exceptions import PermissionDenied
from django.contrib.auth.decorators import login_required
from functools import wraps

def napne_required(view_func):
    @wraps(view_func)
    @login_required
    def _wrapped_view(request, *args, **kwargs):
        if request.user.is_napne():
            return view_func(request, *args, **kwargs)
        raise PermissionDenied("Acesso restrito a profissionais do NAPNE.")
    return _wrapped_view

def professor_required(view_func):
    @wraps(view_func)
    @login_required
    def _wrapped_view(request, *args, **kwargs):
        if request.user.is_professor():
            return view_func(request, *args, **kwargs)
        raise PermissionDenied("Acesso restrito a Professores.")
    return _wrapped_view
