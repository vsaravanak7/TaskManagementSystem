from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from apps.monitoring.services import MonitoringService
from apps.projects.models import Project
from apps.tasks.models import Task
from apps.users.models import User


class ProjectHealthView(APIView):
    """
    Evaluates real-time project risk and health score.
    """

    def get(self, request, project_id):
        try:
            health_data = MonitoringService.evaluate_and_save_project_health(project_id)
            return Response(health_data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class DashboardStatsView(APIView):
    """
    Returns global executive portfolio metrics for the Dashboard view.
    """

    def get(self, request):
        active_projects_count = Project.objects.filter(status='ACTIVE').count()
        total_projects_count = Project.objects.count()
        
        all_tasks = Task.objects.all()
        total_tasks_count = all_tasks.count()
        completed_tasks_count = all_tasks.filter(status='COMPLETED').count()
        blocked_tasks_count = all_tasks.filter(status='BLOCKED').count()
        
        today = timezone.now().date()
        overdue_tasks_count = all_tasks.filter(
            planned_end__lt=today
        ).exclude(status='COMPLETED').count()

        critical_tasks_count = all_tasks.filter(is_critical=True).count()
        critical_blocked_count = all_tasks.filter(is_critical=True, status='BLOCKED').count()

        # Calculate high-risk tasks
        high_risk_tasks = all_tasks.filter(status='BLOCKED') | all_tasks.filter(is_critical=True, status__in=['TODO', 'IN_PROGRESS'])

        # Team member workload overview
        users = User.objects.filter(is_active=True)
        team_workload = []
        for u in users:
            assigned_count = Task.objects.filter(assignment__user=u, status__in=['TODO', 'IN_PROGRESS']).count()
            team_workload.append({
                "id": u.id,
                "name": u.name or u.username,
                "email": u.email,
                "role": u.role,
                "active_tasks": assigned_count
            })

        return Response({
            "total_projects": total_projects_count,
            "active_projects": active_projects_count,
            "total_tasks": total_tasks_count,
            "completed_tasks": completed_tasks_count,
            "blocked_tasks": blocked_tasks_count,
            "overdue_tasks": overdue_tasks_count,
            "critical_tasks_count": critical_tasks_count,
            "critical_blocked_count": critical_blocked_count,
            "team_workload": team_workload
        }, status=status.HTTP_200_OK)
