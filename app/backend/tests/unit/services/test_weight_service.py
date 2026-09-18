from datetime import date
from decimal import Decimal
from unittest.mock import Mock, create_autospec

import pytest
from src.domain.errors import EntityNotFoundError
from src.domain.models.weight_model import (
    Weight,
    WeightCreateIn,
    WeightFilters,
    WeightListOut,
)
from src.interfaces.protocols.weight_repo_interface import WeightRepo
from src.services.weight_service import WeightService

USER_ID = 1


# === FIXTURES ===


@pytest.fixture
def weight_repo() -> Mock:
    return create_autospec(WeightRepo, instance=True, spec_set=True)


@pytest.fixture
def weight_service(weight_repo: Mock) -> WeightService:
    return WeightService(weight_repo=weight_repo)


@pytest.fixture
def weight() -> Weight:
    return Weight(id=10, date=date(2026, 9, 17), weight=Decimal("75.5"))


# === UPSERT ===


class TestUpsertWeight:
    def test_upserts_weight(
        self, weight_service: WeightService, weight_repo: Mock, weight: Weight
    ) -> None:
        data = WeightCreateIn(date=weight.date, weight=weight.weight)
        weight_repo.upsert.return_value = weight

        result = weight_service.upsert(USER_ID, data)

        assert result == weight
        weight_repo.upsert.assert_called_once_with(USER_ID, data)


# === GET BY ID ===


class TestGetWeightById:
    def test_returns_weight(
        self, weight_service: WeightService, weight_repo: Mock, weight: Weight
    ) -> None:
        weight_repo.get_by_id.return_value = weight

        result = weight_service.get_by_id(USER_ID, weight.id)

        assert result == weight
        weight_repo.get_by_id.assert_called_once_with(USER_ID, weight.id)

    def test_raises_not_found(
        self, weight_service: WeightService, weight_repo: Mock
    ) -> None:
        weight_repo.get_by_id.return_value = None

        with pytest.raises(EntityNotFoundError) as exc_info:
            weight_service.get_by_id(USER_ID, 999)

        assert exc_info.value.entity == "Weight"
        assert exc_info.value.entity_id == 999
        weight_repo.get_by_id.assert_called_once_with(USER_ID, 999)


# === GET BY DATE ===


class TestTryGetWeightByDate:
    def test_returns_weight(
        self, weight_service: WeightService, weight_repo: Mock, weight: Weight
    ) -> None:
        weight_repo.get_by_date.return_value = weight

        result = weight_service.try_get_by_date(USER_ID, weight.date)

        assert result == weight
        weight_repo.get_by_date.assert_called_once_with(USER_ID, weight.date)

    def test_returns_none_when_not_found(
        self, weight_service: WeightService, weight_repo: Mock
    ) -> None:
        weight_date = date(2026, 9, 17)
        weight_repo.get_by_date.return_value = None

        result = weight_service.try_get_by_date(USER_ID, weight_date)

        assert result is None
        weight_repo.get_by_date.assert_called_once_with(USER_ID, weight_date)


# === LIST ===


class TestListWeights:
    def test_lists_weights(
        self, weight_service: WeightService, weight_repo: Mock, weight: Weight
    ) -> None:
        filters = WeightFilters(
            page=2,
            per_page=5,
            from_date=date(2026, 9, 1),
            to_date=date(2026, 9, 30),
        )
        expected = WeightListOut(items=[weight], page=2, per_page=5, total=6)
        weight_repo.list_weights.return_value = expected

        result = weight_service.list_weights(USER_ID, filters)

        assert result == expected
        weight_repo.list_weights.assert_called_once_with(USER_ID, filters)


# === DELETE ===


class TestDeleteWeight:
    def test_deletes_weight(
        self, weight_service: WeightService, weight_repo: Mock, weight: Weight
    ) -> None:
        weight_repo.delete.return_value = True

        result = weight_service.delete(USER_ID, weight.id)

        assert result is None
        weight_repo.delete.assert_called_once_with(USER_ID, weight.id)

    def test_raises_not_found(
        self, weight_service: WeightService, weight_repo: Mock
    ) -> None:
        weight_repo.delete.return_value = False

        with pytest.raises(EntityNotFoundError) as exc_info:
            weight_service.delete(USER_ID, 999)

        assert exc_info.value.entity == "Weight"
        assert exc_info.value.entity_id == 999
        weight_repo.delete.assert_called_once_with(USER_ID, 999)
