from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Disciplina, Usuario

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
