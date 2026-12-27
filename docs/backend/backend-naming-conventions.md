# Backend Naming Conventions

These conventions apply to code under `app/backend/src/`. All paths below are relative to that directory. Examples use `Food` as the entity name, `food` for modules and `foods` for collections.

## Core Rules

- File names, module names, variables, and function names MUST use `snake_case`.
- Classes, dataclasses, protocols, and reusable type aliases MUST use `PascalCase` (e.g., `Food`, `FoodRepo`, `AuthenticatedUserId`).
- Constants MUST use `UPPER_SNAKE_CASE`.
- Entity classes MUST use singular names, such as `Food` and `OAuthAccount`.
- Names MUST be explicit.
- Abbreviations MUST NOT be used unless they are established technical terms (`API`, `ORM`, `DB`).

## Module Layout

| Responsibility | Module example |
| --- | --- |
| API routes | `api/v1/routes/food_router.py` |
| API schemas | `api/v1/schemas/food_schema.py` |
| FastAPI dependencies | `api/deps/food_deps.py` |
| Application service | `services/food_service.py` |
| Domain models | `domain/models/food_model.py` |
| Repository protocol | `interfaces/protocols/food_repo_interface.py` |
| PostgreSQL repository | `repositories/postgres/food_repo.py` |
| ORM model | `db/models/food_orm.py` |

## Router Conventions

Router modules expose a module-level `router`. The importing module assigns an alias when it registers a child router:

- API version aliases in `api/api_router.py`: `v<version>_router` (e.g., `v1_router`).
- Entity router aliases in `api/v1/router.py`: `<entity>_router` (e.g., `food_router`, `oauth_account_router`).

Use plural resource prefixes for collections (`/foods`, `/oauth-accounts`). Name ID parameters after the entity, as in `/foods/{food_id}`. Session management uses the singular prefix `/session` for `/session/current` and `/session/all`.

Start endpoint function names with a verb and include the resource or operation: `create_food`, `list_foods`, `import_default_foods`.

Name dependency functions that provide application services `get_<entity>_service`, such as `get_food_service`.

## Application Service Conventions

- File name: `<entity>_service.py` (e.g., `food_service.py`).
- Class name: `<Entity>Service` (e.g., `FoodService`).
- Private repository attributes: `self._<entity>_repo` (e.g., `self._food_repo`).
- Use `get_by_id`, `list`, `create`, `update`, `delete`, or `soft_delete` when the service name identifies the entity.
- When a service performs the same operation on different entities, use `<method>_<entity>` for a single item or `<method>_<entities>` for a collection, as in `DayService.list_meals` and `DayService.list_summaries`.

### Strict and Optional Method Naming

Use `try_` on service methods only when a missing entity is an expected outcome represented by `None`. For example:

- `WeightService.get_by_id` raises `EntityNotFoundError` if the requested measurement does not exist.
- `WeightService.try_get_by_date` returns `None` if no measurement exists for that date.

This convention applies to services, not repositories. For example, `WeightService.try_get_by_date` calls `WeightRepo.get_by_date`.

## Domain Model Conventions

- File name: `<entity>_model.py` (e.g., `food_model.py`).
- Entity class: `<Entity>` (e.g., `Food`).
- Use-case input models: `<Entity><UseCase>In` (e.g., `FoodCreateIn`, `FoodUpdateIn`).
- Use-case output models: `<Entity><UseCase>Out` (e.g., `FoodListOut`).
- Filter models: `<Entity>Filters` (e.g., `FoodFilters`).

## API Schema Conventions

- File name: `<entity>_schema.py` (e.g., `food_schema.py`).
- Request models: `<Entity><Operation>Request` (e.g., `FoodCreateRequest`, `FoodUpdateRequest`, `FoodImportRequest`).
- Response models: `<Entity><Shape>Response` (e.g., `FoodResponse`, `FoodListResponse`, `FoodImportResponse`). Omit the shape for a single entity.
- Query/filter models: `<Entity>ListFilters` (e.g., `FoodListFilters`).

## ORM Model Conventions

- File name: `<entity>_orm.py` (e.g., `food_orm.py`).
- Class name: `<Entity>` (e.g., `Food`).
- SQL table name (`__tablename__`): plural `snake_case` (e.g., `foods`, `oauth_accounts`).
- Import alias: `Orm<Entity>` (e.g., `Food as OrmFood`). Use it to distinguish ORM and domain models with the same name.

## Mapping Conventions

- API mapping functions in entity routers: `map_<source>_to_<target>` (e.g., `map_create_request_to_domain`, `map_domain_to_response`).
- Private ORM mapping methods in repositories: `_map_<source>_to_<target>` (e.g., `_map_create_in_to_orm`, `_map_orm_to_domain`).

## Repository Protocol Conventions

- File name: `<entity>_repo_interface.py` (e.g., `food_repo_interface.py`).
- Protocol name: `<Entity>Repo` (e.g., `FoodRepo`).
- When a service directly delegates one action to one repository method, the service and repository method SHOULD keep the same action name for readability.
- Services MAY expose higher-level methods that orchestrate multiple repository actions and do not have a 1:1 repository method name.
- Repositories MAY use a suffix to distinguish variants of the same operation (e.g., `OAuthAccountRepo.list` and `OAuthAccountRepo.list_for_update` for row locking).

## Repository Implementation Conventions

- File name: `<entity>_repo.py` (e.g., `food_repo.py`).
- Class name: `Postgres<Entity>Repo` (e.g., `PostgresFoodRepo`).
- Implement the methods declared by the corresponding protocol with matching names and signatures.
