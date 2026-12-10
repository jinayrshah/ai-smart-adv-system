"""
Load the curated knowledge files in backend/knowledge/*.yaml into the advisory
knowledge base (rag_documents + rag_chunks in Supabase).

Re-running is safe: a document with the same title is deleted (its chunks cascade)
and inserted again. Passages get a Gemini embedding when GEMINI_API_KEY works;
otherwise they are stored without one and are found by keyword search only.

    python -m jobs.seed_knowledge            # write to Supabase
    python -m jobs.seed_knowledge --local    # refresh the offline fixture instead
"""

import argparse
import logging
import sys
from pathlib import Path
from typing import Any

import yaml

KNOWLEDGE_DIR = Path(__file__).resolve().parent.parent / "knowledge"

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("seed_knowledge")


def load_documents(directory: Path = KNOWLEDGE_DIR) -> list[dict[str, Any]]:
    docs: list[dict[str, Any]] = []
    for path in sorted(directory.glob("*.yaml")):
        data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        for doc in data.get("documents", []):
            passages = [" ".join(p.split()) for p in doc.get("passages", []) if p and p.strip()]
            if not doc.get("title") or not passages:
                raise ValueError(f"{path.name}: every document needs a title and passages")
            docs.append({**doc, "passages": passages})
    return docs


def _embed(text: str) -> list[float] | None:
    from app.domain.advisory.embeddings import get_gemini_embedding
    return get_gemini_embedding(text=text, task_type="RETRIEVAL_DOCUMENT")


def seed_supabase(docs: list[dict[str, Any]]) -> int:
    from app.data.mandi.repository import get_supabase_client

    client = get_supabase_client()
    total, unembedded = 0, 0
    for doc in docs:
        client.table("rag_documents").delete().eq("title", doc["title"]).execute()
        row = client.table("rag_documents").insert({
            "title": doc["title"],
            "doc_type": doc["doc_type"],
            "crop": doc.get("crop"),
            "state": doc.get("state"),
            "source_url": doc["source_url"],
            "license_note": doc["license_note"],
            "version_tag": doc.get("version_tag"),
        }).execute().data[0]
        chunks = []
        for i, text in enumerate(doc["passages"]):
            emb = _embed(text)
            unembedded += emb is None
            chunks.append({"document_id": row["id"], "crop": doc.get("crop"), "doc_type": doc["doc_type"],
                           "chunk_text": text, "chunk_index": i, "page_number": i + 1, "embedding": emb})
        client.table("rag_chunks").insert(chunks).execute()
        total += len(chunks)
        logger.info(f"Stored {len(chunks)} passages: {doc['title']}")
    if unembedded:
        logger.warning(f"{unembedded}/{total} passages have no embedding (keyword search only).")

    # What the live knowledge base now holds, by crop and type
    rows = client.table("rag_chunks").select("crop,doc_type").limit(10000).execute().data or []
    counts: dict[tuple, int] = {}
    for r in rows:
        k = (r.get("crop") or "all crops", r.get("doc_type"))
        counts[k] = counts.get(k, 0) + 1
    for (crop, dtype), n in sorted(counts.items()):
        print(f"- knowledge base: {crop} / {dtype}: {n} passages")
    return total


def seed_local(docs: list[dict[str, Any]]) -> int:
    """Refresh the committed offline fixture (used when Supabase is unreachable and in tests)."""
    from app.data.advisory.rag_repo import RagRepository, get_rag_repo

    repo = get_rag_repo()
    titles = {d["title"] for d in docs}
    gone = {i for i, d in RagRepository._local_docs.items() if d.get("title") in titles}
    for i in gone:
        RagRepository._local_docs.pop(i, None)
    RagRepository._local_chunks[:] = [c for c in RagRepository._local_chunks if c.get("document_id") not in gone]

    total = 0
    for doc in docs:
        doc_id = max(RagRepository._local_docs, default=0) + 1
        RagRepository._local_docs[doc_id] = {k: doc.get(k) for k in
                                             ("title", "doc_type", "crop", "state", "source_url",
                                              "license_note", "version_tag")} | {"id": doc_id}
        for i, text in enumerate(doc["passages"]):
            RagRepository._local_chunks.append({"document_id": doc_id, "crop": doc.get("crop"),
                                                "doc_type": doc["doc_type"], "chunk_text": text,
                                                "chunk_index": i, "page_number": i + 1, "embedding": None})
            total += 1
    repo.save_cache()
    return total


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[1])
    parser.add_argument("--local", action="store_true", help="refresh the offline fixture instead of Supabase")
    args = parser.parse_args()
    docs = load_documents()
    n = seed_local(docs) if args.local else seed_supabase(docs)
    logger.info(f"Seeded {n} passages from {len(docs)} documents.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
