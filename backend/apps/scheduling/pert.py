"""
PERT (Program Evaluation and Review Technique) Mathematical Module.

Formulas:
- Expected Duration: E = (O + 4M + P) / 6
- Variance:          V = ((P - O) / 6) ^ 2
- Standard Dev:      SD = sqrt(V) = (P - O) / 6
"""

import math
from typing import Dict


def calculate_pert_expected_duration(
    optimistic: float,
    most_likely: float,
    pessimistic: float
) -> float:
    """
    Computes the weighted expected duration (E) using PERT Beta distribution.
    Formula: E = (O + 4M + P) / 6
    """
    if optimistic < 0 or most_likely < 0 or pessimistic < 0:
        raise ValueError("Durations cannot be negative.")
    if not (optimistic <= most_likely <= pessimistic):
        # Graceful adjustment if user inputs approximate estimates
        pessimistic = max(optimistic, most_likely, pessimistic)
        optimistic = min(optimistic, most_likely, pessimistic)
    
    e = (optimistic + 4.0 * most_likely + pessimistic) / 6.0
    return round(e, 2)


def calculate_pert_variance(
    optimistic: float,
    pessimistic: float
) -> float:
    """
    Computes the variance (V) of task duration.
    Formula: V = ((P - O) / 6) ^ 2
    """
    pessimistic = max(optimistic, pessimistic)
    variance = ((pessimistic - optimistic) / 6.0) ** 2
    return round(variance, 4)


def compute_task_pert_metrics(
    optimistic: float,
    most_likely: float,
    pessimistic: float
) -> Dict[str, float]:
    """
    Calculates expected duration, variance, and standard deviation.
    """
    expected = calculate_pert_expected_duration(optimistic, most_likely, pessimistic)
    variance = calculate_pert_variance(optimistic, pessimistic)
    std_dev = round(math.sqrt(variance), 4)

    return {
        "expected_duration": expected,
        "variance": variance,
        "std_dev": std_dev
    }
