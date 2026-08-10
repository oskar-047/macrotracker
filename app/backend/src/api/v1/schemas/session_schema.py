from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field


class SessionResponse(BaseModel):
    id: Annotated[int, Field(ge=1)]
    user_id: Annotated[int, Field(ge=1)]
    expires_at: datetime
    revoked_at: datetime | None
