from django.urls import path
from apps.monitoring.views import ProjectHealthView, DashboardStatsView

urlpatterns = [
    path('projects/<int:project_id>/health/', ProjectHealthView.as_view(), name='project-health'),
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard-stats'),
]
