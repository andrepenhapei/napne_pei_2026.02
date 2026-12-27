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

    def is_napne(self):
        return self.tipo == self.TipoUsuario.NAPNE

    def is_professor(self):
        return self.tipo == self.TipoUsuario.PROFESSOR

    def __str__(self):
        return f"{self.email or self.username} ({self.get_tipo_display()})"
