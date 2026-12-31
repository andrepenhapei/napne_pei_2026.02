import json
from pathlib import Path

from django.contrib.sites.models import Site
from django.core.management.base import BaseCommand, CommandError

from allauth.socialaccount.models import SocialApp


class Command(BaseCommand):
    help = 'Configura o provedor Google OAuth a partir do arquivo JSON baixado.'

    def add_arguments(self, parser):
        parser.add_argument(
            'arquivo',
            type=str,
            help='Caminho para o arquivo JSON de credenciais do Google.',
        )
        parser.add_argument(
            '--dominio',
            default='127.0.0.1:8000',
            help='Dominio usado pelo servidor Django.',
        )

    def handle(self, *args, **options):
        arquivo = Path(options['arquivo'])
        if not arquivo.is_file():
            raise CommandError(f'Arquivo nao encontrado: {arquivo}')

        try:
            with arquivo.open('r', encoding='utf-8') as arquivo_json:
                dados = json.load(arquivo_json)['web']
        except (json.JSONDecodeError, KeyError, OSError) as erro:
            raise CommandError(f'Arquivo de credenciais invalido: {erro}')

        client_id = dados.get('client_id')
        client_secret = dados.get('client_secret')
        if not client_id or not client_secret:
            raise CommandError('O JSON deve conter client_id e client_secret.')

        dominio = options['dominio']
        site, _ = Site.objects.update_or_create(
            id=1,
            defaults={'domain': dominio, 'name': 'Sistema NAPNE'},
        )
        app, _ = SocialApp.objects.update_or_create(
            provider='google',
            defaults={
                'name': 'Google',
                'client_id': client_id,
                'secret': client_secret,
                'key': '',
            },
        )
        app.sites.set([site])

        self.stdout.write(self.style.SUCCESS(
            'Google OAuth configurado. A chave secreta foi salva apenas no banco de dados.'
        ))
