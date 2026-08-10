class EntityNotFoundError(Exception):
    def __init__(self, entity: str, entity_id: int | None = None) -> None:
        self.entity = entity
        self.entity_id = entity_id
        detail = f"{entity} not found"
        if entity_id is not None:
            detail = f"{detail}: id={entity_id}"
        super().__init__(detail)
