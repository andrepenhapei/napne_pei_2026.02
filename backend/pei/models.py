from django.db import models
from django.contrib.auth.models import AbstractUser


class Usuario(AbstractUser):
    class Perfil(models.TextChoices):
        NAPNE = 'NAPNE', 'Profissional do NAPNE'
        PROFESSOR = 'PROFESSOR', 'Professor'

    email = models.EmailField(unique=True)
    perfil = models.CharField(
        max_length=15,
        choices=Perfil.choices,
        default=Perfil.PROFESSOR
    )
    siape = models.CharField(max_length=20, blank=True, null=True)
    area = models.CharField(max_length=150, blank=True, default='')

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    def __str__(self):
        return f"{self.get_full_name() or self.email} ({self.get_perfil_display()})"


class Curso(models.Model):
    nome = models.CharField(max_length=150)
    codigo = models.CharField(max_length=20, unique=True)

    def __str__(self):
        return f"{self.codigo} - {self.nome}"


class Disciplina(models.Model):
    nome = models.CharField(max_length=150)
    codigo = models.CharField(max_length=20, unique=True)
    curso = models.ForeignKey(Curso, on_delete=models.CASCADE, related_name='disciplinas')

    def __str__(self):
        return f"{self.codigo} - {self.nome}"


class Estudante(models.Model):
    nome = models.CharField(max_length=150)
    matricula = models.CharField(max_length=30, unique=True)
    curso = models.ForeignKey(Curso, on_delete=models.PROTECT, related_name='estudantes')
    email = models.EmailField(blank=True)
    ingresso = models.CharField(max_length=20, blank=True, default='')

    def __str__(self):
        return f"{self.nome} ({self.matricula})"


class PEIGeral(models.Model):
    estudante = models.OneToOneField(Estudante, on_delete=models.CASCADE, related_name='pei_geral')
    necessidade_especifica = models.TextField(verbose_name="Necessidade Educacional Específica")
    historico_academico = models.TextField(verbose_name="Histórico e Contexto")
    potencialidades = models.TextField(verbose_name="Potencialidades e Habilidades")
    barreiras_identificadas = models.TextField(verbose_name="Barreiras Identificadas")
    orientacoes_gerais_napne = models.TextField(verbose_name="Orientações Gerais do NAPNE")
    criado_por = models.ForeignKey(
        Usuario, on_delete=models.PROTECT, related_name='peis_criados'
    )
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-atualizado_em']

    def __str__(self):
        return f"PEI Geral - {self.estudante.nome}"


class AcompanhamentoSemestral(models.Model):
    pei_geral = models.ForeignKey(
        PEIGeral, on_delete=models.CASCADE, related_name='acompanhamentos'
    )
    semestre = models.CharField(max_length=10, help_text="Ex: 2026/2")
    disciplina = models.ForeignKey(Disciplina, on_delete=models.PROTECT)
    professor = models.ForeignKey(
        Usuario,
        on_delete=models.PROTECT,
        limit_choices_to={'perfil': Usuario.Perfil.PROFESSOR},
        related_name='acompanhamentos_docente'
    )
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('pei_geral', 'semestre', 'disciplina')
        ordering = ['-semestre', 'disciplina__nome']

    def __str__(self):
        return f"{self.semestre} - {self.disciplina.nome} ({self.pei_geral.estudante.nome})"


class RegistroPedagogico(models.Model):
    acompanhamento = models.OneToOneField(
        AcompanhamentoSemestral,
        on_delete=models.CASCADE,
        related_name='registro_pedagogico'
    )
    objetivos = models.TextField(verbose_name="Objetivos de Aprendizagem Adaptados")
    conteudos = models.TextField(verbose_name="Conteúdos Programáticos")
    metodologias = models.TextField(verbose_name="Metodologias")
    recursos_estrategias = models.TextField(verbose_name="Recursos e Estratégias de Ensino")
    procedimentos_avaliacao = models.TextField(verbose_name="Procedimentos de Avaliação")
    parecer_pedagogico = models.TextField(verbose_name="Parecer Descritivo / Acompanhamento")
    atualizado_em = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Registro Pedagógico - {self.acompanhamento}"