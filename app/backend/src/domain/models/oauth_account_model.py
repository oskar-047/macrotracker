from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class OAuthAccount:
    id: int
    provider: str
    email: str


@dataclass(frozen=True, slots=True)
class OAuthAccountCreateIn:
    provider: str
    subject: str
    email: str
