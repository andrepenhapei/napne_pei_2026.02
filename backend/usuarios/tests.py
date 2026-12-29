from django.test import TestCase
from django.urls import reverse


class LoginTests(TestCase):
    def test_home_opens_authentication_template(self):
        response = self.client.get(reverse('home'))

        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'usuarios/template_autenticacao.html')

    def test_session_api_rejects_anonymous_users(self):
        response = self.client.get(reverse('api_sessao'))

        self.assertEqual(response.status_code, 401)

    def test_professor_cannot_access_napne_api(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username='professor',
            email='professor@example.com',
            password='test-password',
            tipo='PROFESSOR',
        )
        self.client.force_login(user)

        response = self.client.get(reverse('api_painel_napne'))

        self.assertEqual(response.status_code, 403)

    def test_napne_api_has_general_management_scope(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username='napne',
            email='napne@example.com',
            password='test-password',
            tipo='NAPNE',
        )
        self.client.force_login(user)

        response = self.client.get(reverse('api_painel_napne'))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['scope'], 'Gestão geral da estrutura do PEI')

    def test_professor_api_is_limited_to_assigned_subjects(self):
        from django.contrib.auth import get_user_model
        from usuarios.models import Disciplina

        user = get_user_model().objects.create_user(
            username='professor2',
            email='professor2@example.com',
            password='test-password',
            tipo='PROFESSOR',
        )
        Disciplina.objects.create(nome='Português', professor=user)

        outro = get_user_model().objects.create_user(
            username='outro-professor',
            email='outro@example.com',
            password='test-password',
            tipo='PROFESSOR',
        )
        Disciplina.objects.create(nome='Matemática', professor=outro)

        self.client.force_login(user)

        response = self.client.get(reverse('api_painel_professor'))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()['scope'],
            'Acesso às disciplinas atribuídas ao professor',
        )
        self.assertEqual(
            response.json()['disciplinas'],
            [{'id': response.json()['disciplinas'][0]['id'], 'nome': 'Português'}],
        )

    def test_napne_cannot_access_professor_api(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username='napne2',
            email='napne2@example.com',
            password='test-password',
            tipo='NAPNE',
        )
        self.client.force_login(user)

        response = self.client.get(reverse('api_painel_professor'))

        self.assertEqual(response.status_code, 403)

    def test_superuser_has_napne_effective_role(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_superuser(
            username='admin-napne',
            email='admin@example.com',
            password='test-password',
        )

        self.assertEqual(user.perfil_efetivo(), 'NAPNE')
        self.assertTrue(user.is_napne())

    def test_pending_user_cannot_access_role_apis(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username='pendente',
            email='pendente@example.com',
            password='test-password',
            tipo='PENDENTE',
        )
        self.client.force_login(user)

        napne_response = self.client.get(reverse('api_painel_napne'))
        professor_response = self.client.get(reverse('api_painel_professor'))

        self.assertEqual(napne_response.status_code, 403)
        self.assertEqual(professor_response.status_code, 403)
