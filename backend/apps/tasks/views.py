from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.tasks.models import Task, TaskDependency
from apps.tasks.serializers import TaskSerializer, TaskDependencySerializer
from apps.monitoring.services import MonitoringService
from apps.scheduling.services import SchedulingService


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.select_related('project', 'required_skill', 'assignment__user').prefetch_related('predecessors_rel', 'successors_rel').all()
    serializer_class = TaskSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        project_id = self.request.query_params.get('project_id')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        return queryset

    def perform_create(self, serializer):
        task = serializer.save()
        task.calculate_pert()
        task.save()
        SchedulingService.calculate_and_save_project_schedule(task.project_id)

    def perform_update(self, serializer):
        task = serializer.save()
        task.calculate_pert()
        task.save()
        SchedulingService.calculate_and_save_project_schedule(task.project_id)

    @action(detail=True, methods=['post'], url_path='add-dependency')
    def add_dependency(self, request, pk=None):
        successor = self.get_object()
        predecessor_id = request.data.get('predecessor_id')

        try:
            predecessor = Task.objects.get(id=predecessor_id, project=successor.project)
            if predecessor.id == successor.id:
                return Response({'error': 'A task cannot depend on itself.'}, status=status.HTTP_400_BAD_REQUEST)

            dep, created = TaskDependency.objects.get_or_create(
                predecessor=predecessor,
                successor=successor
            )

            # Recalculate schedule and check for cycle
            try:
                SchedulingService.calculate_and_save_project_schedule(successor.project_id)
            except ValueError as e:
                # Cycle detected, rollback dependency
                dep.delete()
                return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

            return Response(TaskDependencySerializer(dep).data, status=status.HTTP_201_CREATED)
        except Task.DoesNotExist:
            return Response({'error': 'Predecessor task not found in this project'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], url_path='remove-dependency')
    def remove_dependency(self, request, pk=None):
        successor = self.get_object()
        predecessor_id = request.data.get('predecessor_id')
        TaskDependency.objects.filter(predecessor_id=predecessor_id, successor=successor).delete()
        SchedulingService.calculate_and_save_project_schedule(successor.project_id)
        return Response({'status': 'Dependency removed'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='update-progress')
    def update_progress(self, request, pk=None):
        task = self.get_object()
        progress = request.data.get('progress_percentage', 0.0)
        note = request.data.get('note', '')

        result = MonitoringService.update_task_progress(task.id, progress, note)
        return Response(result, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='update-status')
    def update_status(self, request, pk=None):
        task = self.get_object()
        new_status = request.data.get('status')
        if new_status in ['TODO', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED']:
            task.status = new_status
            if new_status == 'COMPLETED':
                task.progress_percentage = 100.0
            task.save()
            MonitoringService.evaluate_and_save_project_health(task.project_id)
            return Response(TaskSerializer(task).data, status=status.HTTP_200_OK)
        return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
