from django.urls import path
from apps.assignments.views import TaskCandidatesView, AssignTaskView

urlpatterns = [
    path('tasks/<int:task_id>/candidates/', TaskCandidatesView.as_view(), name='task-candidates'),
    path('tasks/<int:task_id>/assign/', AssignTaskView.as_view(), name='assign-task'),
]
