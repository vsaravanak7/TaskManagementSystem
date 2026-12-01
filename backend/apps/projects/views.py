from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.projects.models import Project, ProjectMember
from apps.projects.serializers import ProjectSerializer, ProjectMemberSerializer
from apps.users.models import User


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.prefetch_related('members__user', 'tasks').all().order_by('-created_at')
    serializer_class = ProjectSerializer

    @action(detail=True, methods=['post'], url_path='add-member')
    def add_member(self, request, pk=None):
        project = self.get_object()
        user_id = request.data.get('user_id')
        role = request.data.get('role', 'DEVELOPER')
        availability = request.data.get('availability_percentage', 100.0)

        try:
            user = User.objects.get(id=user_id)
            member, created = ProjectMember.objects.update_or_create(
                project=project,
                user=user,
                defaults={
                    'role': role,
                    'availability_percentage': float(availability)
                }
            )
            return Response(ProjectMemberSerializer(member).data, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['get'], url_path='summary')
    def summary(self, request, pk=None):
        project = self.get_object()
        from apps.scheduling.services import SchedulingService
        from apps.monitoring.services import MonitoringService

        schedule_data = SchedulingService.calculate_and_save_project_schedule(project.id)
        health_data = MonitoringService.evaluate_and_save_project_health(project.id)

        return Response({
            "project": ProjectSerializer(project).data,
            "schedule": schedule_data,
            "health": health_data
        })
