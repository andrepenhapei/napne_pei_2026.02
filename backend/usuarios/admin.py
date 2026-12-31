from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import (
    AcompanhamentoSemestral,
    Disciplina,
    Estudante,
    PeiGeral,
    Usuario,
)

@admin.register(Usuario)
class UsuarioAdmin(UserAdmin):
    list_display = ('username', 'email', 'first_name', 'tipo', 'is_staff')
    list_filter = ('tipo', 'is_staff', 'is_active')
    fieldsets = UserAdmin.fieldsets + (
        ('Controle de Acesso', {'fields': ('tipo',)}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Controle de Acesso', {'fields': ('tipo',)}),
    )


@admin.register(Disciplina)
class DisciplinaAdmin(admin.ModelAdmin):
    list_display = ('nome', 'professor')
    list_filter = ('professor',)
    search_fields = ('nome', 'professor__username', 'professor__email')


@admin.register(Estudante)
class EstudanteAdmin(admin.ModelAdmin):
    list_display = ('nome', 'matricula', 'curso', 'turno')
    search_fields = ('nome', 'matricula', 'curso')


@admin.register(PeiGeral)
class PeiGeralAdmin(admin.ModelAdmin):
    list_display = ('estudante', 'data_criacao', 'atualizado_em')
    search_fields = ('estudante__nome', 'estudante__matricula')


@admin.register(AcompanhamentoSemestral)
class AcompanhamentoSemestralAdmin(admin.ModelAdmin):
    list_display = ('estudante', 'periodo_letivo', 'disciplina', 'status')
    list_filter = ('periodo_letivo', 'status', 'disciplina')
    search_fields = ('estudante__nome', 'estudante__matricula', 'disciplina__nome')
