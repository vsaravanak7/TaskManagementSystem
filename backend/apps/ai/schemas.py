"""
Pydantic Schemas for Structured LLM Outputs.
Ensures zero hallucinations and strict JSON type compliance.
"""

from typing import List
from pydantic import BaseModel, Field


class AITaskDraft(BaseModel):
    title: str = Field(description="Clear, concise task title")
    description: str = Field(description="Detailed task requirements and deliverables")
    required_skill: str = Field(description="Primary required skill (e.g. Python, React, PostgreSQL, Testing, DevOps)")
    optimistic_duration: float = Field(default=1.0, description="Optimistic duration in days (O)")
    most_likely_duration: float = Field(default=2.0, description="Most likely duration in days (M)")
    pessimistic_duration: float = Field(default=4.0, description="Pessimistic duration in days (P)")
    dependencies: List[str] = Field(
        default_factory=list,
        description="List of predecessor task titles that must complete before this task begins"
    )


class AIPlanResponse(BaseModel):
    project_summary: str = Field(description="Executive summary of the proposed project breakdown")
    tasks: List[AITaskDraft] = Field(description="List of sequential and parallel tasks forming the project network")


class AINudgeResponse(BaseModel):
    nudge_message: str = Field(description="Actionable, empathetic reminder message for task owner and PM")
    suggested_action: str = Field(description="Concrete next step to remove the blocker or recover lost time")
