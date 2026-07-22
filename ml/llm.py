"""Thin wrapper around the OpenAI SDK: streaming chat + file uploads."""
from openai import OpenAI

from config import OPENAI_KEY, CHAT_MODEL

client = OpenAI(api_key=OPENAI_KEY)


def _build_input(messages, file_ids):
    """Convert chat history into the Responses API `input` format.

    Uploaded files (if any) are attached to the latest user turn so the
    model can read them alongside the question.
    """
    payload = []
    for i, msg in enumerate(messages):
        role = msg.get("role", "user")
        # Assistant turns in the history must use output_text; user turns use input_text.
        text_type = "output_text" if role == "assistant" else "input_text"
        content = [{"type": text_type, "text": msg.get("content", "")}]
        is_last_user = role == "user" and i == len(messages) - 1
        if is_last_user and file_ids:
            content += [{"type": "input_file", "file_id": fid} for fid in file_ids]
        payload.append({"role": role, "content": content})
    return payload


def stream_chat(messages, system_prompt="", model=None, file_ids=None):
    """Yield text deltas from the OpenAI Responses API as they arrive."""
    stream = client.responses.create(
        model=model or CHAT_MODEL,
        instructions=system_prompt or "You are a helpful assistant.",
        input=_build_input(messages, file_ids or []),
        stream=True,
    )
    for event in stream:
        if event.type == "response.output_text.delta":
            yield event.delta


def upload_file(filename, data, mime_type):
    """Push a file to the OpenAI Files API and return its metadata."""
    result = client.files.create(
        file=(filename, data, mime_type),
        purpose="user_data",
    )
    return {"file_id": result.id, "filename": result.filename, "bytes": result.bytes}
