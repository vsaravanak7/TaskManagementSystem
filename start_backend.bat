@echo off
echo ========================================================
echo Starting PlanCraft Django REST Backend on http://127.0.0.1:8000
echo ========================================================
cd backend
..\venv\Scripts\python.exe manage.py runserver 8000
pause
