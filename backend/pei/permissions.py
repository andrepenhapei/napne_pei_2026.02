from rest_framework.permissions import BasePermission, SAFE_METHODS
from .models import Usuario


class IsNapne(BasePermission):
    message = "Acesso restrito aos profissionais do NAPNE."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.perfil == Usuario.Perfil.NAPNE
        )


class IsNapneOrReadOnly(BasePermission):
    message = "Somente profissionais do NAPNE podem criar ou editar este registro."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return request.user.perfil == Usuario.Perfil.NAPNE


class IsProfessorResponsavelOrNapneReadOnly(BasePermission):
    message = "Apenas o professor responsável pela disciplina pode registrar informações pedagógicas."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return (
                request.user.perfil == Usuario.Perfil.NAPNE
                or obj.acompanhamento.professor_id == request.user.id
            )
        return (
            request.user.perfil == Usuario.Perfil.PROFESSOR
            and obj.acompanhamento.professor_id == request.user.id
        )