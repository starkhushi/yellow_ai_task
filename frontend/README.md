# AgentHub — Frontend

React + Vite single-page app: auth, agent dashboard, agent settings (system prompt, model,
file uploads), and a streaming chat interface.

- **State:** Redux Toolkit + redux-persist (JWT), React Query (server cache).
- **Streaming:** `fetch` + `ReadableStream` reads the backend's `text/plain` token stream.
- **Styling:** Tailwind CSS v4.

## Run
```bash
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:5000/api/v1
npm run dev             # http://localhost:5173
```

## Build
```bash
npm run build           # outputs dist/
```

Deploy on Vercel — see the root [README](../README.md).
