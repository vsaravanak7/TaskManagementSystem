from rest_framework.test import APITestCase
from rest_framework import status
from apps.users.models import User, Skill, UserSkill
from apps.projects.models import Project, ProjectMember
from apps.tasks.models import Task, TaskDependency
from apps.assignments.services import AssignmentService


class ApiEndpointsTestCase(APITestCase):

    def setUp(self):
        self.skill = Skill.objects.create(name="Python", category="Backend")
        self.user = User.objects.create(email="dev@test.com", username="dev@test.com", name="Test Dev")
        UserSkill.objects.create(user=self.user, skill=self.skill, proficiency=90)
        
        self.project = Project.objects.create(name="Test Platform", status="ACTIVE")
        ProjectMember.objects.create(project=self.project, user=self.user, availability_percentage=80.0)

        self.task1 = Task.objects.create(
            project=self.project,
            title="Setup DB",
            required_skill=self.skill,
            optimistic_duration=2.0,
            most_likely_duration=3.0,
            pessimistic_duration=6.0,
            status="TODO"
        )
        self.task2 = Task.objects.create(
            project=self.project,
            title="Build APIs",
            required_skill=self.skill,
            optimistic_duration=3.0,
            most_likely_duration=5.0,
            pessimistic_duration=9.0,
            status="TODO"
        )
        TaskDependency.objects.create(predecessor=self.task1, successor=self.task2)

    def test_get_projects(self):
        response = self.client.get('/api/projects/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)

    def test_get_project_schedule(self):
        response = self.client.get(f'/api/projects/{self.project.id}/schedule/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("project_duration_days", response.data)
        self.assertIn("critical_path_task_ids", response.data)
        # Both task1 and task2 in sequence should be critical
        self.assertEqual(response.data["critical_path_task_ids"], [self.task1.id, self.task2.id])

    def test_get_task_candidates(self):
        response = self.client.get(f'/api/tasks/{self.task1.id}/candidates/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["candidates"]), 1)
        candidate = response.data["candidates"][0]
        self.assertEqual(candidate["user_name"], "Test Dev")
        self.assertGreater(candidate["score"], 0.7)

    def test_get_project_health(self):
        response = self.client.get(f'/api/projects/{self.project.id}/health/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("health_score", response.data)
        self.assertIn("risk_level", response.data)

    def test_ai_generate_wbs_plan(self):
        response = self.client.post('/api/ai/generate-plan/', {
            "title": "Hospital Management Portal",
            "objective": "Build doctor-patient appointment booking, medical records, and billing."
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("tasks", response.data)
        self.assertGreaterEqual(len(response.data["tasks"]), 5)
