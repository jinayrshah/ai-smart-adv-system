"""Voice questions: /api/advisory/transcribe sends audio to Groq Whisper and returns text."""

from fastapi.testclient import TestClient

from app.main import app
import app.core.speech as speech

client = TestClient(app)
AUDIO = b"\x1aE\xdf\xa3" + b"\x00" * 2000  # webm header + padding


def _post(**data):
    return client.post("/api/advisory/transcribe", files={"file": ("q.webm", AUDIO, "audio/webm")}, data=data)


def test_transcribe_passes_language_and_returns_text(monkeypatch):
    seen = {}

    class FakeResp:
        status_code = 200
        text = ""
        def json(self):
            return {"text": " गेहूं में पीला रतुआ "}

    class FakeClient:
        def __init__(self, *a, **k): pass
        def __enter__(self): return self
        def __exit__(self, *a): return False
        def post(self, url, headers, data, files):
            seen.update(url=url, data=data, name=files["file"][0])
            return FakeResp()

    monkeypatch.setattr(speech.httpx, "Client", FakeClient)
    monkeypatch.setattr(speech, "get_settings", lambda: type("S", (), {"groq_api_keys": ["k1"]})())
    r = _post(language="hi-IN")
    assert r.status_code == 200 and r.json() == {"text": "गेहूं में पीला रतुआ"}
    assert seen["data"]["language"] == "hi" and seen["data"]["model"] == "whisper-large-v3"


def test_transcribe_without_key_is_503(monkeypatch):
    monkeypatch.setattr(speech, "get_settings", lambda: type("S", (), {"groq_api_keys": []})())
    assert _post().status_code == 503


def test_transcribe_rejects_non_audio_and_empty():
    r = client.post("/api/advisory/transcribe", files={"file": ("x.png", AUDIO, "image/png")})
    assert r.status_code == 415
    r = client.post("/api/advisory/transcribe", files={"file": ("q.webm", b"abc", "audio/webm")})
    assert r.status_code == 400
