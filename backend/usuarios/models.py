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


class Estudante(models.Model):
    nome = models.CharField(max_length=150)
    matricula = models.CharField(max_length=30, unique=True)
    curso = models.CharField(max_length=150, blank=True)
    turno = models.CharField(max_length=100, blank=True)
    necessidades_especificas = models.TextField(blank=True)

    class Meta:
        ordering = ('nome', 'matricula')

    def __str__(self):
        return f'{self.nome} ({self.matricula})'


class PeiGeral(models.Model):
    estudante = models.OneToOneField(
        Estudante,
        on_delete=models.CASCADE,
        related_name='pei_geral',
    )
    data_criacao = models.DateField()
    diagnostico_institucional = models.TextField(blank=True)
    historico_pedagogico = models.TextField(blank=True)
    criado_por = models.ForeignKey(
        Usuario,
        on_delete=models.PROTECT,
        related_name='peis_gerais_criados',
    )
    atualizado_em = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'PEI Geral - {self.estudante.nome}'


class AcompanhamentoSemestral(models.Model):
    class Status(models.TextChoices):
        ATIVO = 'ATIVO', 'Ativo'
        CONCLUIDO = 'CONCLUIDO', 'Concluído'
        EM_ANDAMENTO = 'EM_ANDAMENTO', 'Em andamento'
        PENDENTE = 'PENDENTE', 'Pendente'

    estudante = models.ForeignKey(
        Estudante,
        on_delete=models.CASCADE,
        related_name='acompanhamentos',
    )
    periodo_letivo = models.CharField(max_length=20)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ATIVO,
    )
    disciplina = models.ForeignKey(
        Disciplina,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='acompanhamentos',
    )
    planejamento_pedagogico = models.TextField(blank=True)
    parecer_desenvolvimento = models.TextField(blank=True)

    class Meta:
        ordering = ('-periodo_letivo', 'disciplina__nome')

    def __str__(self):
        disciplina = self.disciplina.nome if self.disciplina else 'Sem disciplina'
        return f'{self.estudante.nome} - {disciplina} ({self.periodo_letivo})'
