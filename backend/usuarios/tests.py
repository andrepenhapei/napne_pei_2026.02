from django.test import TestCase, override_settings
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

    def test_napne_can_register_consult_and_update_general_pei(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username='napne-pei',
            email='napne.pei@example.com',
            password='test-password',
            tipo='NAPNE',
        )
        self.client.force_login(user)

        create_response = self.client.post(
            reverse('api_estudantes_pei'),
            data={
                'nome': 'Maria Silva',
                'matricula': '2026001',
                'curso': 'Informática',
                'turno': 'Manhã',
                'necessidades_especificas': 'Apoio visual',
            },
            content_type='application/json',
        )
        self.assertEqual(create_response.status_code, 201)
        estudante_id = create_response.json()['estudante']['id']

        pei_response = self.client.post(
            reverse('api_pei_geral', args=[estudante_id]),
            data={
                'data_criacao': '2026-12-29',
                'diagnostico_institucional': 'Laudo institucional registrado',
                'historico_pedagogico': 'Estudante acompanha atividades com adaptações',
            },
            content_type='application/json',
        )
        self.assertEqual(pei_response.status_code, 201)

        consult_response = self.client.get(
            reverse('api_pei_geral', args=[estudante_id])
        )
        self.assertEqual(consult_response.status_code, 200)
        estudante = consult_response.json()['estudante']
        self.assertEqual(estudante['matricula'], '2026001')
        self.assertEqual(estudante['pei']['data_criacao'], '2026-12-29')

    def test_professor_cannot_register_general_pei(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username='professor-pei',
            email='professor.pei@example.com',
            password='test-password',
            tipo='PROFESSOR',
        )
        self.client.force_login(user)

        response = self.client.get(reverse('api_estudantes_pei'))

        self.assertEqual(response.status_code, 403)

    @override_settings(DEBUG=True)
    def test_demo_professor_login_links_existing_students_to_profile(self):
        from usuarios.models import Estudante

        Estudante.objects.create(nome='Aluno Local', matricula='LOCAL2026')

        response = self.client.get(
            reverse('api_login_desenvolvimento'),
            {'role': 'PROFESSOR'},
        )

        self.assertEqual(response.status_code, 302)
        profile_response = self.client.get(reverse('api_estudantes_perfil'))
        self.assertEqual(profile_response.status_code, 200)
        self.assertTrue(profile_response.json()['estudantes'])

    def test_napne_can_view_longitudinal_profile(self):
        from django.contrib.auth import get_user_model
        from usuarios.models import AcompanhamentoSemestral, Disciplina, Estudante, PeiGeral

        napne = get_user_model().objects.create_user(
            username='napne-perfil', email='napne.perfil@example.com', tipo='NAPNE'
        )
        professor = get_user_model().objects.create_user(
            username='professor-perfil', email='professor.perfil@example.com', tipo='PROFESSOR'
        )
        estudante = Estudante.objects.create(nome='Lucas Silva Santos', matricula='20240192')
        PeiGeral.objects.create(
            estudante=estudante,
            data_criacao='2026-12-29',
            diagnostico_institucional='Diagnóstico institucional',
            historico_pedagogico='Histórico pedagógico',
            criado_por=napne,
        )
        disciplina = Disciplina.objects.create(nome='Programação Web II', professor=professor)
        AcompanhamentoSemestral.objects.create(
            estudante=estudante,
            periodo_letivo='2026/2',
            disciplina=disciplina,
            planejamento_pedagogico='Adaptações curriculares',
            parecer_desenvolvimento='Progresso observado',
            status='EM_ANDAMENTO',
        )

        self.client.force_login(napne)
        response = self.client.get(reverse('api_perfil_longitudinal', args=[estudante.id]))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['estudante']['nome'], 'Lucas Silva Santos')
        self.assertEqual(response.json()['acompanhamentos'][0]['disciplina'], 'Programação Web II')

    def test_professor_only_sees_assigned_longitudinal_records(self):
        from django.contrib.auth import get_user_model
        from usuarios.models import AcompanhamentoSemestral, Disciplina, Estudante

        professor = get_user_model().objects.create_user(
            username='prof-responsavel', email='prof.responsavel@example.com', tipo='PROFESSOR'
        )
        outro = get_user_model().objects.create_user(
            username='outro-professor', email='outro.professor@example.com', tipo='PROFESSOR'
        )
        estudante = Estudante.objects.create(nome='Aluno Teste', matricula='20249999')
        disciplina_propria = Disciplina.objects.create(nome='Disciplina Própria', professor=professor)
        disciplina_outra = Disciplina.objects.create(nome='Disciplina Outra', professor=outro)
        AcompanhamentoSemestral.objects.create(estudante=estudante, periodo_letivo='2026/2', disciplina=disciplina_propria)
        AcompanhamentoSemestral.objects.create(estudante=estudante, periodo_letivo='2026/2', disciplina=disciplina_outra)

        self.client.force_login(professor)
        response = self.client.get(reverse('api_perfil_longitudinal', args=[estudante.id]))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()['acompanhamentos']), 1)
        self.assertEqual(response.json()['acompanhamentos'][0]['disciplina'], 'Disciplina Própria')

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
