from collections.abc import Iterator

import pytest
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session
from src.core.config import Settings
from src.db.engine import get_engine
from src.db.models.user_orm import User as OrmUser


@pytest.fixture(scope="session")
def integration_engine(test_settings: Settings) -> Iterator[Engine]:
    engine = get_engine(test_settings)

    yield engine

    engine.dispose()


@pytest.fixture
def db_session(integration_engine: Engine) -> Iterator[Session]:
    connection = integration_engine.connect()
    transaction = connection.begin()
    session = Session(
        bind=connection,
        autoflush=False,
        autocommit=False,
        join_transaction_mode="create_savepoint",
    )

    yield session

    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture
def persisted_user(db_session: Session) -> OrmUser:
    user = OrmUser(name="Integration Test User")
    db_session.add(user)
    db_session.flush()
    db_session.refresh(user)
    return user


@pytest.fixture
def persisted_other_user(db_session: Session) -> OrmUser:
    user = OrmUser(name="Other Integration Test User")
    db_session.add(user)
    db_session.flush()
    db_session.refresh(user)
    return user
