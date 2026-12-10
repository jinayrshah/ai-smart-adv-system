"""Government scheme search, catalogue and Q&A."""

import logging


from fastapi import APIRouter, Query
from app.domain.advisory.schemes import answer_scheme_query, get_all_schemes
from app.domain.advisory.retrieve import retrieve
from app.schemas.advisory import (
    GovernmentScheme,
    SchemeAskRequest,
    SchemeAskResponse,
)
from app.schemas.rag import RetrievedChunk

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/schemes", response_model=list[RetrievedChunk])
def search_government_schemes(
    query: str = Query("agricultural loan insurance subsidy welfare", description="Scheme topic or question"),
    top_k: int = Query(6, description="Max results to return"),
):
    """
    Search national agricultural government schemes (PM-KISAN, PMFBY, KCC, SHC, AIF, PKVY).
    Architecture §16.
    """
    return retrieve(
        query=query,
        crop=None,
        doc_types=["govt_scheme"],
        top_k=top_k,
    )


@router.get("/schemes/catalog", response_model=list[GovernmentScheme])
def list_government_schemes(
    query: str | None = Query(None, description="Optional search term"),
    category: str | None = Query(None, description="Optional category filter"),
):
    """
    List structured national agricultural welfare schemes with eligibility, benefits, and portals.
    Architecture §16.
    """
    return get_all_schemes(query=query, category=category)


@router.post("/schemes/ask", response_model=SchemeAskResponse)
def ask_government_scheme(payload: SchemeAskRequest):
    """
    RAG-grounded answering for farmer welfare and government subsidy queries.
    Architecture §16.
    """
    return answer_scheme_query(
        query=payload.query,
        scheme_code=payload.scheme_code,
        language=payload.language,
    )
