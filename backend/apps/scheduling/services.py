"""
Scheduling Service Layer.
Connects PERT and CPM calculation engines with database models.
"""

from typing import Dict, Any, List
from django.db import transaction
from apps.projects.models import Project
from apps.tasks.models import Task, TaskDependency
from apps.scheduling.pert import compute_task_pert_metrics
from apps.scheduling.cpm import CPMCalculator


class SchedulingService:
    """
    Service responsible for computing, applying, and retrieving project schedules.
    """

    @staticmethod
    def calculate_and_save_project_schedule(project_id: int) -> Dict[str, Any]:
        """
        Recalculates PERT for each task, constructs project dependency graph,
        executes CPM passes, and updates database records within a single transaction.
        """
        project = Project.objects.get(id=project_id)
        tasks = list(project.tasks.all())

        if not tasks:
            return {
                "project_id": project_id,
                "project_duration": 0.0,
                "critical_path_task_ids": [],
                "tasks": []
            }

        # 1. Update PERT expected durations & variances
        task_data_list = []
        for t in tasks:
            pert_metrics = compute_task_pert_metrics(
                t.optimistic_duration,
                t.most_likely_duration,
                t.pessimistic_duration
            )
            t.expected_duration = pert_metrics["expected_duration"]
            t.variance = pert_metrics["variance"]
            
            task_data_list.append({
                "id": t.id,
                "duration": t.expected_duration
            })

        # 2. Extract dependencies
        task_ids = [t.id for t in tasks]
        dependencies = TaskDependency.objects.filter(
            predecessor_id__in=task_ids,
            successor_id__in=task_ids
        ).values_list("predecessor_id", "successor_id")

        # 3. Run CPM Algorithm
        calculator = CPMCalculator(task_data_list, list(dependencies))
        cpm_result = calculator.calculate()

        # 4. Save results to database in an atomic transaction
        with transaction.atomic():
            for t in tasks:
                metrics = cpm_result["tasks"].get(t.id, {})
                t.earliest_start = metrics.get("earliest_start", 0.0)
                t.earliest_finish = metrics.get("earliest_finish", t.expected_duration)
                t.latest_start = metrics.get("latest_start", 0.0)
                t.latest_finish = metrics.get("latest_finish", t.expected_duration)
                t.float_time = metrics.get("float_time", 0.0)
                t.is_critical = metrics.get("is_critical", False)
                t.save()

        return {
            "project_id": project_id,
            "project_name": project.name,
            "project_duration_days": cpm_result["project_duration"],
            "critical_path_task_ids": cpm_result["critical_path"],
            "tasks": [
                {
                    "id": t.id,
                    "title": t.title,
                    "status": t.status,
                    "priority": t.priority,
                    "expected_duration": t.expected_duration,
                    "variance": t.variance,
                    "earliest_start": t.earliest_start,
                    "earliest_finish": t.earliest_finish,
                    "latest_start": t.latest_start,
                    "latest_finish": t.latest_finish,
                    "float_time": t.float_time,
                    "is_critical": t.is_critical,
                }
                for t in tasks
            ]
        }
