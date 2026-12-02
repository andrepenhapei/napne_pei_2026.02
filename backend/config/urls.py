# backend/pei/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    GoogleAuthView, DemoLoginView, DadosApoioView,
    PEIGeralViewSet, AcompanhamentoSemestralViewSet, RegistroPedagogicoViewSet
)

router = DefaultRouter()
router.register(r'peis', PEIGeralViewSet, basename='pei')
router.register(r'acompanhamentos', AcompanhamentoSemestralViewSet, basename='acompanhamento')
router.register(r'registros-pedagogicos', RegistroPedagogicoViewSet, basename='registro-pedagogico')

urlpatterns = [
    path('auth/google/', GoogleAuthView.as_view(), name='google-auth'),
    path('auth/demo/', DemoLoginView.as_view(), name='demo-auth'),
    path('dados-apoio/', DadosApoioView.as_view(), name='dados-apoio'),
    path('', include(router.urls)),
]