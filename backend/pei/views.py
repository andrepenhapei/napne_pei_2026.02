from django.conf import settings
from django.shortcuts import get_object_or_404
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    AcompanhamentoSemestral,
    Curso,
    Disciplina,
    Estudante,
    PEIGeral,
    RegistroPedagogico,
    Usuario,
)
from .permissions import IsNapne, IsNapneOrReadOnly, IsProfessorResponsavelOrNapneReadOnly
from .serializers import (
    AcompanhamentoSemestralSerializer,
    CursoSerializer,
    DisciplinaSerializer,
    EstudanteSerializer,
    PEIGeralSerializer,
    RegistroPedagogicoSerializer,
    UsuarioSerializer,
)


def _auth_response(usuario, response_status=status.HTTP_200_OK):
    refresh = RefreshToken.for_user(usuario)
    return Response(
        {
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UsuarioSerializer(usuario).data,
        },
        status=response_status,
    )


class GoogleAuthView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        credential = request.data.get('credential')
        if not credential:
            return Response(
                {'detail': 'A credencial do Google é obrigatória.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not settings.GOOGLE_CLIENT_ID:
            return Response(
                {'detail': 'A autenticação Google não está configurada.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        try:
            claims = id_token.verify_oauth2_token(
                credential,
                google_requests.Request(),
                settings.GOOGLE_CLIENT_ID,
            )
        except ValueError:
            return Response(
                {'detail': 'Credencial Google inválida ou expirada.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        raw_email = claims.get('email')
        if not isinstance(raw_email, str) or claims.get('email_verified') is not True:
            return Response(
                {'detail': 'Utilize uma conta Google com e-mail verificado.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        email = raw_email.strip().lower()
        if not email.endswith('@ifrs.edu.br'):
            return Response(
                {'detail': 'Utilize uma conta institucional @ifrs.edu.br.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        usuario, criado = Usuario.objects.get_or_create(
            email=email,
            defaults={
                'username': email,
                'first_name': claims.get('given_name', ''),
                'last_name': claims.get('family_name', ''),
            },
        )
        if criado:
            usuario.set_unusable_password()
            usuario.save(update_fields=['password'])

        return _auth_response(usuario)


class DemoLoginView(APIView):
    permission_classes = [AllowAny]
    demo_emails = {
        'napne.restinga@ifrs.edu.br',
        'prof.silva@ifrs.edu.br',
        'prof.souza@ifrs.edu.br',
    }

    def post(self, request):
        if not settings.DEBUG:
            return Response(
                {'detail': 'O acesso de demonstração está disponível apenas em desenvolvimento.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        raw_email = request.data.get('email', '')
        if not isinstance(raw_email, str):
            return Response(
                {'detail': 'Informe um e-mail de demonstração válido.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        email = raw_email.strip().lower()
        if email not in self.demo_emails:
            return Response(
                {'detail': 'Conta de demonstração inválida.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        usuario = get_object_or_404(Usuario, email=email)
        return _auth_response(usuario)


class ProfessoresView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        professores = Usuario.objects.filter(perfil=Usuario.Perfil.PROFESSOR).order_by('first_name', 'last_name')
        return Response(UsuarioSerializer(professores, many=True).data)


class LoginProfessorView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '')
        password = request.data.get('password', '')

        if not isinstance(email, str) or not isinstance(password, str):
            return Response(
                {'detail': 'Informe o e-mail e a senha.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        usuario = Usuario.objects.filter(
            email=email.strip().lower(),
            perfil=Usuario.Perfil.PROFESSOR,
        ).first()
        if usuario is None or not usuario.check_password(password):
            return Response(
                {'detail': 'E-mail ou senha inválidos.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        return _auth_response(usuario)


class ProfessorCadastroView(APIView):
    permission_classes = [IsNapne]

    def post(self, request):
        email = str(request.data.get('email', '')).strip().lower()
        nome = str(request.data.get('nome', '')).strip()
        sobrenome = str(request.data.get('sobrenome', '')).strip()
        password = str(request.data.get('password', ''))
        siape = str(request.data.get('siape', '')).strip()

        if not email or not nome or not password:
            return Response(
                {'detail': 'Nome, e-mail e senha são obrigatórios.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if Usuario.objects.filter(email=email).exists():
            return Response(
                {'detail': 'Já existe um usuário cadastrado com este e-mail.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        usuario = Usuario(
            email=email,
            username=email,
            first_name=nome,
            last_name=sobrenome,
            perfil=Usuario.Perfil.PROFESSOR,
            siape=siape,
            area='',
        )
        usuario.set_password(password)
        usuario.save()
        return Response(UsuarioSerializer(usuario).data, status=status.HTTP_201_CREATED)


class DadosApoioView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        estudantes = EstudanteSerializer(
            Estudante.objects.select_related('curso').all(),
            many=True,
        ).data
        disciplinas = DisciplinaSerializer(
            Disciplina.objects.select_related('curso').all(),
            many=True,
        ).data
        professores = UsuarioSerializer(
            Usuario.objects.filter(perfil=Usuario.Perfil.PROFESSOR),
            many=True,
        ).data
        cursos = CursoSerializer(Curso.objects.all().order_by('nome'), many=True).data
        return Response(
            {
                'estudantes': estudantes,
                'disciplinas': disciplinas,
                'professores': professores,
                'cursos': cursos,
            }
        )


class CursoViewSet(viewsets.ModelViewSet):
    queryset = Curso.objects.all().order_by('nome')
    serializer_class = CursoSerializer
    permission_classes = [IsNapne]


class DisciplinaViewSet(viewsets.ModelViewSet):
    queryset = Disciplina.objects.select_related('curso').all().order_by('nome')
    serializer_class = DisciplinaSerializer
    permission_classes = [IsNapne]


class EstudanteViewSet(viewsets.ModelViewSet):
    queryset = Estudante.objects.select_related('curso').all().order_by('nome')
    serializer_class = EstudanteSerializer
    permission_classes = [IsNapne]


class PEIGeralViewSet(viewsets.ModelViewSet):
    serializer_class = PEIGeralSerializer
    permission_classes = [IsAuthenticated, IsNapneOrReadOnly]

    def get_queryset(self):
        queryset = PEIGeral.objects.select_related('estudante__curso', 'criado_por').prefetch_related(
            'acompanhamentos__disciplina',
            'acompanhamentos__professor',
            'acompanhamentos__registro_pedagogico',
        )
        if self.request.user.perfil != Usuario.Perfil.NAPNE:
            queryset = queryset.filter(
                acompanhamentos__professor=self.request.user
            ).distinct()
        return queryset

    def perform_create(self, serializer):
        serializer.save(criado_por=self.request.user)

    @action(detail=True, methods=['get'])
    def consolidado(self, request, pk=None):
        pei = self.get_object()
        serializer = self.get_serializer(pei)
        data = serializer.data
        semestre = request.query_params.get('semestre')
        if semestre:
            data['acompanhamentos'] = [
                acompanhamento
                for acompanhamento in data['acompanhamentos']
                if acompanhamento['semestre'] == semestre
            ]
        return Response(data)


class AcompanhamentoSemestralViewSet(viewsets.ModelViewSet):
    serializer_class = AcompanhamentoSemestralSerializer
    permission_classes = [IsAuthenticated, IsNapneOrReadOnly]

    def get_queryset(self):
        queryset = AcompanhamentoSemestral.objects.select_related(
            'pei_geral__estudante',
            'disciplina',
            'professor',
        ).prefetch_related('registro_pedagogico')
        if self.request.user.perfil != Usuario.Perfil.NAPNE:
            queryset = queryset.filter(professor=self.request.user)
        return queryset


class RegistroPedagogicoViewSet(viewsets.ModelViewSet):
    serializer_class = RegistroPedagogicoSerializer
    permission_classes = [IsAuthenticated, IsProfessorResponsavelOrNapneReadOnly]

    def get_queryset(self):
        queryset = RegistroPedagogico.objects.select_related(
            'acompanhamento__professor',
            'acompanhamento__disciplina',
            'acompanhamento__pei_geral__estudante',
        )
        if self.request.user.perfil != Usuario.Perfil.NAPNE:
            queryset = queryset.filter(acompanhamento__professor=self.request.user)
        return queryset

    def _ensure_responsible_professor(self, acompanhamento):
        if (
            self.request.user.perfil != Usuario.Perfil.PROFESSOR
            or acompanhamento.professor_id != self.request.user.id
        ):
            raise PermissionDenied(
                'Apenas o professor responsável pode registrar informações pedagógicas.'
            )

    def perform_create(self, serializer):
        acompanhamento = serializer.validated_data['acompanhamento']
        self._ensure_responsible_professor(acompanhamento)
        serializer.save()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        acompanhamento = serializer.validated_data['acompanhamento']
        self._ensure_responsible_professor(acompanhamento)

        registro_existente = RegistroPedagogico.objects.filter(
            acompanhamento=acompanhamento
        ).first()
        if registro_existente:
            serializer = self.get_serializer(
                registro_existente,
                data=request.data,
                partial=True,
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)

        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )
