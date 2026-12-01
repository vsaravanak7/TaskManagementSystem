"""
Critical Path Method (CPM) Algorithm Module.

Implements:
1. Directed Acyclic Graph (DAG) validation & Cycle Detection
2. Topological Sort
3. Forward Pass: Earliest Start (ES) and Earliest Finish (EF)
4. Backward Pass: Latest Finish (LF) and Latest Start (LS)
5. Total Float / Slack Calculation: Float = LS - ES
6. Critical Path Identification: Float == 0
"""

from typing import Dict, List, Set, Any, Tuple
import networkx as nx


class CPMCalculator:
    """
    Deterministic CPM engine operating on task networks.
    """

    def __init__(self, tasks: List[Dict[str, Any]], dependencies: List[Tuple[int, int]]):
        """
        :param tasks: List of dicts with at least 'id' and 'duration' (expected_duration).
        :param dependencies: List of (predecessor_id, successor_id) tuples.
        """
        self.tasks_dict = {t["id"]: t for t in tasks}
        self.dependencies = dependencies
        self.graph = nx.DiGraph()

        # Build Graph
        for task_id, task in self.tasks_dict.items():
            self.graph.add_node(task_id, duration=float(task.get("duration", 1.0)))

        for pred_id, succ_id in self.dependencies:
            if pred_id in self.tasks_dict and succ_id in self.tasks_dict:
                self.graph.add_edge(pred_id, succ_id)

    def validate_dag(self) -> bool:
        """
        Verifies if the dependency graph is a Directed Acyclic Graph (DAG).
        Raises ValueError if a circular dependency loop is found.
        """
        if not nx.is_directed_acyclic_graph(self.graph):
            cycles = list(nx.simple_cycles(self.graph))
            raise ValueError(f"Circular dependency detected in project tasks: {cycles}")
        return True

    def calculate(self) -> Dict[str, Any]:
        """
        Performs Forward and Backward pass calculations.
        Returns detailed scheduling metrics for every task and the critical path.
        """
        self.validate_dag()

        if not self.graph.nodes:
            return {
                "project_duration": 0.0,
                "critical_path": [],
                "tasks": {}
            }

        # 1. Topological ordering
        topo_order = list(nx.topological_sort(self.graph))

        # 2. Forward Pass: Calculate ES (Earliest Start) and EF (Earliest Finish)
        es: Dict[int, float] = {}
        ef: Dict[int, float] = {}

        for node in topo_order:
            duration = self.graph.nodes[node]["duration"]
            preds = list(self.graph.predecessors(node))
            if not preds:
                es[node] = 0.0
            else:
                es[node] = max(ef[p] for p in preds)
            ef[node] = round(es[node] + duration, 2)

        # Total Project Expected Duration is max EF of all tasks
        project_duration = max(ef.values()) if ef else 0.0

        # 3. Backward Pass: Calculate LF (Latest Finish) and LS (Latest Start)
        lf: Dict[int, float] = {}
        ls: Dict[int, float] = {}

        for node in reversed(topo_order):
            duration = self.graph.nodes[node]["duration"]
            succs = list(self.graph.successors(node))
            if not succs:
                lf[node] = project_duration
            else:
                lf[node] = min(ls[s] for s in succs)
            ls[node] = round(lf[node] - duration, 2)

        # 4. Total Float (Slack) and Critical Path identification
        results: Dict[int, Dict[str, Any]] = {}
        critical_path_tasks: List[int] = []

        for node in topo_order:
            float_time = round(ls[node] - es[node], 2)
            # Float <= 0.001 is treated as 0 (critical)
            is_critical = abs(float_time) < 0.001

            if is_critical:
                critical_path_tasks.append(node)

            results[node] = {
                "task_id": node,
                "duration": self.graph.nodes[node]["duration"],
                "earliest_start": es[node],
                "earliest_finish": ef[node],
                "latest_start": ls[node],
                "latest_finish": lf[node],
                "float_time": float_time,
                "is_critical": is_critical
            }

        return {
            "project_duration": project_duration,
            "critical_path": critical_path_tasks,
            "tasks": results
        }
