from src.domain.errors import EntityNotFoundError
from src.domain.models.user_export_model import UserExportData
from src.domain.models.user_model import User, UserCreateIn, UserUpdateIn
from src.interfaces.protocols.user_repo_interface import UserRepo


class UserService:
    def __init__(self, user_repo: UserRepo) -> None:
        self._user_repo = user_repo

    def create(self, data: UserCreateIn) -> User:
        return self._user_repo.create(data)

    def get_by_id(self, user_id: int) -> User:
        user = self._user_repo.get_by_id(user_id)
        if user is None:
            raise EntityNotFoundError("User", user_id)
        return user

    def update(self, user_id: int, data: UserUpdateIn) -> User:
        user = self._user_repo.update(user_id, data)
        if user is None:
            raise EntityNotFoundError("User", user_id)
        return user

    def get_export_data(self, user_id: int) -> UserExportData:
        data = self._user_repo.get_export_data(user_id)
        if data is None:
            raise EntityNotFoundError("User", user_id)
        return data

    def delete(self, user_id: int) -> None:
        if not self._user_repo.delete(user_id):
            raise EntityNotFoundError("User", user_id)
