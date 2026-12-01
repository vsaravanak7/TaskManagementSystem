from django.db import models
from django.conf import settings


class Assignment(models.Model):
    """
    Stores task assignments with explainable scoring metrics:
    Score = 0.5 * SkillMatch + 0.3 * Availability + 0.2 * WorkloadCapacity
    """
    task = models.OneToOneField(
        'tasks.Task',
        on_delete=models.CASCADE,
        related_name='assignment'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='task_assignments'
    )
    assigned_at = models.DateTimeField(auto_now_add=True)
    
    # Explainable score components (0.0 to 1.0)
    score = models.FloatField(default=0.0, help_text="Total weighted score (0.0 to 1.0)")
    skill_score = models.FloatField(default=0.0, help_text="Skill match component (0.0 to 1.0)")
    availability_score = models.FloatField(default=0.0, help_text="Availability component (0.0 to 1.0)")
    workload_score = models.FloatField(default=0.0, help_text="Workload capacity component (0.0 to 1.0)")
    
    reasoning = models.TextField(blank=True, default='', help_text="Natural language explanation of the recommendation")
    is_ai_recommended = models.BooleanField(default=False)

    class Meta:
        ordering = ['-assigned_at']

    def __str__(self):
        return f"{self.user.name or self.user.username} ➔ {self.task.title} (Score: {self.score:.2f})"
