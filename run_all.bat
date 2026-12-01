@echo off
echo ========================================================
echo Launching PlanCraft: AI-Assisted Smart Task Planning
echo ========================================================
start "PlanCraft Backend (Django)" cmd /k "start_backend.bat"
start "PlanCraft Frontend (React)" cmd /k "start_frontend.bat"
echo Services started!
echo Backend Swagger API: http://127.0.0.1:8000/api/docs/
echo Frontend Dashboard:   http://localhost:5173
