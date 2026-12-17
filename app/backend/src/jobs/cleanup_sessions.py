import signal
from datetime import datetime, timezone
from threading import Event
from time import monotonic
from types import FrameType

from sqlalchemy.orm import sessionmaker
from src.core.config import SessionSettings
from src.db.engine import get_engine
from src.observability.logging import logger, setup_logging
from src.repositories.postgres.session_repo import PostgresSessionRepo
from src.repositories.postgres.user_repo import PostgresUserRepo
from src.services.session_service import SessionService

CLEANUP_INTERVAL_SECONDS = 60 * 60
RETRY_INTERVAL_SECONDS = 5 * 60


def main() -> None:
    setup_logging()
    settings = SessionSettings()  # pyright: ignore[reportCallIssue]
    engine = get_engine(settings)
    session_local = sessionmaker(bind=engine, autoflush=False)
    stop = Event()

    def request_stop(signum: int, frame: FrameType | None) -> None:
        stop.set()

    signal.signal(signal.SIGTERM, request_stop)
    signal.signal(signal.SIGINT, request_stop)
    logger.info(
        "Session cleanup started; interval=%s seconds", CLEANUP_INTERVAL_SECONDS
    )

    try:
        while not stop.is_set():
            started_at = monotonic()
            delay = CLEANUP_INTERVAL_SECONDS
            try:
                with session_local.begin() as db:
                    service = SessionService(
                        session_repo=PostgresSessionRepo(db),
                        user_repo=PostgresUserRepo(db),
                        session_duration=settings.session_duration,
                    )
                    deleted = service.delete_inactive(datetime.now(timezone.utc))
                logger.info(
                    "Session cleanup completed; deleted=%s duration_seconds=%.3f",
                    deleted,
                    monotonic() - started_at,
                )
            except Exception:
                delay = RETRY_INTERVAL_SECONDS
                logger.exception("Session cleanup failed; retry in %s seconds", delay)

            stop.wait(delay)
    finally:
        engine.dispose()
        logger.info("Session cleanup stopped")


if __name__ == "__main__":
    main()
