# Intelligent Web Dashboard (`fullstack-ai-app`)

End-to-end full-stack web application built with **React + Vite**, **Python + Flask**, **MongoDB + PyMongo**, **Chart.js**, **Pillow**, **Web Speech API**, and **Docker**, implementing Experiments 5–12 from the syllabus.

---

## Architecture

`Browser (React + Vite + Chart.js + Web Speech API)` → `Axios REST Client` → `Flask API` → `MongoDB (PyMongo)`

### Folder Structure

```text
fullstack-ai-app/
├── frontend/
│   ├── src/
│   │   ├── components/    # Navbar, Sidebar, StatCard, ChartPanel, FileUploader, DataTable
│   │   ├── pages/         # Home, Dashboard, Sentiment, ImageClassifier, History
│   │   ├── services/      # api.js (Axios client)
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── nginx.conf
│   └── Dockerfile
├── backend/
│   ├── routes/            # health, predictions CRUD, sentiment, classify, stats
│   ├── services/          # sentiment_service.py, image_service.py
│   ├── models/            # schemas.py
│   ├── tests/             # test_api.py
│   ├── app.py
│   ├── db.py
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## Experiments 5–12 Implemented

| Exp | Feature | Implementation |
| --- | --- | --- |
| **5** | Flask API + MongoDB | `backend/app.py`, `backend/db.py`, `/api/health`, `/api/predictions` CRUD |
| **6** | React → Flask Sentiment API | `frontend/src/pages/Sentiment.jsx` + `POST /api/sentiment` |
| **7** | Performance Dashboard | `frontend/src/pages/Dashboard.jsx` + `ChartPanel.jsx` + `GET /api/stats` |
| **8** | Image Classification UI | `frontend/src/pages/ImageClassifier.jsx` + `FileUploader.jsx` + `POST /api/classify` |
| **9** | Web Speech API | Browser `SpeechRecognition` voice-to-text in `Sentiment.jsx` |
| **10** | Integrated Application | Responsive multi-page React Router dashboard with shared layout |
| **11** | Dockerization | `backend/Dockerfile`, multi-stage `frontend/Dockerfile`, `docker-compose.yml` |
| **12** | Cloud Deployment Ready | `.env.example`, `VITE_API_URL`, restrictive `FRONTEND_ORIGIN` CORS, `gunicorn` |

---

## Local Setup & Run Commands

### 1. Backend (Flask)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
copy .env.example .env
flask --app app run --debug --port 5000
```

Run backend tests:

```powershell
pytest
```

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check Flask API and MongoDB connection status |
| `GET` | `/api/predictions` | List saved prediction documents (`?type=sentiment\|image`) |
| `POST` | `/api/predictions` | Create a prediction record |
| `PUT` | `/api/predictions/<id>` | Update a prediction label or text |
| `DELETE` | `/api/predictions/<id>` | Delete a prediction record |
| `POST` | `/api/sentiment` | Analyze text sentiment and store result |
| `POST` | `/api/classify` | Upload `image` (`multipart/form-data`) and classify scene |
| `GET` | `/api/stats` | Return accuracy runs, sentiment counts, confusion matrix |

---

## Docker (Experiment 11)

```bash
docker compose up --build
```

- Frontend (Nginx): `http://localhost:8080`
- Backend (Flask + Gunicorn): `http://localhost:5000/api/health`
- MongoDB: `mongodb://localhost:27017`

---

## Cloud Deployment Guide (Experiment 12)

1. **Database (MongoDB Atlas):** Create a free cluster, database user, and network allowlist; copy the SRV URI.
2. **Backend (Render / AWS):** Deploy `backend/` with start command `gunicorn --bind 0.0.0.0:$PORT app:app` and set environment variables:
   - `MONGO_URI=<your-atlas-uri>`
   - `DB_NAME=ai_fullstack`
   - `FRONTEND_ORIGIN=https://<your-vercel-domain>`
   - `ALLOW_MEMORY_FALLBACK=false`
3. **Frontend (Vercel):** Deploy `frontend/` with build command `npm run build`, output directory `dist`, and environment variable:
   - `VITE_API_URL=https://<your-backend-domain>/api`
