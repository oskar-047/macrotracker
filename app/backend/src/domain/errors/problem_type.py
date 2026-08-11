from enum import StrEnum


class ProblemType(StrEnum):
    OAUTH_ACCOUNT_ALREADY_EXISTS = "urn:problem:oauth-account-already-exists"
    SESSION_TOKEN_ALREADY_EXISTS = "urn:problem:session-token-already-exists"
