"""
Transparent Rule-Based Risk & Health Engine.

Evaluates:
1. Schedule slippage (Planned progress vs Actual progress)
2. Critical Path blockage or delays
3. Overdue active tasks
4. Unassigned critical tasks

Generates Health Score (0-100), Risk Score (0-100), and Risk Category (LOW, MEDIUM, HIGH).
"""

from typing import Dict, Any, List


class RiskEvaluator:

    @classmethod
    def evaluate(
        cls,
        total_tasks: int,
        completed_tasks: int,
        blocked_tasks: int,
        overdue_tasks: int,
        critical_tasks_count: int,
        critical_tasks_blocked: int,
        unassigned_critical_tasks: int,
        avg_progress: float
    ) -> Dict[str, Any]:
        """
        Computes explainable project risk metrics and natural language mitigation points.
        """
        if total_tasks == 0:
            return {
                "health_score": 100.0,
                "risk_score": 0.0,
                "risk_level": "LOW",
                "risk_factors": ["Project is newly initialized with 0 tasks."],
                "recommendations": ["Add tasks to project network."]
            }

        risk_score = 0.0
        risk_factors: List[str] = []
        recommendations: List[str] = []

        # 1. Critical Path Blocker Penalty (Highest Impact: +40 pts)
        if critical_tasks_blocked > 0:
            risk_score += 40.0
            risk_factors.append(f"{critical_tasks_blocked} task(s) on the Critical Path are BLOCKED.")
            recommendations.append("Immediately reassign or escalate blockers on the critical path tasks.")

        # 2. Overdue Tasks Penalty (+15 pts per overdue task, max 30)
        if overdue_tasks > 0:
            overdue_penalty = min(30.0, overdue_tasks * 15.0)
            risk_score += overdue_penalty
            risk_factors.append(f"{overdue_tasks} active task(s) are past their planned due date.")
            recommendations.append("Review overdue deadlines and consider adding resources or adjusting scope.")

        # 3. General Blocked Tasks Penalty (+10 pts per blocked task, max 20)
        non_critical_blocked = max(0, blocked_tasks - critical_tasks_blocked)
        if non_critical_blocked > 0:
            risk_score += min(20.0, non_critical_blocked * 10.0)
            risk_factors.append(f"{non_critical_blocked} non-critical task(s) are currently marked BLOCKED.")
            recommendations.append("Check dependencies for blocked tasks.")

        # 4. Unassigned Critical Tasks Penalty (+20 pts)
        if unassigned_critical_tasks > 0:
            risk_score += 20.0
            risk_factors.append(f"{unassigned_critical_tasks} Critical Path task(s) do not have an assigned owner.")
            recommendations.append("Assign qualified team members to all critical path tasks.")

        # 5. Progress Lag
        completion_rate = (completed_tasks / total_tasks) * 100.0
        if completion_rate < 30.0 and (blocked_tasks > 0 or overdue_tasks > 0):
            risk_score += 10.0
            risk_factors.append(f"Overall completion rate is only {completion_rate:.1f}%.")

        # Clamp Risk Score to [0.0, 100.0]
        risk_score = round(min(100.0, max(0.0, risk_score)), 1)
        health_score = round(max(0.0, 100.0 - risk_score), 1)

        # Categorize
        if risk_score <= 30.0:
            risk_level = "LOW"
        elif risk_score <= 60.0:
            risk_level = "MEDIUM"
        else:
            risk_level = "HIGH"

        if not risk_factors:
            risk_factors.append("All tasks progressing according to plan.")
            recommendations.append("Maintain current momentum.")

        return {
            "health_score": health_score,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "risk_factors": risk_factors,
            "recommendations": recommendations
        }
