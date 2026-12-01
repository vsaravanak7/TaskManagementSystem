from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    """
    Custom User model supporting Project Managers and Team Members.
    """
    ROLE_CHOICES = (
        ('PROJECT_MANAGER', 'Project Manager'),
        ('TEAM_MEMBER', 'Team Member'),
        ('ADMIN', 'Admin'),
    )
    
    name = models.CharField(max_length=200, blank=True)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=50, choices=ROLE_CHOICES, default='TEAM_MEMBER')
    avatar_url = models.CharField(max_length=500, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Use email as the main username identifier
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return f"{self.name or self.username} ({self.get_role_display()})"


class Skill(models.Model):
    """
    Technical skills (e.g. Python, React, PostgreSQL, Testing, DevOps, Machine Learning).
    """
    name = models.CharField(max_length=100, unique=True)
    category = models.CharField(max_length=100, blank=True, default='General')

    def __str__(self):
        return self.name


class UserSkill(models.Model):
    """
    Mapping table connecting Users to Skills with a proficiency rating (0 to 100).
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_skills')
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE, related_name='skill_users')
    proficiency = models.IntegerField(default=75, help_text="Skill proficiency from 0 to 100")

    class Meta:
        unique_together = ('user', 'skill')

    def __str__(self):
        return f"{self.user.name or self.user.username} - {self.skill.name} ({self.proficiency}%)"
