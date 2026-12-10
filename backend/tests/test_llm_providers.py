"""The provider layer: order, explicit provider choice, timeouts and key cooldown."""

import httpx

import app.core.llm as llm
import app.core.gemini as old_name


def test_old_module_name_is_the_same_module():
    assert old_name is llm


def test_groq_first_then_gemini(monkeypatch):
    calls = []
    monkeypatch.setattr(llm, "_groq_generate", lambda *a: (calls.append("groq") or ("", None)))
    monkeypatch.setattr(llm, "_gemini_generate", lambda *a: (calls.append("gemini") or ("hi", "gemini-x")))
    assert llm.generate_text("q") == ("hi", "gemini-x")
    assert calls == ["groq", "gemini"]


def test_named_provider_only(monkeypatch):
    monkeypatch.setattr(llm, "_groq_generate", lambda *a: ("from groq", "groq/m"))
    monkeypatch.setattr(llm, "_gemini_generate", lambda *a: ("from gemini", "g"))
    assert llm.generate_text("q", provider="gemini") == ("from gemini", "g")
    assert llm.generate_text("q", provider="nope") == ("", None)


def test_gemini_timeout_cools_key_down_and_returns_empty(monkeypatch):
    class Boom:
        def __init__(self, *a, **k): pass
        def __enter__(self): return self
        def __exit__(self, *a): return False
        def post(self, *a, **k): raise httpx.ReadTimeout("slow")

    pool = llm.GeminiKeyPool()
    monkeypatch.setattr(pool, "get_keys", lambda: ["k1"])
    monkeypatch.setattr(llm, "key_pool", pool)
    monkeypatch.setattr(llm.httpx, "Client", Boom)
    assert llm._gemini_generate("q", None, 0.1, 10, None, 1.0, None, "image/jpeg") == ("", None)
    assert pool._cooldowns["k1"] > __import__("time").time()   # the key rests after a timeout
