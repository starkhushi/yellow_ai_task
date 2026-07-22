# Architecture

## Overview

AgentHub is split into three services so that each layer can scale, deploy and fail
independently — the same separation a production chatbot platform would use.

```
┌────────────┐    HTTPS/JWT     ┌────────────┐   HTTP (JSON)   ┌────────────┐
│  Frontend  │ ───────────────▶ │  Backend   │ ──────────────▶ │    ML      │ ──▶ OpenAI
│  (React)   │ ◀─────────────── │ (Express)  │ ◀────────────── │ (FastAPI)  │
└────────────┘   text/plain     └─────┬──────┘   text/plain    └────────────┘
                  stream               │            stream
                                       ▼
                                 ┌────────────┐
                                 │  MongoDB   │
                                 └────────────┘
```

- **Frontend** holds no secrets. It stores only the JWT (redux-persist) and talks to the backend.
- **Backend** owns identity, authorization, and all persistence. It proxies chat to the ML
  service and keeps conversation history.
- **ML service** is the single trust boundary for the OpenAI key. Swapping OpenAI for
  OpenRouter or a local model is a change in this one service only.

## Data model (MongoDB)

- **User** — `fullName`, `email` (unique), `password` (bcrypt hash).
- **Project** (an *agent*) — belongs to a user; holds `name`, `description`, `systemPrompt`,
  `model`, and an array of uploaded `files` (OpenAI file ids).
- **Conversation** — belongs to a user + project; embeds an ordered `messages` array
  (`role`, `content`). Embedding messages keeps a chat a single-document read/write.

Ownership is enforced on every query (`{ _id, userId }`), so users can never touch another
user's data even with a valid token.

## Request lifecycle: a chat message

1. Browser `POST /conversations/:id/chat` with the JWT and the user's message.
2. Backend verifies the JWT, loads the conversation **and** its parent agent (checking ownership),
   appends the user message, and saves.
3. Backend calls the ML service with the full message history + the agent's system prompt,
   model and file ids.
4. ML calls `client.responses.create(..., stream=True)` and yields text deltas.
5. Backend pipes those deltas straight to the browser (`text/plain` stream) while accumulating them.
6. On completion the assembled assistant reply is persisted. If the client disconnects, an
   `AbortController` cancels the upstream OpenAI call so no work is wasted.

## How the non-functional requirements are met

**Scalability** — All three services are stateless (auth is a stateless JWT; no server
sessions), so each scales horizontally behind a load balancer. State lives in MongoDB, which
scales independently. Conversations are indexed by `userId` and `projectId`.

**Security** — Passwords are bcrypt-hashed; auth is short-lived JWTs. The OpenAI key lives only
in the ML service and is never exposed to the browser or committed to source (`.env` files are
git-ignored, `.env.example` ships placeholders). Every data access is scoped to the owner.
CORS is restricted to the configured frontend origin.

**Extensibility** — A strict layered structure (routes → controllers → services → models) with
dependency injection (`container.js`) means new capabilities — analytics, teams, RAG vector
search, more providers — are added by dropping in a new service/route without touching existing
ones. The ML service is provider-agnostic behind a thin `stream_chat` interface.

**Performance** — Responses **stream token-by-token** end to end, so time-to-first-token is low
regardless of total length. The default model (`gpt-4o-mini`) is fast and cheap. Message
history is a single embedded document, so loading a chat is one indexed read.

**Reliability** — A central async error handler returns consistent JSON errors; the streaming
path degrades gracefully (client disconnects abort the upstream call, upstream failures surface
an inline error instead of hanging), and validation (`express-validator`) rejects bad input
early. Nothing is persisted for an assistant turn unless content actually arrived.

## Tech choices

- **Express + Mongoose** — minimal, well-understood, matches the layered/DI pattern.
- **FastAPI** — first-class streaming (`StreamingResponse`) and the cleanest OpenAI SDK usage.
- **React + Vite + React Query** — fast dev loop; React Query handles server cache, `fetch` +
  `ReadableStream` handles the token stream that axios can't.
- **JWT over sessions** — keeps every service stateless and trivially horizontally scalable.
