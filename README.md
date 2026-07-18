# The Registrar's Ledger — Student Course Enrollment System

A full-stack student/course enrollment manager: a FastAPI backend (async
SQLAlchemy + SQLite) and a React frontend styled as a registrar's paper
ledger.

```
├── backend/                 FastAPI API
│   ├── main.py
│   └── requirements.txt
├── frontend/                 React (Vite) app
│   ├── src/
│   └── ...
└── BACKEND_FIXES.txt          Every bug found in the original backend + how it was fixed
```

Your original single-file backend has been rebuilt as `backend/main.py`.
**Every fix is explained in detail in `BACKEND_FIXES.txt`** at the project
root — read that if you want to understand exactly what was wrong and why.


## What's inside

- **Students** — add, edit, search, and remove student records
- **Courses** — add, edit, and remove courses with duration and fee
- **Enrollments** — link a student to a course, view a combined ledger of
  who's enrolled in what, and remove enrollments
- **Dashboard** — roll-up stats and recent enrollment activity

The frontend talks to the backend purely over its REST API — nothing is
hardcoded or mocked.


## 1. Run the backend

Requires Python 3.10+.

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt
uvicorn main:app --reload
```

The API starts at **http://localhost:8000**. A SQLite file (`student.db`)
is created automatically on first run — no manual database setup needed.

- Interactive API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/


## 2. Run the frontend

Requires Node.js 18+.

```bash
cd frontend
npm install
npm run dev
```

The app starts at **http://localhost:5173** and expects the backend at
`http://localhost:8000` by default.

If your backend runs somewhere else, copy `.env.example` to `.env` and set:

```
VITE_API_URL=http://your-backend-host:8000
```


## 3. Build the frontend for production

```bash
cd frontend
npm run build
```

Output goes to `frontend/dist/` — serve it with any static file host
(Nginx, Vercel, Netlify, etc.), just make sure `VITE_API_URL` points at
wherever the FastAPI backend is actually deployed.


## Tech stack

| Layer     | Choice                                             |
|-----------|-----------------------------------------------------|
| Backend   | FastAPI, SQLAlchemy 2.0 (async), aiosqlite, Pydantic v2 |
| Frontend  | React 19, Vite, Tailwind CSS, lucide-react icons, axios |
| Database  | SQLite (file-based, zero setup)                    |


## API reference

| Method | Path                                | Description                        |
|--------|--------------------------------------|-------------------------------------|
| GET    | `/`                                  | Health check                        |
| POST   | `/students`                          | Create a student                    |
| GET    | `/students`                          | List students                       |
| GET    | `/students/{id}`                     | Get one student                     |
| PATCH  | `/students/{id}`                     | Partially update a student           |
| PUT    | `/students/{id}`                     | Replace a student                   |
| DELETE | `/students/{id}`                     | Delete a student                    |
| DELETE | `/students`                          | Delete all students                 |
| GET    | `/students/{id}/enrollments`         | A student's enrollments             |
| POST   | `/courses`                           | Create a course                     |
| GET    | `/courses`                           | List courses                        |
| GET    | `/courses/{id}`                      | Get one course                      |
| PATCH  | `/courses/{id}`                      | Partially update a course            |
| PUT    | `/courses/{id}`                      | Replace a course                    |
| DELETE | `/courses/{id}`                      | Delete a course                     |
| DELETE | `/courses`                           | Delete all courses                  |
| GET    | `/courses/{id}/enrollments`          | A course's enrollments              |
| POST   | `/enrollments`                       | Enroll a student in a course        |
| GET    | `/enrollments`                       | List enrollments                    |
| GET    | `/enrollments/details`               | List enrollments with nested student + course |
| GET    | `/enrollments/{id}`                  | Get one enrollment                  |
| DELETE | `/enrollments/{id}`                  | Remove an enrollment                |
| GET    | `/enrollments/{id}/student`          | The student behind an enrollment    |


## Design notes

The frontend leans on a "registrar's ledger" visual identity — a warm
paper background, a deep emerald + gold catalog palette, Fraunces for
display type, Inter for body text, and IBM Plex Mono for IDs, dates, and
fees. Icons are all from lucide-react (crisp line icons, no emoji) to keep
things looking deliberate rather than decorative.
