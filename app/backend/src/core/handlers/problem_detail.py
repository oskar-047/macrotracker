from typing import Any

from pydantic import BaseModel, ConfigDict


class ProblemDetail(BaseModel):
    model_config = ConfigDict(extra="allow")

    type: str = "about:blank"
    title: str
    status: int
    detail: Any | None = None
    instance: str | None = None
    errors: list[dict[str, Any]] | None = None
