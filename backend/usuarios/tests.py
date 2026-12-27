from django.test import TestCase
from django.urls import reverse


class LoginTests(TestCase):
    def test_home_redirects_to_react_frontend(self):
        response = self.client.get(reverse('home'))

        self.assertRedirects(
            response,
            'http://127.0.0.1:5173',
            fetch_redirect_response=False,
        )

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
