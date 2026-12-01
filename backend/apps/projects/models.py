from django.db import models
from django.conf import settings


class Project(models.Model):
    """
    Project model containing high-level metadata, target deadlines, and status.
    """
    STATUS_CHOICES = (
        ('PLANNING', 'Planning'),
        ('ACTIVE', 'Active'),
        ('ON_HOLD', 'On Hold'),
        ('COMPLETED', 'Completed'),
    )

    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    deadline = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='PLANNING')
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_projects'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    @property
    def total_tasks(self):
        return self.tasks.count()

    @property
    def completed_tasks(self):
        return self.tasks.filter(status='COMPLETED').count()

    @property
    def progress_percentage(self):
        total = self.total_tasks
        if total == 0:
            return 0.0
        return round((self.completed_tasks / total) * 100.0, 1)


class ProjectMember(models.Model):
    """
    Mapping table representing members assigned to a project and their availability %.
    """
    ROLE_CHOICES = (
        ('LEAD', 'Project Lead'),
        ('DEVELOPER', 'Developer'),
        ('DESIGNER', 'Designer'),
        ('QA', 'QA Engineer'),
        ('MEMBER', 'Team Member'),
    )

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='project_memberships')
    role = models.CharField(max_length=50, choices=ROLE_CHOICES, default='DEVELOPER')
    availability_percentage = models.FloatField(
        default=100.0,
        help_text="Member availability percentage on this project (e.g. 70.0 for 70%)"
    )
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('project', 'user')

    def __str__(self):
        return f"{self.user.name or self.user.username} in {self.project.name} ({self.availability_percentage}%)"
