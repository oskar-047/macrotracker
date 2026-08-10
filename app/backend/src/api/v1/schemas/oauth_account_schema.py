from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class OAuthAccountCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    provider: str
    subject: str
    email: str


class OAuthAccountResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    provider: str
    email: str


class OAuthAccountListResponse(BaseModel):
    items: list[OAuthAccountResponse]
