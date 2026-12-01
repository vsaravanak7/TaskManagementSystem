"""
Smart Task Assignment Scoring Engine.

Computes multi-factor utility score for candidate matching:
Score = w_s * SkillMatch + w_a * Availability + w_w * WorkloadCapacity

Weights:
- Skill Match:        50% (w_s = 0.50)
- Availability:       30% (w_a = 0.30)
- Workload Capacity:  20% (w_w = 0.20)
"""

from typing import Dict, Any, List


class CandidateScorer:
    WEIGHT_SKILL = 0.50
    WEIGHT_AVAILABILITY = 0.30
    WEIGHT_WORKLOAD = 0.20

    @classmethod
    def calculate_skill_match(cls, user_skills: Dict[str, int], required_skill_name: str | None) -> float:
        """
        Returns normalized skill match [0.0, 1.0].
        If no specific skill is required, returns 1.0.
        If user has the skill, returns proficiency / 100.0.
        If user lacks the skill, returns baseline 0.10.
        """
        if not required_skill_name:
            return 1.0

        for skill_name, proficiency in user_skills.items():
            if skill_name.lower() == required_skill_name.lower():
                return min(1.0, max(0.0, proficiency / 100.0))

        return 0.10

    @classmethod
    def calculate_workload_capacity(cls, active_tasks_count: int) -> float:
        """
        Returns normalized capacity [0.1, 1.0] based on active assigned tasks.
        0 active tasks  -> 1.0 (Full capacity)
        2 active tasks  -> 0.70
        4 active tasks  -> 0.40
        >= 6 active tasks -> 0.10 (Overloaded)
        """
        penalty_per_task = 0.15
        capacity = 1.0 - (active_tasks_count * penalty_per_task)
        return round(max(0.10, min(1.0, capacity)), 2)

    @classmethod
    def calculate_candidate_score(
        cls,
        user_name: str,
        user_skills: Dict[str, int],
        required_skill_name: str | None,
        availability_percentage: float,
        active_tasks_count: int
    ) -> Dict[str, Any]:
        """
        Computes total weighted candidate score and human-readable explanation.
        """
        skill_score = cls.calculate_skill_match(user_skills, required_skill_name)
        avail_score = round(max(0.0, min(1.0, availability_percentage / 100.0)), 2)
        workload_score = cls.calculate_workload_capacity(active_tasks_count)

        total_score = round(
            cls.WEIGHT_SKILL * skill_score +
            cls.WEIGHT_AVAILABILITY * avail_score +
            cls.WEIGHT_WORKLOAD * workload_score,
            2
        )

        # Generate explainable reasoning text
        reasoning_parts = []
        if required_skill_name:
            if skill_score >= 0.8:
                reasoning_parts.append(f"Strong {required_skill_name} proficiency ({int(skill_score * 100)}%)")
            elif skill_score > 0.3:
                reasoning_parts.append(f"Moderate {required_skill_name} familiarity ({int(skill_score * 100)}%)")
            else:
                reasoning_parts.append(f"Limited {required_skill_name} experience")

        reasoning_parts.append(f"{int(avail_score * 100)}% project availability")

        if active_tasks_count == 0:
            reasoning_parts.append("Currently free with 0 active tasks")
        else:
            reasoning_parts.append(f"Handling {active_tasks_count} ongoing task(s)")

        reasoning = " • ".join(reasoning_parts)

        return {
            "score": total_score,
            "skill_score": skill_score,
            "availability_score": avail_score,
            "workload_score": workload_score,
            "reasoning": reasoning
        }
