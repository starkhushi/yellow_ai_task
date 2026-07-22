# AgentHub — Backend API

Express + MongoDB API. Owns auth (JWT), users, projects/agents, prompts and conversations.
Proxies streaming chat to the ML service and persists history.

## Layout
```
src/
  config/       env loading
  db/           mongoose connection
  models/       User, Project, Conversation
  services/     token, hash, user, project, conversation, ml-client
  controllers/  auth, project, conversation (+ streaming chat)
  routes/       auth, project, conversation
  middlewares/  auth (JWT), validate, error, uploader
  container.js  wires models → services → controllers (DI)
  index.js      app entry
```

## Run
```bash
npm install
cp .env.example .env    # MONGODB_URL, ACCESS_TOKEN_SECRET, ML_BASE_URL
npm run dev             # http://localhost:5000
```

Routes and env are documented in the root [README](../README.md).
