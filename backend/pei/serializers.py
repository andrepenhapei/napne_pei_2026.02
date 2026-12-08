from rest_framework import serializers
from .models import (
    Usuario, Curso, Disciplina, Estudante,
    PEIGeral, AcompanhamentoSemestral, RegistroPedagogico
)


class UsuarioSerializer(serializers.ModelSerializer):
    perfil_display = serializers.CharField(source='get_perfil_display', read_only=True)
    nome_completo = serializers.SerializerMethodField()

    class Meta:
        model = Usuario
        fields = ['id', 'email', 'nome_completo', 'perfil', 'perfil_display', 'siape']

    def get_nome_completo(self, obj):
        return obj.get_full_name() or obj.email


class CursoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Curso
        fields = ['id', 'codigo', 'nome']


class DisciplinaSerializer(serializers.ModelSerializer):
    curso_nome = serializers.CharField(source='curso.nome', read_only=True)

    class Meta:
        model = Disciplina
        fields = ['id', 'codigo', 'nome', 'curso', 'curso_nome']


class EstudanteSerializer(serializers.ModelSerializer):
    curso_nome = serializers.CharField(source='curso.nome', read_only=True)

    class Meta:
        model = Estudante
        fields = ['id', 'nome', 'matricula', 'curso', 'curso_nome', 'email', 'ingresso']


class RegistroPedagogicoSerializer(serializers.ModelSerializer):
    class Meta:
        model = RegistroPedagogico
        fields = [
            'id', 'acompanhamento', 'objetivos', 'conteudos',
            'metodologias', 'recursos_estrategias',
            'procedimentos_avaliacao', 'parecer_pedagogico', 'atualizado_em'
        ]
        read_only_fields = ['id', 'atualizado_em']

    def validate(self, attrs):
        campos_obrigatorios = [
            'objetivos', 'conteudos', 'metodologias',
            'recursos_estrategias', 'procedimentos_avaliacao', 'parecer_pedagogico'
        ]
        for campo in campos_obrigatorios:
            valor = attrs.get(campo)
            if valor is not None and len(valor.strip()) < 5:
                raise serializers.ValidationError({
                    campo: "Este campo deve conter uma descrição pedagógica válida (mínimo 5 caracteres)."
                })
        return attrs


class AcompanhamentoSemestralSerializer(serializers.ModelSerializer):
    disciplina_nome = serializers.CharField(source='disciplina.nome', read_only=True)
    disciplina_codigo = serializers.CharField(source='disciplina.codigo', read_only=True)
    professor_nome = serializers.SerializerMethodField()
    estudante_nome = serializers.CharField(source='pei_geral.estudante.nome', read_only=True)
    estudante_matricula = serializers.CharField(source='pei_geral.estudante.matricula', read_only=True)
    registro_pedagogico = RegistroPedagogicoSerializer(read_only=True)

    class Meta:
        model = AcompanhamentoSemestral
        fields = [
            'id', 'pei_geral', 'semestre', 'disciplina', 'disciplina_codigo',
            'disciplina_nome', 'professor', 'professor_nome',
            'estudante_nome', 'estudante_matricula', 'registro_pedagogico', 'criado_em'
        ]
        read_only_fields = ['id', 'criado_em']

    def get_professor_nome(self, obj):
        return obj.professor.get_full_name() or obj.professor.email

    def validate_professor(self, value):
        if value.perfil != Usuario.Perfil.PROFESSOR:
            raise serializers.ValidationError("O usuário selecionado deve possuir perfil de Professor.")
        return value

    def validate_semestre(self, value):
        import re
        if not re.match(r'^\d{4}/[12]$', value.strip()):
            raise serializers.ValidationError("Formato de semestre inválido. Utilize o padrão AAAA/1 ou AAAA/2 (ex: 2026/2).")
        return value.strip()


class PEIGeralSerializer(serializers.ModelSerializer):
    estudante_detalhes = EstudanteSerializer(source='estudante', read_only=True)
    criado_por_nome = serializers.SerializerMethodField()
    acompanhamentos = AcompanhamentoSemestralSerializer(many=True, read_only=True)

    class Meta:
        model = PEIGeral
        fields = [
            'id', 'estudante', 'estudante_detalhes',
            'necessidade_especifica', 'historico_academico',
            'potencialidades', 'barreiras_identificadas',
            'orientacoes_gerais_napne', 'criado_por', 'criado_por_nome',
            'criado_em', 'atualizado_em', 'acompanhamentos'
        ]
        read_only_fields = ['id', 'criado_por', 'criado_em', 'atualizado_em']

    def get_criado_por_nome(self, obj):
        return obj.criado_por.get_full_name() or obj.criado_por.email