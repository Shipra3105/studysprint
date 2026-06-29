# StudySprint

A study productivity app built with React + Redux Toolkit (frontend) and Django REST Framework (backend).

## Features
- JWT authentication (register, login, logout, protected routes)
- Subject management with custom colors
- Task management with priority, due dates, and filters
- Pomodoro timer with Redux state + session auto-save
- Dashboard with Recharts weekly stats
- Focus session history

## Stack
**Frontend:** React, Redux Toolkit, React Redux, React Router, Axios, Recharts  
**Backend:** Django, Django REST Framework, SimpleJWT, django-cors-headers, SQLite

---

## Quick Start

### Backend

```bash
cd backend
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers
python manage.py migrate
python manage.py runserver
```

The API runs at `http://localhost:8000/api/`

### Frontend

```bash
cd frontend
npm install
npm start
```

The app opens at `http://localhost:3000`

---

## API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/register/ | Register new user |
| POST | /api/token/ | Obtain JWT tokens |
| POST | /api/token/refresh/ | Refresh access token |
| GET | /api/me/ | Current user info |
| GET/POST | /api/subjects/ | List/create subjects |
| GET/PATCH/DELETE | /api/subjects/:id/ | Subject detail |
| GET/POST | /api/tasks/ | List/create tasks (filter by subject, priority, completed, due_date) |
| GET/PATCH/DELETE | /api/tasks/:id/ | Task detail |
| GET/POST | /api/sessions/ | List/create focus sessions |
| GET | /api/dashboard/ | Dashboard statistics |

## Project Structure

```
studysprint/
├── backend/
│   ├── config/         # Django project settings & URLs
│   ├── api/            # Models, views, serializers, URLs
│   └── manage.py
└── frontend/
    └── src/
        ├── app/        # Redux store
        ├── features/   # auth, subjects, tasks, timer, sessions, dashboard slices
        ├── pages/      # LoginPage, RegisterPage, DashboardPage, SubjectsPage, TasksPage, TimerPage
        ├── components/ # Layout (sidebar + outlet)
        └── utils/      # Axios instance with JWT interceptors
```
