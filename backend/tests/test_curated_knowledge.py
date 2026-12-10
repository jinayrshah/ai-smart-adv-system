"""The curated rice/cotton knowledge file loads and is found for the questions farmers ask."""

import pytest

from app.domain.advisory.retrieve import retrieve
from jobs.seed_knowledge import load_documents


def test_knowledge_files_are_well_formed():
    docs = load_documents()
    assert docs
    for d in docs:
        assert d["doc_type"] in {"agronomy_pop", "disease_treatment"}
        assert d["source_url"].startswith("https://") and d["license_note"]
        text = " ".join(d["passages"]).lower()
        for banned in ("endosulfan", "monocrotophos", "streptocycline"):
            assert banned not in text or "never" in text or "no longer" in text


@pytest.mark.parametrize("crop,query,expect", [
    ("Rice", "Dead hearts and white ears in my paddy. What to spray?", "stem borer"),
    ("Rice", "Rusty brown patches on young paddy leaves after transplanting.", "zinc"),
    ("Rice", "Paddy plants drying in circular patches, hoppers at the base.", "plant hopper"),
    ("Cotton", "Cotton leaves turning red. Why?", "magnesium"),
    ("Cotton", "Pink worms inside cotton bolls. How to control?", "pink bollworm"),
    ("Cotton", "Many small white flies under cotton leaves, leaves sticky.", "whitefly"),
])
def test_curated_passages_are_retrieved(crop, query, expect, monkeypatch):
    # curated passages are stored without vectors offline, so test the keyword path
    monkeypatch.setattr("app.domain.advisory.retrieve.get_gemini_embedding", lambda **_: None)
    chunks = retrieve(query, crop=crop, top_k=3)
    assert any(expect in c.chunk_text.lower() for c in chunks), [c.chunk_text[:60] for c in chunks]
