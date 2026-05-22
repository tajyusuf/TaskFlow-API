# 🌌 TaskFlow — Streamline Your Daily Flow

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)](https://jwt.io)
[![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Glassmorphism](https://img.shields.io/badge/Glassmorphism-A855F7?style=for-the-badge)](https://css-tricks.com/glassmorphism-css/)

**TaskFlow** is a modern, high-performance Single Page Application (SPA) task management tool. It blends a robust, secure **Python FastAPI** backend utilizing **JWT authentication** and **PostgreSQL** with a stunning **glassmorphic dark-mode** client dashboard built purely in **HTML5, CSS3, and JavaScript**.

---

## ✨ Features

### 🔐 Authentication & Session Security
*   **Secure Sign Up & Sign In**: Centered glassmorphic cards with responsive tab-sliding transitions.
*   **JWT Token Bearer Authentication**: Restrict API endpoints securely. Tokens are securely encrypted and stored in `localStorage` for session persistence.
*   **Password Hashing**: Direct hashing utilizing industry-standard `passlib` with `bcrypt` encryption.

### 📝 Smart Task CRUD Workspace
*   **Create, Read, Update, Delete**: Track and modify daily tasks instantly.
*   **Priority Glowing Indicators**:
    *   🔴 **High Priority**: Neon Red glow boundaries.
    *   🟡 **Medium Priority**: Neon Gold glow boundaries.
    *   🔵 **Low Priority**: Neon Blue glow boundaries.
*   **Smart Categories**: Group work items with dynamically populated filter labels (e.g. Work, Personal, Shopping, Urgent).
*   **Search & Multi-Filter**: Instantly search titles and descriptions or filter tasks by Completed/Pending status, priorities, or categories.
*   **Adaptive Sorting**: Order tasks dynamically by creation time, due dates, or priority rank.

### 🎨 Stunning Premium UI/UX
*   **Elite Glassmorphism Theme**: Real-time glass panels (`backdrop-filter: blur(16px)`), overlay border lines, and dynamic glowing background neon shapes.
*   **Day Progress Ring**: Visual SVG-driven circular ring charting your ratio of finished vs total daily tasks.
*   **Micro-Animations Checklist**: Clicking checkboxes triggers a custom strike-through animation, fades completed cards, and updates sidebar indicators in real-time.
*   **Custom Toast Alerts**: Slide-in success/error toast notifications confirming user actions.

---

## 📂 Project Structure

```
TaskFlow/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── auth.py          # /auth/signup & /auth/login endpoints
│   │   │   └── tasks.py         # /tasks CRUD routes
│   │   ├── auth.py              # JWT tokens & Crypt password helpers
│   │   ├── config.py            # .env configurations loader
│   │   ├── database.py          # SQLAlchemy PostgreSQL connection pools
│   │   ├── models.py            # SQLAlchemy Declarative Models (Users, Tasks)
│   │   ├── schemas.py           # Pydantic v2 validation models
│   │   └── main.py              # Entrypoint, CORS headers & DB migration trigger
│   ├── .env                     # Local database & JWT credentials config
│   ├── requirements.txt         # Dependencies manifest
│   └── test_db.py               # Database diagnostics connection script
└── frontend/
    ├── index.html               # Semantic SPA structural layout
    ├── style.css                # Fluid CSS layout with HSL variables
    └── app.js                   # State manager, REST fetches & dynamics
```

---

## 🚀 Quick Start Guide

Ensure you have **Python 3.10+** and a running **PostgreSQL** service on your system before proceeding.

### 📦 1. Database Setup
1.  Connect to your PostgreSQL server and create a database named `taskflow`:
    ```sql
    CREATE DATABASE taskflow;
    ```

### 🐍 2. Backend Installation & Start
1.  Navigate into the `backend/` directory:
    ```bash
    cd backend
    ```
2.  Create a virtual environment:
    ```bash
    python -m venv .venv
    ```
3.  Activate the virtual environment:
    *   **Windows**:
        ```powershell
        .venv\Scripts\Activate.ps1
        ```
    *   **Mac/Linux**:
        ```bash
        source .venv/bin/activate
        ```
4.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
5.  Configure your local variables inside `.env`:
    ```ini
    DATABASE_URL=postgresql://<username>:<password>@localhost:5432/taskflow
    SECRET_KEY=your_super_secret_hex_key_here
    ALGORITHM=HS256
    ACCESS_TOKEN_EXPIRE_MINUTES=60
    ```
6.  Run the diagnostic tool to confirm database connectivity:
    ```bash
    python test_db.py
    ```
7.  Launch the FastAPI server:
    ```bash
    uvicorn app.main:app --reload
    ```
    *The API will be available at [http://127.0.0.1:8000](http://127.0.0.1:8000).*
    *Access the interactive Swagger documentation at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).*

### 🌐 3. Frontend Client Launch
Since the client consists of pure HTML, CSS, and JS, you can run it via a simple web server:

1.  Navigate into the `frontend/` directory:
    ```bash
    cd ../frontend
    ```
2.  Serve the directory using Python's built-in HTTP server:
    ```bash
    python -m http.server 8080
    ```
3.  Open your browser and navigate to [http://localhost:8080](http://localhost:8080).

---

## 🛡️ API Endpoints Summary

### Authentication Router (`/auth`)
*   `POST /auth/signup` — Register a new account.
*   `POST /auth/login` — Sign in and obtain a JWT access token (OAuth2 form-data compatible).

### Tasks Router (`/tasks`)
*   `GET /tasks` — Retrieve all tasks for the logged-in user.
*   `POST /tasks` — Create a new task.
*   `GET /tasks/{task_id}` — Get details of a specific task.
*   `PUT /tasks/{task_id}` — Update details or toggle completion status.
*   `DELETE /tasks/{task_id}` — Remove a task.

---

## 🎨 Visual Design Philosophy
TaskFlow is crafted to feel extremely premium, responsive, and tactile:
*   **hsl() Tailored Palette**: Smooth, customizable color tokens for gradients and transitions.
*   **True Glassmorphic Background**: Blur saturate values overlapping subtle box shadows to create spatial depth.
*   **Active UI States**: Fully customizable checkmarks, glowing priority status borders, and interactive toast animations designed for immediate visual validation.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
