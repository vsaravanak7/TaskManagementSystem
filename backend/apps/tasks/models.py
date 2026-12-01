from django.db import models


class Task(models.Model):
    """
    Task entity supporting PERT 3-point estimates, deterministic CPM scheduling,
    and progress tracking.
    """
    STATUS_CHOICES = (
        ('TODO', 'To Do'),
        ('IN_PROGRESS', 'In Progress'),
        ('BLOCKED', 'Blocked'),
        ('COMPLETED', 'Completed'),
    )

    PRIORITY_CHOICES = (
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('CRITICAL', 'Critical'),
    )

    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='tasks'
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='TODO')
    priority = models.CharField(max_length=50, choices=PRIORITY_CHOICES, default='MEDIUM')
    
    # Required skill for candidate matching in smart assignment
    required_skill = models.ForeignKey(
        'users.Skill',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tasks'
    )

    # PERT Three-Point Duration Estimates (in days or hours)
    optimistic_duration = models.FloatField(default=1.0, help_text="Optimistic duration (O)")
    most_likely_duration = models.FloatField(default=2.0, help_text="Most likely duration (M)")
    pessimistic_duration = models.FloatField(default=4.0, help_text="Pessimistic duration (P)")
    expected_duration = models.FloatField(default=2.17, help_text="Expected duration E = (O + 4M + P) / 6")
    variance = models.FloatField(default=0.25, help_text="Variance V = ((P - O) / 6)^2")

    # CPM / Scheduling Metrics (computed deterministically by scheduling engine)
    earliest_start = models.FloatField(default=0.0, help_text="Earliest Start (ES)")
    earliest_finish = models.FloatField(default=0.0, help_text="Earliest Finish (EF)")
    latest_start = models.FloatField(default=0.0, help_text="Latest Start (LS)")
    latest_finish = models.FloatField(default=0.0, help_text="Latest Finish (LF)")
    float_time = models.FloatField(default=0.0, help_text="Total Float / Slack = LS - ES")
    is_critical = models.BooleanField(default=False, help_text="True if on the Critical Path (Float == 0)")

    # Progress tracking
    progress_percentage = models.FloatField(default=0.0, help_text="Progress 0.0 to 100.0%")
    
    # Dates
    planned_start = models.DateField(null=True, blank=True)
    planned_end = models.DateField(null=True, blank=True)
    actual_start = models.DateField(null=True, blank=True)
    actual_end = models.DateField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f"{self.title} [{self.get_status_display()}]"

    def calculate_pert(self):
        """
        Calculates and updates PERT expected duration and variance:
        E = (O + 4M + P) / 6
        V = ((P - O) / 6) ^ 2
        """
        o = float(self.optimistic_duration)
        m = float(self.most_likely_duration)
        p = float(self.pessimistic_duration)
        
        self.expected_duration = round((o + 4 * m + p) / 6.0, 2)
        self.variance = round(((p - o) / 6.0) ** 2, 4)
        return self.expected_duration, self.variance


class TaskDependency(models.Model):
    """
    Explicit relational dependency table: predecessor -> successor.
    Predecessor must finish before Successor can begin (Finish-to-Start).
    """
    predecessor = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='successors_rel'
    )
    successor = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='predecessors_rel'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('predecessor', 'successor')
        verbose_name_plural = 'Task Dependencies'

    def __str__(self):
        return f"{self.predecessor.title} ──▶ {self.successor.title}"
