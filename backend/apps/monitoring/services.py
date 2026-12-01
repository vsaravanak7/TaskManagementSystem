"""
Monitoring & Risk Service Layer.
Connects real-time task progress updates with risk evaluation.
"""

from typing import Dict, Any
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db import transaction

from apps.projects.models import Project
from apps.tasks.models import Task
from apps.monitoring.models import TaskProgress, ProjectRiskReport
from apps.monitoring.risk import RiskEvaluator


class MonitoringService:

    @staticmethod
    def evaluate_and_save_project_health(project_id: int) -> Dict[str, Any]:
        """
        Evaluates project risk and records a persistent health snapshot.
        """
        project = get_object_or_404(Project, id=project_id)
        tasks = list(project.tasks.select_related('assignment'))

        total_tasks = len(tasks)
        completed_tasks = sum(1 for t in tasks if t.status == 'COMPLETED')
        blocked_tasks = sum(1 for t in tasks if t.status == 'BLOCKED')

        # Check overdue tasks (planned_end < today and not completed)
        today = timezone.now().date()
        overdue_tasks = sum(
            1 for t in tasks
            if t.planned_end and t.planned_end < today and t.status != 'COMPLETED'
        )

        critical_tasks = [t for t in tasks if t.is_critical]
        critical_tasks_count = len(critical_tasks)
        critical_tasks_blocked = sum(1 for t in critical_tasks if t.status == 'BLOCKED')
        unassigned_critical_tasks = sum(1 for t in critical_tasks if not hasattr(t, 'assignment'))

        avg_progress = (
            sum(t.progress_percentage for t in tasks) / total_tasks
            if total_tasks > 0 else 0.0
        )

        eval_result = RiskEvaluator.evaluate(
            total_tasks=total_tasks,
            completed_tasks=completed_tasks,
            blocked_tasks=blocked_tasks,
            overdue_tasks=overdue_tasks,
            critical_tasks_count=critical_tasks_count,
            critical_tasks_blocked=critical_tasks_blocked,
            unassigned_critical_tasks=unassigned_critical_tasks,
            avg_progress=avg_progress
        )

        # Save snapshot
        with transaction.atomic():
            report = ProjectRiskReport.objects.create(
                project=project,
                health_score=eval_result["health_score"],
                risk_score=eval_result["risk_score"],
                risk_level=eval_result["risk_level"],
                critical_path_delayed=(critical_tasks_blocked > 0),
                overdue_tasks_count=overdue_tasks,
                blocked_tasks_count=blocked_tasks,
                ai_recommendations="\n".join(eval_result["recommendations"])
            )

        return {
            "project_id": project.id,
            "project_name": project.name,
            "health_score": eval_result["health_score"],
            "risk_score": eval_result["risk_score"],
            "risk_level": eval_result["risk_level"],
            "total_tasks": total_tasks,
            "completed_tasks": completed_tasks,
            "blocked_tasks": blocked_tasks,
            "overdue_tasks": overdue_tasks,
            "critical_tasks_count": critical_tasks_count,
            "critical_tasks_blocked": critical_tasks_blocked,
            "unassigned_critical_tasks": unassigned_critical_tasks,
            "avg_progress": round(avg_progress, 1),
            "risk_factors": eval_result["risk_factors"],
            "recommendations": eval_result["recommendations"],
            "last_calculated": report.calculated_at
        }

    @staticmethod
    def update_task_progress(
        task_id: int,
        progress_percentage: float,
        note: str = ""
    ) -> Dict[str, Any]:
        """
        Updates task progress, logs time-series entry, and triggers health recalculation.
        """
        task = get_object_or_404(Task, id=task_id)
        progress = max(0.0, min(100.0, float(progress_percentage)))

        with transaction.atomic():
            task.progress_percentage = progress
            if progress >= 100.0:
                task.status = 'COMPLETED'
            elif progress > 0.0 and task.status == 'TODO':
                task.status = 'IN_PROGRESS'
            task.save()

            log = TaskProgress.objects.create(
                task=task,
                progress_percentage=progress,
                note=note
            )

        # Trigger project health recalculation
        health_data = MonitoringService.evaluate_and_save_project_health(task.project_id)

        return {
            "task_id": task.id,
            "title": task.title,
            "status": task.status,
            "progress_percentage": task.progress_percentage,
            "log_id": log.id,
            "project_health": health_data
        }
