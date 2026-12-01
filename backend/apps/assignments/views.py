from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from apps.assignments.services import AssignmentService
from apps.tasks.serializers import TaskAssignmentSerializer


class TaskCandidatesView(APIView):
    """
    Returns ranked candidates evaluated for a specific task.
    """

    def get(self, request, task_id):
        try:
            rankings = AssignmentService.get_candidate_rankings_for_task(task_id)
            return Response(rankings, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class AssignTaskView(APIView):
    """
    Assigns a task to a chosen candidate and records score metrics.
    """

    def post(self, request, task_id):
        user_id = request.data.get('user_id')
        is_ai = request.data.get('is_ai_recommended', False)

        if not user_id:
            return Response({'error': 'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            assignment = AssignmentService.assign_task_to_user(
                task_id=task_id,
                user_id=user_id,
                is_ai_recommended=is_ai
            )
            return Response(TaskAssignmentSerializer(assignment).data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
