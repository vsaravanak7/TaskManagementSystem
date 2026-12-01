from django.db import models
from django.conf import settings


class AIGenerationLog(models.Model):
    """
    Audit log of AI planning prompts and generated WBS structures.
    """
    FEATURE_CHOICES = (
        ('TASK_GENERATION', 'WBS Task Generation'),
        ('RECOMMENDATION', 'Risk & Delay Recommendation'),
        ('NUDGE', 'Nudge / Reminder Message'),
    )

    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='ai_logs'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    feature_type = models.CharField(max_length=50, choices=FEATURE_CHOICES)
    prompt_input = models.TextField()
    generated_json = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_feature_type_display()} - {self.created_at.strftime('%Y-%m-%d %H:%M')}"
