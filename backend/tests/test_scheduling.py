from django.test import TestCase
from apps.scheduling.pert import calculate_pert_expected_duration, calculate_pert_variance, compute_task_pert_metrics
from apps.scheduling.cpm import CPMCalculator


class PERTTestCase(TestCase):
    """
    Tests PERT mathematical calculations against known values.
    """

    def test_pert_formula(self):
        # O = 2, M = 5, P = 14
        # E = (2 + 4*5 + 14) / 6 = (2 + 20 + 14) / 6 = 36 / 6 = 6.0
        # V = ((14 - 2) / 6) ^ 2 = (12 / 6) ^ 2 = 2 ^ 2 = 4.0
        metrics = compute_task_pert_metrics(2.0, 5.0, 14.0)
        self.assertEqual(metrics["expected_duration"], 6.0)
        self.assertEqual(metrics["variance"], 4.0)
        self.assertEqual(metrics["std_dev"], 2.0)


class CPMTestCase(TestCase):
    """
    Tests Critical Path Method with a multi-branch project network:
    A (3) ─▶ B (4) ─▶ D (6) ─▶ E (3)   [Path 1: 16 days -> CRITICAL]
     │                       ▲
     └───▶ C (2) ────────────┘         [Path 2:  8 days -> FLOAT = 8]
    """

    def test_critical_path_and_floats(self):
        tasks = [
            {"id": 1, "duration": 3.0},  # Task A
            {"id": 2, "duration": 4.0},  # Task B
            {"id": 3, "duration": 2.0},  # Task C
            {"id": 4, "duration": 6.0},  # Task D
            {"id": 5, "duration": 3.0},  # Task E
        ]
        dependencies = [
            (1, 2),  # A -> B
            (1, 3),  # A -> C
            (2, 4),  # B -> D
            (4, 5),  # D -> E
            (3, 5),  # C -> E
        ]

        calculator = CPMCalculator(tasks, dependencies)
        result = calculator.calculate()

        # Expected project duration = 16 days
        self.assertEqual(result["project_duration"], 16.0)

        # Critical path should be A (1), B (2), D (4), E (5)
        self.assertEqual(result["critical_path"], [1, 2, 4, 5])

        # Task C (3) should have float of 8.0 days and is_critical = False
        task_c = result["tasks"][3]
        self.assertEqual(task_c["float_time"], 8.0)
        self.assertFalse(task_c["is_critical"])

        # Task B (2) should have float of 0.0 and is_critical = True
        task_b = result["tasks"][2]
        self.assertEqual(task_b["float_time"], 0.0)
        self.assertTrue(task_b["is_critical"])

    def test_cycle_detection(self):
        """
        Tests that circular dependencies (A -> B -> A) raise a ValueError.
        """
        tasks = [
            {"id": 1, "duration": 3.0},
            {"id": 2, "duration": 4.0},
        ]
        dependencies = [
            (1, 2),
            (2, 1),  # Cycle!
        ]

        calculator = CPMCalculator(tasks, dependencies)
        with self.assertRaises(ValueError):
            calculator.calculate()
