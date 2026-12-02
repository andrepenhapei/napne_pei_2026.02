from django.core.management.base import BaseCommand
from pei.models import Usuario, Curso, Disciplina, Estudante


class Command(BaseCommand):
    help = "Popula o banco de dados com dados fictícios iniciais para o MVP do PEI IFRS."

    def handle(self, *args, **kwargs):
        napne, _ = Usuario.objects.get_or_create(
            email="napne.restinga@ifrs.edu.br",
            defaults={
                "username": "napne.restinga@ifrs.edu.br",
                "first_name": "Coordenação",
                "last_name": "NAPNE",
                "perfil": Usuario.Perfil.NAPNE,
                "siape": "1020304",
            },
        )

        prof1, _ = Usuario.objects.get_or_create(
            email="prof.silva@ifrs.edu.br",
            defaults={
                "username": "prof.silva@ifrs.edu.br",
                "first_name": "Carlos",
                "last_name": "Silva",
                "perfil": Usuario.Perfil.PROFESSOR,
                "siape": "2030405",
            },
        )

        prof2, _ = Usuario.objects.get_or_create(
            email="prof.souza@ifrs.edu.br",
            defaults={
                "username": "prof.souza@ifrs.edu.br",
                "first_name": "Mariana",
                "last_name": "Souza",
                "perfil": Usuario.Perfil.PROFESSOR,
                "siape": "3040506",
            },
        )

        curso, _ = Curso.objects.get_or_create(
            codigo="ADS",
            defaults={"nome": "Tecnologia em Análise e Desenvolvimento de Sistemas"},
        )

        Disciplina.objects.get_or_create(
            codigo="ADS101", defaults={"nome": "Programação I", "curso": curso}
        )
        Disciplina.objects.get_or_create(
            codigo="ADS102", defaults={"nome": "Banco de Dados I", "curso": curso}
        )
        Disciplina.objects.get_or_create(
            codigo="ADS103", defaults={"nome": "Engenharia de Software", "curso": curso}
        )

        Estudante.objects.get_or_create(
            matricula="202600101",
            defaults={
                "nome": "Lucas Mendes Oliveira",
                "curso": curso,
                "email": "lucas.oliveira@aluno.ifrs.edu.br",
            },
        )
        Estudante.objects.get_or_create(
            matricula="202600102",
            defaults={
                "nome": "Beatriz Costa Ferreira",
                "curso": curso,
                "email": "beatriz.ferreira@aluno.ifrs.edu.br",
            },
        )

        self.stdout.write(self.style.SUCCESS("Dados iniciais do MVP carregados com sucesso!"))