from django.contrib.auth.models import AbstractUser
from django.db import models

class Usuario(AbstractUser):
    class TipoUsuario(models.TextChoices):
        NAPNE = 'NAPNE', 'Profissional do NAPNE'
        PROFESSOR = 'PROFESSOR', 'Professor'
        PENDENTE = 'PENDENTE', 'Aguardando Aprovação'

    tipo = models.CharField(
        max_length=15,
        choices=TipoUsuario.choices,
        default=TipoUsuario.PENDENTE,
        verbose_name='Perfil de Acesso'
    )

    def perfil_efetivo(self):
        if self.is_superuser:
            return self.TipoUsuario.NAPNE
        return self.tipo

    def is_napne(self):
        return self.perfil_efetivo() == self.TipoUsuario.NAPNE

    def is_professor(self):
        return self.tipo == self.TipoUsuario.PROFESSOR

    def __str__(self):
        return f"{self.email or self.username} ({self.get_tipo_display()})"


class Disciplina(models.Model):
    nome = models.CharField(max_length=150)
    professor = models.ForeignKey(
        Usuario,
        on_delete=models.CASCADE,
        related_name='disciplinas',
        limit_choices_to={'tipo': Usuario.TipoUsuario.PROFESSOR},
    )

    class Meta:
        ordering = ('nome',)

    def __str__(self):
        return self.nome
