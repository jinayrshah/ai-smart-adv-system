"""
Translation for multilingual advisory support.

Translates farmer queries (Hindi, Marathi, Gujarati) to English for RAG retrieval
and reasoning, then translates the grounded English response back to the farmer's
preferred language.
"""

import logging
import re


logger = logging.getLogger(__name__)

SUPPORTED_LANGUAGES = {"en", "hi", "mr", "gu", "kn", "te"}  # all offered in the UI


def is_indic_text(text: str) -> bool:
    """Devanagari, Gujarati, Telugu or Kannada characters present?"""
    return bool(re.search(r"[\u0900-\u097F\u0A80-\u0AFF\u0C00-\u0C7F\u0C80-\u0CFF]", text))


# --------------------------------------------------------------------------- LLM translation
# Translation uses the same LLM pool as the advisor (Groq first, Gemini as fallback).
# The model only translates finished English text; it never writes the advice. Every
# number in the source must survive unchanged, or the translation is thrown away and the
# farmer gets the English text: a garbled dose or date is worse than English.
LANGUAGE_NAMES = {"en": "English", "hi": "Hindi", "mr": "Marathi", "gu": "Gujarati", "kn": "Kannada", "te": "Telugu"}

_NUM = re.compile(r"\d+(?:[.,]\d+)*")


def _numbers(text: str) -> list[str]:
    return sorted(n.replace(",", "") for n in _NUM.findall(text))


def llm_translate(text: str, src: str, tgt: str) -> str | None:
    """Translate with the LLM; None when no model answers or a number changed."""
    if src == tgt or not text.strip():
        return text
    from app.core.gemini import generate_text  # imported here: tests patch it

    system = (
        f"You translate farm advice from {LANGUAGE_NAMES.get(src, src)} to {LANGUAGE_NAMES.get(tgt, tgt)} "
        "for Indian farmers. Use simple, everyday words a farmer uses. Keep every number, date, unit, "
        "product name and Markdown formatting exactly as written, with Western digits (0-9). "
        "Do not add, remove or explain anything. Reply with the translation only."
    )
    try:
        out, _ = generate_text(text, system_instruction=system, temperature=0.0,
                               max_output_tokens=4000, timeout=30.0)
    except Exception as exc:  # noqa: BLE001 - translation must never break an answer
        logger.warning(f"Translation {src}->{tgt} failed: {exc}")
        return None
    out = (out or "").strip()
    if not out:
        return None
    if _numbers(out) != _numbers(text):
        logger.warning(f"Translation {src}->{tgt} changed numbers; keeping the original text")
        return None
    return out


def detect_source_language(text: str, hint: str = "auto") -> str:
    """Gujarati script -> gu; Devanagari -> mr if the farmer's language is Marathi, else hi."""
    if re.search(r"[\u0A80-\u0AFF]", text):
        return "gu"
    if re.search(r"[\u0C00-\u0C7F]", text):
        return "te"
    if re.search(r"[\u0C80-\u0CFF]", text):
        return "kn"
    if re.search(r"[\u0900-\u097F]", text):
        return "mr" if hint == "mr" else "hi"
    return "en"


def translate_to_english(text: str, source_lang: str = "auto") -> str:
    """
    Translates incoming user query to English for RAG retrieval and embedding matching.
    """
    if not text or not is_indic_text(text):
        return text
    src = detect_source_language(text, source_lang)
    translated = llm_translate(text, src, "en")
    if translated:
        return translated

    # Offline fallback: keyword glossary so retrieval still finds the right crop/topic
    replacements = {
        # Hindi / Marathi common queries
        "सिंचाई": "irrigation",
        "पानी": "water",
        "खाद": "fertilizer",
        "यूरिया": "urea",
        "डीएपी": "DAP",
        "कीट": "pest",
        "रोग": "disease",
        "गेहूं": "wheat",
        "टमाटर": "tomato",
        "कपास": "cotton",
        "सोयाबीन": "soybean",
        "चावल": "rice",
        "धान": "rice",
        "मक्का": "maize",
        "पीला रतुआ": "yellow rust",
        "गुलाबी सुंडी": "pink bollworm",
        # Gujarati common queries
        "પિયત": "irrigation",
        "ખાતર": "fertilizer",
        "ઘઉં": "wheat",
        "ટમેટા": "tomato",
        "કપાસ": "cotton",
        "સોયાબીન": "soybean",
        "ડાંગર": "rice",
        "મકાઈ": "maize",
    }
    translated = text
    for ind, eng in replacements.items():
        translated = translated.replace(ind, eng)
    return translated


def translate_from_english(text: str, target_lang: str) -> str:
    """
    Translates the grounded English response to the farmer's preferred language.
    When no model answers, or the translation changes a number, the English text is kept.
    """
    if target_lang not in SUPPORTED_LANGUAGES or target_lang == "en" or not text:
        return text
    return llm_translate(text, "en", target_lang) or text
