from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from apps.users.models import User, Skill, UserSkill
from apps.projects.models import Project, ProjectMember
from apps.tasks.models import Task, TaskDependency
from apps.assignments.services import AssignmentService
from apps.scheduling.services import SchedulingService
from apps.monitoring.services import MonitoringService


class Command(BaseCommand):
    help = "Seeds database with realistic demo users, skills, projects, tasks, and dependencies"

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING("Seeding demo data..."))

        # 1. Create Skills
        skills_data = [
            ("Python", "Backend"),
            ("React", "Frontend"),
            ("PostgreSQL", "Database"),
            ("Testing", "QA"),
            ("DevOps", "Infrastructure"),
            ("UI/UX", "Design"),
            ("Machine Learning", "AI"),
        ]
        skills_dict = {}
        for name, category in skills_data:
            skill, _ = Skill.objects.get_or_create(name=name, defaults={"category": category})
            skills_dict[name] = skill

        # 2. Create Users
        users_data = [
            {"username": "priya@company.com", "email": "priya@company.com", "name": "Priya Sharma", "role": "PROJECT_MANAGER"},
            {"username": "arun@company.com", "email": "arun@company.com", "name": "Arun Kumar", "role": "TEAM_MEMBER"},
            {"username": "rahul@company.com", "email": "rahul@company.com", "name": "Rahul Verma", "role": "TEAM_MEMBER"},
            {"username": "sneha@company.com", "email": "sneha@company.com", "name": "Sneha Patel", "role": "TEAM_MEMBER"},
            {"username": "vikram@company.com", "email": "vikram@company.com", "name": "Vikram Singh", "role": "TEAM_MEMBER"},
        ]
        users_dict = {}
        for u in users_data:
            user, created = User.objects.get_or_create(
                email=u["email"],
                defaults={"username": u["username"], "name": u["name"], "role": u["role"]}
            )
            if created:
                user.set_password("demo1234")
                user.save()
            users_dict[u["name"]] = user

        # 3. Assign User Skills
        user_skills_map = {
            "Priya Sharma": [("Python", 90), ("React", 85), ("PostgreSQL", 85)],
            "Arun Kumar": [("Python", 95), ("PostgreSQL", 92), ("DevOps", 75)],
            "Rahul Verma": [("React", 92), ("UI/UX", 88), ("Testing", 70)],
            "Sneha Patel": [("Testing", 96), ("Python", 78), ("DevOps", 70)],
            "Vikram Singh": [("DevOps", 95), ("PostgreSQL", 88), ("Python", 82)],
        }
        for user_name, skill_list in user_skills_map.items():
            user = users_dict[user_name]
            for s_name, prof in skill_list:
                UserSkill.objects.get_or_create(
                    user=user,
                    skill=skills_dict[s_name],
                    defaults={"proficiency": prof}
                )

        # 4. Create Project
        today = timezone.now().date()
        project, _ = Project.objects.get_or_create(
            name="Movie Ticket Booking Platform",
            defaults={
                "description": "High-throughput seat reservation and digital ticketing portal with payment integration and seat locking.",
                "deadline": today + timedelta(days=25),
                "status": "ACTIVE",
                "created_by": users_dict["Priya Sharma"]
            }
        )

        # 5. Add Project Members with Availability %
        member_availability = {
            "Priya Sharma": ("LEAD", 100.0),
            "Arun Kumar": ("DEVELOPER", 70.0),
            "Rahul Verma": ("DEVELOPER", 80.0),
            "Sneha Patel": ("QA", 90.0),
            "Vikram Singh": ("DEVELOPER", 60.0),
        }
        for user_name, (role, avail) in member_availability.items():
            ProjectMember.objects.get_or_create(
                project=project,
                user=users_dict[user_name],
                defaults={"role": role, "availability_percentage": avail}
            )

        # 6. Create Tasks with PERT Estimates
        tasks_data = [
            {
                "title": "System Architecture & API Specs",
                "description": "Define endpoints, seat locking mechanism, and database schema.",
                "skill": "Python",
                "O": 2.0, "M": 3.0, "P": 5.0,
                "status": "COMPLETED",
                "progress": 100.0,
                "assignee": "Priya Sharma"
            },
            {
                "title": "PostgreSQL Schema & High-Concurrency Locking",
                "description": "Create seat state tables, indices, and Redis lock integration.",
                "skill": "PostgreSQL",
                "O": 2.0, "M": 4.0, "P": 7.0,
                "status": "IN_PROGRESS",
                "progress": 65.0,
                "assignee": "Arun Kumar"
            },
            {
                "title": "Booking & Seat Reservation APIs",
                "description": "Develop Django REST endpoints for movie listings, seat layout, and checkout.",
                "skill": "Python",
                "O": 3.0, "M": 6.0, "P": 10.0,
                "status": "IN_PROGRESS",
                "progress": 40.0,
                "assignee": "Arun Kumar"
            },
            {
                "title": "Interactive Cinema Seat Map UI",
                "description": "Build interactive SVG seat grid in React with real-time seat status updates.",
                "skill": "React",
                "O": 3.0, "M": 5.0, "P": 8.0,
                "status": "IN_PROGRESS",
                "progress": 50.0,
                "assignee": "Rahul Verma"
            },
            {
                "title": "Payment Gateway & Ticket Generation",
                "description": "Integrate Stripe/UPI payments and generate QR code digital passes.",
                "skill": "Python",
                "O": 2.0, "M": 4.0, "P": 6.0,
                "status": "TODO",
                "progress": 0.0,
                "assignee": "Vikram Singh"
            },
            {
                "title": "Load Testing & Concurrency Benchmark",
                "description": "Stress-test concurrent booking spikes (10,000 requests/sec).",
                "skill": "Testing",
                "O": 2.0, "M": 3.0, "P": 6.0,
                "status": "TODO",
                "progress": 0.0,
                "assignee": "Sneha Patel"
            },
            {
                "title": "Cloud Deployment & CDN Configuration",
                "description": "Setup Docker containers, Nginx reverse proxy, and CDN caching.",
                "skill": "DevOps",
                "O": 1.0, "M": 2.0, "P": 4.0,
                "status": "TODO",
                "progress": 0.0,
                "assignee": "Vikram Singh"
            }
        ]

        created_tasks = {}
        for t_info in tasks_data:
            task, created = Task.objects.get_or_create(
                project=project,
                title=t_info["title"],
                defaults={
                    "description": t_info["description"],
                    "required_skill": skills_dict[t_info["skill"]],
                    "optimistic_duration": t_info["O"],
                    "most_likely_duration": t_info["M"],
                    "pessimistic_duration": t_info["P"],
                    "status": t_info["status"],
                    "progress_percentage": t_info["progress"],
                    "planned_start": today,
                    "planned_end": today + timedelta(days=int(t_info["M"]))
                }
            )
            task.calculate_pert()
            task.save()
            created_tasks[t_info["title"]] = (task, t_info["assignee"])

        # 7. Establish Dependencies
        dependencies = [
            ("System Architecture & API Specs", "PostgreSQL Schema & High-Concurrency Locking"),
            ("System Architecture & API Specs", "Interactive Cinema Seat Map UI"),
            ("PostgreSQL Schema & High-Concurrency Locking", "Booking & Seat Reservation APIs"),
            ("Booking & Seat Reservation APIs", "Payment Gateway & Ticket Generation"),
            ("Interactive Cinema Seat Map UI", "Load Testing & Concurrency Benchmark"),
            ("Payment Gateway & Ticket Generation", "Load Testing & Concurrency Benchmark"),
            ("Load Testing & Concurrency Benchmark", "Cloud Deployment & CDN Configuration"),
        ]

        for pred_title, succ_title in dependencies:
            pred_task, _ = created_tasks[pred_title]
            succ_task, _ = created_tasks[succ_title]
            TaskDependency.objects.get_or_create(predecessor=pred_task, successor=succ_task)

        # 8. Assign Candidates via AssignmentService
        for title, (task, assignee_name) in created_tasks.items():
            user = users_dict[assignee_name]
            AssignmentService.assign_task_to_user(task.id, user.id, is_ai_recommended=True)

        # 9. Compute Schedules & Health
        SchedulingService.calculate_and_save_project_schedule(project.id)
        MonitoringService.evaluate_and_save_project_health(project.id)

        self.stdout.write(self.style.SUCCESS("Demo data successfully seeded!"))
