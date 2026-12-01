from django.urls import path
from apps.ai.views import AIGeneratePlanView, AIAcceptPlanView

urlpatterns = [
    path('ai/generate-plan/', AIGeneratePlanView.as_view(), name='ai-generate-plan'),
    path('ai/accept-plan/', AIAcceptPlanView.as_view(), name='ai-accept-plan'),
]
