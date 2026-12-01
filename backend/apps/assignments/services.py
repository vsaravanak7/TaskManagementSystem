"""
Assignment Service Layer.
Manages candidate evaluation, ranking, and task assignment operations.
"""

from typing import List, Dict, Any
from django.shortcuts import get_object_or_404
from django.db import transaction

from apps.tasks.models import Task
from apps.users.models import User, UserSkill
from apps.projects.models import ProjectMember
from apps.assignments.models import Assignment
from apps.assignments.scoring import CandidateScorer


class AssignmentService:

    @staticmethod
    def get_candidate_rankings_for_task(task_id: int) -> Dict[str, Any]:
        """
        Ranks all project members for a specific task based on:
        - Required skill match
        - Member availability %
        - Cross-project active task load
        """
        task = get_object_or_404(Task.objects.select_related('project', 'required_skill'), id=task_id)
        project_members = ProjectMember.objects.filter(
            project=task.project
        ).select_related('user')

        required_skill_name = task.required_skill.name if task.required_skill else None
        candidates = []

        for member in project_members:
            user = member.user

            # 1. Fetch user skills
            user_skills = {
                us.skill.name: us.proficiency
                for us in UserSkill.objects.filter(user=user).select_related('skill')
            }

            # 2. Count active assigned tasks across all projects
            active_tasks_count = Task.objects.filter(
                assignment__user=user,
                status__in=['TODO', 'IN_PROGRESS']
            ).count()

            # 3. Calculate candidate score
            score_data = CandidateScorer.calculate_candidate_score(
                user_name=user.name or user.username,
                user_skills=user_skills,
                required_skill_name=required_skill_name,
                availability_percentage=member.availability_percentage,
                active_tasks_count=active_tasks_count
            )

            candidates.append({
                "user_id": user.id,
                "user_name": user.name or user.username,
                "user_email": user.email,
                "role": member.role,
                "availability_percentage": member.availability_percentage,
                "active_tasks_count": active_tasks_count,
                "score": score_data["score"],
                "skill_score": score_data["skill_score"],
                "availability_score": score_data["availability_score"],
                "workload_score": score_data["workload_score"],
                "reasoning": score_data["reasoning"],
            })

        # Sort descending by overall score
        candidates.sort(key=lambda c: c["score"], reverse=True)

        # Tag the top candidate as recommended
        for idx, candidate in enumerate(candidates):
            candidate["is_top_recommendation"] = (idx == 0)

        # Get current assignment if any
        current_assignment = None
        if hasattr(task, 'assignment'):
            current_assignment = {
                "user_id": task.assignment.user.id,
                "user_name": task.assignment.user.name or task.assignment.user.username,
                "score": task.assignment.score,
                "assigned_at": task.assignment.assigned_at,
                "is_ai_recommended": task.assignment.is_ai_recommended
            }

        return {
            "task_id": task.id,
            "task_title": task.title,
            "required_skill": required_skill_name,
            "current_assignment": current_assignment,
            "candidates": candidates
        }

    @staticmethod
    def assign_task_to_user(
        task_id: int,
        user_id: int,
        is_ai_recommended: bool = False
    ) -> Assignment:
        """
        Assigns a task to a user and persists score breakdown and reasoning.
        """
        task = get_object_or_404(Task.objects.select_related('project', 'required_skill'), id=task_id)
        user = get_object_or_404(User, id=user_id)

        # Fetch candidate scoring breakdown
        rankings = AssignmentService.get_candidate_rankings_for_task(task_id)
        candidate_info = next(
            (c for c in rankings["candidates"] if c["user_id"] == user_id),
            None
        )

        with transaction.atomic():
            assignment, created = Assignment.objects.update_or_create(
                task=task,
                defaults={
                    "user": user,
                    "score": candidate_info["score"] if candidate_info else 0.5,
                    "skill_score": candidate_info["skill_score"] if candidate_info else 0.5,
                    "availability_score": candidate_info["availability_score"] if candidate_info else 0.5,
                    "workload_score": candidate_info["workload_score"] if candidate_info else 0.5,
                    "reasoning": candidate_info["reasoning"] if candidate_info else "Manual assignment",
                    "is_ai_recommended": is_ai_recommended
                }
            )

        return assignment
