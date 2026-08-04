from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy.exc import IntegrityError
from src.repositories.postgres.constraint_error_map import CONSTRAINT_ERROR_MAP


@contextmanager
def translate_constraint_errors() -> Iterator[None]:
    try:
        yield
    except IntegrityError as exc:
        diagnostic = getattr(exc.orig, "diag", None)
        constraint_name = getattr(diagnostic, "constraint_name", None)

        if not isinstance(constraint_name, str):
            raise

        error_factory = CONSTRAINT_ERROR_MAP.get(constraint_name)

        if error_factory is None:
            raise

        raise error_factory() from exc
