from django.db import models


class TaskProgress(models.Model):
    """
    Time-series progress entries tracking status percentage over time.
    """
    task = models.ForeignKey(
        'tasks.Task',
        on_delete=models.CASCADE,
        related_name='progress_logs'
    )
    progress_percentage = models.FloatField(default=0.0)
    note = models.TextField(blank=True, default='')
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-recorded_at']
        verbose_name_plural = 'Task Progress Logs'

    def __str__(self):
        return f"{self.task.title} ➔ {self.progress_percentage}% ({self.recorded_at.strftime('%Y-%m-%d %H:%M')})"


class ProjectRiskReport(models.Model):
    """
    Continuous risk snapshot evaluating health score (0-100), risk level (LOW/MEDIUM/HIGH),
    critical path delays, and actionable mitigation recommendations.
    """
    RISK_CHOICES = (
        ('LOW', 'Low Risk (0-30)'),
        ('MEDIUM', 'Medium Risk (31-60)'),
        ('HIGH', 'High Risk (61-100)'),
    )

    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='risk_reports'
    )
    health_score = models.FloatField(default=100.0, help_text="Health Score 0 (Critical) to 100 (Perfect)")
    risk_score = models.FloatField(default=0.0, help_text="Risk Score 0 (Safe) to 100 (Extreme Danger)")
    risk_level = models.CharField(max_length=50, choices=RISK_CHOICES, default='LOW')
    
    slippage_days = models.FloatField(default=0.0, help_text="Estimated schedule delay in days")
    critical_path_delayed = models.BooleanField(default=False)
    overdue_tasks_count = models.IntegerField(default=0)
    blocked_tasks_count = models.IntegerField(default=0)
    
    ai_recommendations = models.TextField(
        blank=True,
        default='',
        help_text="Natural language recommendations for unblocking and mitigation"
    )
    calculated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-calculated_at']

    def __str__(self):
        return f"{self.project.name} - Risk: {self.get_risk_level_display()} (Health: {self.health_score:.1f}%)"
