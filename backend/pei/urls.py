# backend/pei/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    GoogleAuthView, DemoLoginView, ProfessoresView, LoginProfessorView,
    ProfessorCadastroView, CursoViewSet, DisciplinaViewSet, EstudanteViewSet,
    DadosApoioView, PEIGeralViewSet, AcompanhamentoSemestralViewSet,
    RegistroPedagogicoViewSet
)

router = DefaultRouter()
router.register(r'peis', PEIGeralViewSet, basename='pei')
router.register(r'acompanhamentos', AcompanhamentoSemestralViewSet, basename='acompanhamento')
router.register(r'registros-pedagogicos', RegistroPedagogicoViewSet, basename='registro-pedagogico')
router.register(r'cursos', CursoViewSet, basename='curso')
router.register(r'disciplinas', DisciplinaViewSet, basename='disciplina')
router.register(r'estudantes', EstudanteViewSet, basename='estudante')

urlpatterns = [
    path('auth/google/', GoogleAuthView.as_view(), name='google-auth'),
    path('auth/demo/', DemoLoginView.as_view(), name='demo-auth'),
    path('auth/professores/', ProfessoresView.as_view(), name='professores-auth'),
    path('auth/professor/', LoginProfessorView.as_view(), name='professor-login'),
    path('professores/cadastro/', ProfessorCadastroView.as_view(), name='professor-cadastro'),
    path('dados-apoio/', DadosApoioView.as_view(), name='dados-apoio'),
    path('', include(router.urls)),
]