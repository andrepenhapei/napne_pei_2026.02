from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Usuario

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
