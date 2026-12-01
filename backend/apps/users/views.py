from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.users.models import User, Skill, UserSkill
from apps.users.serializers import UserSerializer, SkillSerializer, UserSkillSerializer


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.prefetch_related('user_skills__skill').all()
    serializer_class = UserSerializer

    @action(detail=True, methods=['post'], url_path='add-skill')
    def add_skill(self, request, pk=None):
        user = self.get_object()
        skill_id = request.data.get('skill_id')
        proficiency = request.data.get('proficiency', 80)

        try:
            skill = Skill.objects.get(id=skill_id)
            user_skill, created = UserSkill.objects.update_or_create(
                user=user,
                skill=skill,
                defaults={'proficiency': proficiency}
            )
            return Response(UserSkillSerializer(user_skill).data, status=status.HTTP_200_OK)
        except Skill.DoesNotExist:
            return Response({'error': 'Skill not found'}, status=status.HTTP_404_NOT_FOUND)


class SkillViewSet(viewsets.ModelViewSet):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
