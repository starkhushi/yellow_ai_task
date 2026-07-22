# AgentHub — ML service

FastAPI service that owns all OpenAI access: **streaming chat** (Responses API) and
**file uploads** (Files API). It is the only service that holds `OPENAI_KEY`.

## Endpoints
| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| `GET` | `/health` | — | `{ "status": "OK" }` |
| `POST` | `/chat` | `{ messages, system_prompt, model?, file_ids? }` | `text/plain` token stream |
| `POST` | `/files` | multipart `file` | `{ file_id, filename, bytes }` |

## Run
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set OPENAI_KEY
uvicorn app:app --reload --port 8000
```

`CHAT_MODEL` defaults to `gpt-4o-mini`. See the root [README](../README.md) for the full stack.
