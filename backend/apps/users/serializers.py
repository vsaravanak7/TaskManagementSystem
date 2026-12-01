from rest_framework import serializers
from apps.users.models import User, Skill, UserSkill


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name', 'category']


class UserSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source='skill.name', read_only=True)
    skill_category = serializers.CharField(source='skill.category', read_only=True)

    class Meta:
        model = UserSkill
        fields = ['id', 'skill', 'skill_name', 'skill_category', 'proficiency']


class UserSerializer(serializers.ModelSerializer):
    user_skills = UserSkillSerializer(many=True, read_only=True)
    active_tasks_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'name', 'role', 'avatar_url', 'created_at', 'user_skills', 'active_tasks_count']

    def get_active_tasks_count(self, obj):
        from apps.tasks.models import Task
        return Task.objects.filter(assignment__user=obj, status__in=['TODO', 'IN_PROGRESS']).count()
