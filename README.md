# AgentHub — Minimal Chatbot Platform

A small but complete chatbot platform. Users sign up, create **agents** (projects) with
their own system prompt, model and knowledge files, and chat with them through a streaming
interface powered by the **OpenAI Responses API**.

Built as three independently deployable services, mirroring a real production split:

| Folder | Stack | Responsibility |
| --- | --- | --- |
| [`ml/`](./ml) | Python · FastAPI · OpenAI SDK | Streams chat completions and uploads files to OpenAI. The **only** service that holds the OpenAI key. |
| [`backend/`](./backend) | Node · Express · MongoDB · JWT | Auth, users, projects/agents, prompts, conversations. Proxies streaming chat and persists history. |
| [`frontend/`](./frontend) | React · Vite · Tailwind · Redux · React Query | Auth, agent dashboard, agent settings, streaming chat UI. |

> **Request flow:** `frontend → backend (auth + persistence) → ml (OpenAI streaming) → back up the chain`.
> The browser never sees the OpenAI key.

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the design rationale.

---

## Features

- 🔐 JWT auth — register + login with email/password (bcrypt-hashed).
- 🤖 Create agents/projects per user, each with a **system prompt** + model choice.
- 💬 Real-time **streaming** chat; full history persisted per conversation.
- 📎 Upload files into an agent via the **OpenAI Files API** (good-to-have).
- 🧩 Clean layered design (controllers → services → models) built to extend.

---

## Run locally

**Prerequisites:** Node 20+, Python 3.11+, a MongoDB URL (local or [Atlas](https://www.mongodb.com/atlas) free tier), and an OpenAI API key.

### 1. ML service
```bash
cd ml
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # then set OPENAI_KEY
uvicorn app:app --reload --port 8000
```

### 2. Backend API
```bash
cd backend
npm install
cp .env.example .env        # set MONGODB_URL, ACCESS_TOKEN_SECRET, ML_BASE_URL
npm run dev                 # http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api/v1
npm run dev                 # http://localhost:5173
```

Open http://localhost:5173, create an account, add an agent, and start chatting.

---

## Deploy (free tier)

- **Database:** MongoDB Atlas free cluster → copy the connection string.
- **Backend + ML:** push this repo to GitHub, then in [Render](https://render.com) create a
  **Blueprint** from the root [`render.yaml`](./render.yaml). Set the secret env vars it asks
  for (`OPENAI_KEY`, `MONGODB_URL`, `ML_BASE_URL` = the ML service's URL, `FRONTEND_URL`).
- **Frontend:** import `frontend/` into [Vercel](https://vercel.com), set
  `VITE_API_URL=https://<your-backend>.onrender.com/api/v1`, deploy.

> ⚠️ **Never commit real keys.** Every service reads secrets from environment variables only;
> `.env` files are git-ignored. Rotate any key that has been shared in plaintext.

---

## API overview

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Create account → `{ user, token }` |
| `POST` | `/api/v1/auth/login` | Login → `{ user, token }` |
| `GET` | `/api/v1/auth/me` | Current user |
| `GET/POST` | `/api/v1/projects` | List / create agents |
| `GET/PUT/DELETE` | `/api/v1/projects/:id` | Read / update / delete an agent |
| `POST` | `/api/v1/projects/:id/files` | Upload a file to the agent |
| `GET/POST` | `/api/v1/projects/:id/conversations` | List / create conversations |
| `GET/DELETE` | `/api/v1/conversations/:id` | Read / delete a conversation |
| `POST` | `/api/v1/conversations/:id/chat` | **Streamed** chat reply |

All routes except register/login require `Authorization: Bearer <token>`.
