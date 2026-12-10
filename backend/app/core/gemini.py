"""Old name of `app.core.llm`, kept so existing imports and test patches keep working."""
import sys

from app.core import llm as _llm

sys.modules[__name__] = _llm
