# Smart Office Management System

A full-stack task and project management application built using Django REST Framework and React. The application helps project managers plan projects, break them into tasks, assign team members, manage schedules, and track project progress.

It also includes AI-assisted project planning and scheduling algorithms to make project management easier.

## What does it do?

### Project and Task Management
- Create and manage projects.
- Break projects into individual tasks.
- Set task priorities, deadlines, and dependencies.
- Track task progress and status.
- Manage tasks through a Kanban board.

### AI-Based Project Planning
- Generate a Work Breakdown Structure (WBS) using Google Gemini.
- Convert project requirements into smaller, manageable tasks.
- Generate task descriptions, required skills, duration estimates, and dependencies.
- Validate AI-generated plans before saving them.
- Includes a fallback planning mechanism when the Gemini API is unavailable.

### Smart Task Assignment
The system recommends team members for tasks based on their skills, availability, and current workload.

The assignment score considers three factors:

- Skill match – 50%
- Availability – 30%
- Workload capacity – 20%

It also provides a breakdown of the scores to help understand why a particular team member is recommended.

### PERT-Based Duration Estimation
Uses the Program Evaluation and Review Technique (PERT) to estimate how long a task might take.

It uses three estimates:
- Optimistic time (O)
- Most likely time (M)
- Pessimistic time (P)

Expected duration:

`(O + 4M + P) / 6`

It also calculates task duration variance and standard deviation.

### CPM-Based Project Scheduling
Uses the Critical Path Method (CPM) to calculate project timelines based on task dependencies.

The implementation includes:
- Dependency graph creation using NetworkX.
- Circular dependency detection.
- Topological sorting.
- Forward pass to calculate earliest start and finish times.
- Backward pass to calculate latest start and finish times.
- Float/slack calculation.
- Critical path identification.
- Overall project duration calculation.

The scheduling results are also used to display project timelines through a Gantt chart.

### Project Health and Risk Monitoring
The monitoring module evaluates the current state of a project using task progress and scheduling information.

It considers:
- Completed tasks.
- Blocked tasks.
- Overdue tasks.
- Critical path delays.
- Unassigned critical tasks.
- Overall task progress.

Based on these factors, it calculates a project health score, risk score, and risk level (LOW, MEDIUM, or HIGH). It also provides the identified risk factors and recommendations.

### Dashboard and Team Management
- Project overview and progress statistics.
- Task status and workload summaries.
- Team member profiles and skills.
- Resource allocation information.
- Project-specific task and scheduling views.

## Tech Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- Axios
- Lucide React

**Backend**
- Python
- Django
- Django REST Framework

**AI and Scheduling**
- Google Gemini API
- Pydantic
- NetworkX
- PERT
- Critical Path Method (CPM)

**Database and Documentation**
- SQLite
- PostgreSQL support
- Django ORM
- Swagger UI (drf-spectacular)

## Project Structure

```text
smart-office-mgmt/
│
├── backend/
│   ├── apps/
│   │   ├── ai/
│   │   ├── assignments/
│   │   ├── monitoring/
│   │   ├── projects/
│   │   ├── scheduling/
│   │   ├── tasks/
│   │   └── users/
│   │
│   ├── config/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   └── types/
│   │
│   └── package.json
│
├── run_all.bat
├── start_backend.bat
├── start_frontend.bat
└── .gitignore
```

## Running the Project Locally

### Requirements
- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/smart-office-mgmt.git

cd smart-office-mgmt
```

### 2. Set up the backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder:

```powershell
Copy-Item .env.example .env
```

Add your Google Gemini API key if you want to use AI-based planning.

```env
DEBUG=True
SECRET_KEY=your-secret-key
DB_ENGINE=sqlite
DATABASE_URL=
GEMINI_API_KEY=your-gemini-api-key
```

### 4. Set up the database

```bash
python manage.py migrate
```

To load sample data:

```bash
python manage.py seed_demo
```

### 5. Start the backend

```bash
python manage.py runserver
```

The backend runs at:

`http://127.0.0.1:8000/`

### 6. Set up the frontend

Open another terminal from the project root:

```bash
cd frontend

npm install

npm run dev
```

The frontend runs at:

`http://localhost:5173/`

The frontend connects to the backend at `http://127.0.0.1:8000/api` by default.

## API Documentation

Once the backend is running, the API documentation can be accessed at:

`http://127.0.0.1:8000/api/docs/`

## Running Tests

Backend:

```bash
python manage.py test
```

Frontend build:

```bash
npm run build
```

Frontend linting:

```bash
npm run lint
```

---

Built as a full-stack project to explore project management, resource allocation, AI integration, and scheduling algorithms.