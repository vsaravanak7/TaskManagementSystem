from django.urls import path
from apps.scheduling.views import ProjectScheduleView

urlpatterns = [
    path('projects/<int:project_id>/schedule/', ProjectScheduleView.as_view(), name='project-schedule'),
]
