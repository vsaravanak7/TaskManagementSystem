from rest_framework import serializers
from apps.tasks.models import Task, TaskDependency
from apps.assignments.models import Assignment


class TaskAssignmentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Assignment
        fields = ['id', 'user', 'user_name', 'user_email', 'score', 'skill_score', 'availability_score', 'workload_score', 'reasoning', 'is_ai_recommended', 'assigned_at']


class TaskDependencySerializer(serializers.ModelSerializer):
    predecessor_title = serializers.CharField(source='predecessor.title', read_only=True)
    successor_title = serializers.CharField(source='successor.title', read_only=True)

    class Meta:
        model = TaskDependency
        fields = ['id', 'predecessor', 'predecessor_title', 'successor', 'successor_title']


class TaskSerializer(serializers.ModelSerializer):
    required_skill_name = serializers.CharField(source='required_skill.name', read_only=True, allow_null=True)
    project_name = serializers.CharField(source='project.name', read_only=True)
    assignment = TaskAssignmentSerializer(read_only=True)
    predecessor_ids = serializers.SerializerMethodField()
    successor_ids = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            'id', 'project', 'project_name', 'title', 'description', 'status', 'priority',
            'required_skill', 'required_skill_name',
            'optimistic_duration', 'most_likely_duration', 'pessimistic_duration',
            'expected_duration', 'variance',
            'earliest_start', 'earliest_finish', 'latest_start', 'latest_finish',
            'float_time', 'is_critical',
            'progress_percentage', 'planned_start', 'planned_end', 'actual_start', 'actual_end',
            'created_at', 'updated_at', 'assignment', 'predecessor_ids', 'successor_ids'
        ]

    def get_predecessor_ids(self, obj):
        return list(obj.predecessors_rel.values_list('predecessor_id', flat=True))

    def get_successor_ids(self, obj):
        return list(obj.successors_rel.values_list('successor_id', flat=True))
