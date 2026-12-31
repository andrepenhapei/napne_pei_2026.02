from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('login/', views.autenticar, name='login'),
    path('redirecionar/', views.redirecionar_apos_login, name='redirecionar'),
    path('api/sessao/', views.api_sessao, name='api_sessao'),
    path('api/napne/', views.api_painel_napne, name='api_painel_napne'),
    path('api/napne/estudantes/', views.api_estudantes_pei, name='api_estudantes_pei'),
    path('api/napne/pei/<int:estudante_id>/', views.api_pei_geral, name='api_pei_geral'),
    path('api/perfil-longitudinal/estudantes/', views.api_estudantes_perfil, name='api_estudantes_perfil'),
    path('api/perfil-longitudinal/<int:estudante_id>/', views.api_perfil_longitudinal, name='api_perfil_longitudinal'),
    path('api/professor/', views.api_painel_professor, name='api_painel_professor'),
    path('api/login-desenvolvimento/', views.api_login_desenvolvimento, name='api_login_desenvolvimento'),
    path('napne/', views.painel_napne, name='painel_napne'),
    path('professor/', views.painel_professor, name='painel_professor'),
]
