from typing import Literal

OAuthErrorCode = Literal[
    "provider_unavailable",
    "access_cancelled",
    "email_not_verified",
    "invalid_state",
    "account_conflict",
    "internal_error",
]


class OAuthFlowError(Exception):
    def __init__(self, code: OAuthErrorCode) -> None:
        self.code: OAuthErrorCode = code
        super().__init__(code)
