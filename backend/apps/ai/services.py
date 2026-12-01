"""
AI Service Layer integrating Google Gemini LLM via the official google-genai SDK.
Supports structured JSON schema outputs and graceful template fallbacks.
"""

import json
import logging
from typing import Dict, Any, List
from django.conf import settings
from django.db import transaction

from apps.projects.models import Project
from apps.tasks.models import Task, TaskDependency
from apps.users.models import Skill
from apps.scheduling.services import SchedulingService
from apps.ai.schemas import AIPlanResponse, AITaskDraft
from apps.ai.prompts import WBS_SYSTEM_PROMPT, RISK_NUDGE_SYSTEM_PROMPT
from apps.ai.models import AIGenerationLog

logger = logging.getLogger(__name__)


class AIService:

    @classmethod
    def get_gemini_client(cls):
        """
        Initializes Google GenAI client if API key is provided.
        """
        api_key = getattr(settings, 'GEMINI_API_KEY', '')
        if not api_key:
            return None
        try:
            from google import genai
            return genai.Client(api_key=api_key)
        except Exception as e:
            logger.warning(f"Could not initialize Google GenAI client: {e}")
            return None

    @classmethod
    def generate_wbs_plan(cls, project_title: str, project_objective: str) -> Dict[str, Any]:
        """
        Generates structured WBS tasks and dependencies from a project objective.
        Uses Gemini 2.5 Flash with structured output, or an intelligent fallback template.
        """
        client = cls.get_gemini_client()

        if client:
            try:
                prompt = (
                    f"{WBS_SYSTEM_PROMPT}\n\n"
                    f"PROJECT TITLE: {project_title}\n"
                    f"PROJECT OBJECTIVE & SCOPE:\n{project_objective}"
                )
                response = client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=prompt,
                    config={
                        "response_mime_type": "application/json",
                        "response_schema": AIPlanResponse,
                    }
                )
                parsed_json = json.loads(response.text)
                return parsed_json
            except Exception as err:
                logger.error(f"Gemini API generation failed: {err}. Using built-in generator.")

        # Built-in Intelligent Plan Generator Fallback
        return cls._generate_smart_fallback_plan(project_title, project_objective)

    @classmethod
    def create_project_from_wbs(
        cls,
        project_name: str,
        project_description: str,
        ai_plan: Dict[str, Any],
        user=None
    ) -> Project:
        """
        Persists the generated AI plan into PostgreSQL, establishes relational dependencies,
        and executes deterministic CPM scheduling.
        """
        with transaction.atomic():
            # 1. Create Project
            project = Project.objects.create(
                name=project_name,
                description=project_description or ai_plan.get("project_summary", ""),
                status='PLANNING',
                created_by=user if (user and user.is_authenticated) else None
            )

            # 2. Create Tasks & collect title->task map
            title_to_task_map: Dict[str, Task] = {}
            task_dependencies_to_create: List[tuple] = []

            for task_draft in ai_plan.get("tasks", []):
                skill_name = task_draft.get("required_skill", "General")
                skill, _ = Skill.objects.get_or_create(
                    name=skill_name.strip(),
                    defaults={"category": "Engineering"}
                )

                task = Task.objects.create(
                    project=project,
                    title=task_draft.get("title", "Untitled Task"),
                    description=task_draft.get("description", ""),
                    required_skill=skill,
                    optimistic_duration=float(task_draft.get("optimistic_duration", 1.0)),
                    most_likely_duration=float(task_draft.get("most_likely_duration", 2.0)),
                    pessimistic_duration=float(task_draft.get("pessimistic_duration", 4.0)),
                    status='TODO',
                    priority='MEDIUM'
                )
                title_to_task_map[task.title.lower().strip()] = task

                for dep_title in task_draft.get("dependencies", []):
                    task_dependencies_to_create.append((dep_title.lower().strip(), task))

            # 3. Create Relational Dependencies
            for pred_title, succ_task in task_dependencies_to_create:
                pred_task = title_to_task_map.get(pred_title)
                if pred_task and pred_task.id != succ_task.id:
                    TaskDependency.objects.get_or_create(
                        predecessor=pred_task,
                        successor=succ_task
                    )

            # 4. Log AI Generation
            AIGenerationLog.objects.create(
                project=project,
                user=user if (user and user.is_authenticated) else None,
                feature_type='TASK_GENERATION',
                prompt_input=project_description,
                generated_json=ai_plan
            )

        # 5. Execute Scheduling Engine (PERT + CPM + Critical Path)
        SchedulingService.calculate_and_save_project_schedule(project.id)

        return project

    @classmethod
    def _generate_smart_fallback_plan(cls, title: str, objective: str) -> Dict[str, Any]:
        """
        Synthesizes a realistic, multi-track Work Breakdown Structure when offline.
        """
        return {
            "project_summary": f"Structured Work Breakdown Structure for '{title}': Architecture, Backend, Frontend, Testing & Deployment.",
            "tasks": [
                {
                    "title": "System Architecture & Requirements Specification",
                    "description": "Define system architecture, entity relationships, and API specifications.",
                    "required_skill": "General",
                    "optimistic_duration": 2.0,
                    "most_likely_duration": 3.0,
                    "pessimistic_duration": 5.0,
                    "dependencies": []
                },
                {
                    "title": "Database Schema Design & Migration Setup",
                    "description": "Create relational schemas, constraints, indexing, and migration scripts in PostgreSQL.",
                    "required_skill": "PostgreSQL",
                    "optimistic_duration": 2.0,
                    "most_likely_duration": 4.0,
                    "pessimistic_duration": 7.0,
                    "dependencies": ["System Architecture & Requirements Specification"]
                },
                {
                    "title": "Core Backend API & Business Logic Development",
                    "description": "Implement RESTful endpoints, service layer logic, and data validation.",
                    "required_skill": "Python",
                    "optimistic_duration": 4.0,
                    "most_likely_duration": 7.0,
                    "pessimistic_duration": 12.0,
                    "dependencies": ["Database Schema Design & Migration Setup"]
                },
                {
                    "title": "UI/UX Wireframes & Component Design System",
                    "description": "Design user flows, wireframes, and responsive component library.",
                    "required_skill": "UI/UX",
                    "optimistic_duration": 2.0,
                    "most_likely_duration": 3.0,
                    "pessimistic_duration": 6.0,
                    "dependencies": ["System Architecture & Requirements Specification"]
                },
                {
                    "title": "Frontend Client Application Development",
                    "description": "Build interactive screens, state management, and API integration in React.",
                    "required_skill": "React",
                    "optimistic_duration": 4.0,
                    "most_likely_duration": 6.0,
                    "pessimistic_duration": 10.0,
                    "dependencies": ["UI/UX Wireframes & Component Design System", "Core Backend API & Business Logic Development"]
                },
                {
                    "title": "Automated Testing & Security Audit",
                    "description": "Conduct end-to-end integration tests, unit tests, and vulnerability audit.",
                    "required_skill": "Testing",
                    "optimistic_duration": 2.0,
                    "most_likely_duration": 4.0,
                    "pessimistic_duration": 6.0,
                    "dependencies": ["Frontend Client Application Development"]
                },
                {
                    "title": "CI/CD Pipeline & Production Deployment",
                    "description": "Configure automated build pipeline, containerization, and cloud deployment.",
                    "required_skill": "DevOps",
                    "optimistic_duration": 1.0,
                    "most_likely_duration": 2.0,
                    "pessimistic_duration": 4.0,
                    "dependencies": ["Automated Testing & Security Audit"]
                }
            ]
        }
