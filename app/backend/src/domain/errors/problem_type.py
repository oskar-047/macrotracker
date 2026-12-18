from enum import StrEnum


class ProblemType(StrEnum):
    LAST_OAUTH_ACCOUNT_CANNOT_BE_DELETED = (
        "urn:problem:last-oauth-account-cannot-be-deleted"
    )
    OAUTH_ACCOUNT_ALREADY_EXISTS = "urn:problem:oauth-account-already-exists"
    SESSION_TOKEN_ALREADY_EXISTS = "urn:problem:session-token-already-exists"
    DEFAULT_FOODS_ALREADY_IMPORTED = "urn:problem:default-foods-already-imported"
    MEAL_FOOD_UNAVAILABLE = "urn:problem:meal-food-unavailable"
