"""AgentHub ML service — OpenAI-backed chat streaming + file uploads."""
import traceback
from typing import Annotated, List, Dict, Optional

from fastapi import FastAPI, Body, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from config import PORT
from llm import stream_chat, upload_file

app = FastAPI(title="AgentHub ML")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "OK"}


@app.post("/chat")
def chat(
    messages: Annotated[List[Dict], Body()],
    system_prompt: Annotated[str, Body()] = "",
    model: Annotated[Optional[str], Body()] = None,
    file_ids: Annotated[Optional[List[str]], Body()] = None,
):
    """Stream the assistant reply as raw text/plain deltas."""
    def generate():
        try:
            for delta in stream_chat(messages, system_prompt, model, file_ids):
                yield delta
        except Exception as exc:  # surface errors inline so the client isn't left hanging
            yield f"\n[error] {exc}"

    return StreamingResponse(generate(), media_type="text/plain")


@app.post("/files")
async def files(file: UploadFile = File(...)):
    """Upload a file to OpenAI and return its file id."""
    try:
        data = await file.read()
        return upload_file(file.filename, data, file.content_type)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=PORT)
