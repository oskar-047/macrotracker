from .session import get_session_local


def get_db():
    SessionLocal = get_session_local()
    db = SessionLocal()

    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
