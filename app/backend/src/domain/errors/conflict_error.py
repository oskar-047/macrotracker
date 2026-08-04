from typing import Literal

from .problem_type import ProblemType


class ConflictError(Exception):
    def __init__(
        self,
        detail: str,
        type: ProblemType | Literal["about:blank"] = "about:blank",
    ) -> None:
        self.type = type
        super().__init__(detail)
