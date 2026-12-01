from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from apps.ai.services import AIService
from apps.projects.serializers import ProjectSerializer


class AIGeneratePlanView(APIView):
    """
    Takes a project objective/prompt and uses Gemini to generate a structured Work Breakdown Structure.
    """

    def post(self, request):
        title = request.data.get('title', 'New Project')
        objective = request.data.get('objective', '')

        if not objective:
            return Response({'error': 'objective is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            plan = AIService.generate_wbs_plan(project_title=title, project_objective=objective)
            return Response(plan, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class AIAcceptPlanView(APIView):
    """
    Accepts the reviewed AI plan and creates Project, Tasks, and Dependencies in database.
    """

    def post(self, request):
        title = request.data.get('title', 'New Project')
        description = request.data.get('description', '')
        plan = request.data.get('plan')

        if not plan:
            return Response({'error': 'plan data is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            project = AIService.create_project_from_wbs(
                project_name=title,
                project_description=description,
                ai_plan=plan,
                user=request.user if request.user.is_authenticated else None
            )
            return Response(ProjectSerializer(project).data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
