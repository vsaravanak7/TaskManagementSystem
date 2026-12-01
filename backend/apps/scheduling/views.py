from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from apps.scheduling.services import SchedulingService


class ProjectScheduleView(APIView):
    """
    API endpoint to recalculate PERT/CPM schedule and fetch Gantt data for a project.
    """

    def get(self, request, project_id):
        try:
            schedule = SchedulingService.calculate_and_save_project_schedule(project_id)
            return Response(schedule, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def post(self, request, project_id):
        try:
            schedule = SchedulingService.calculate_and_save_project_schedule(project_id)
            return Response(schedule, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
