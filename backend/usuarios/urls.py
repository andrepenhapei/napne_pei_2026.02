from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('redirecionar/', views.redirecionar_apos_login, name='redirecionar'),
    path('api/sessao/', views.api_sessao, name='api_sessao'),
    path('api/napne/', views.api_painel_napne, name='api_painel_napne'),
    path('api/professor/', views.api_painel_professor, name='api_painel_professor'),
    path('napne/', views.painel_napne, name='painel_napne'),
    path('professor/', views.painel_professor, name='painel_professor'),
]
