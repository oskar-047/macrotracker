from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class OAuthAccountCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    provider: Annotated[str, Field(min_length=1)]
    subject: Annotated[str, Field(min_length=1)]
    email: Annotated[str, Field(min_length=1)]


class OAuthAccountResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    provider: str
    email: str


class OAuthAccountListResponse(BaseModel):
    items: list[OAuthAccountResponse]
