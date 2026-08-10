# Backend Naming Conventions

## Purpose
Define the REQUIRED naming conventions for backend modules and symbols in this repository.

## Scope
This policy applies to backend code under:
- `app/backend/src/`

## Core Rules
- File names, module names, variables, and function names MUST use `snake_case`.
- Classes, dataclasses, and protocol names MUST use `PascalCase`.
- Constants MUST use `UPPER_SNAKE_CASE`.
- Class names MUST use singular entity names.
- HTTP paths MUST use plural resource names.
- Names MUST be explicit.
- Abbreviations MUST NOT be used unless they are established technical terms (`API`, `ORM`, `DB`).

## Folder Structure Naming
Backend code MUST use these layer folders:

- `app/backend/src/api/`
- `app/backend/src/domain/models/`
- `app/backend/src/domain/services/`
- `app/backend/src/services/`
- `app/backend/src/interfaces/protocols/`
- `app/backend/src/repositories/postgres/`
- `app/backend/src/repositories/postgres/mappers/`
- `app/backend/src/db/models/`

Each API version MUST use this structure when the corresponding files exist. This structure is expandable, and directories MAY be omitted when they would not contain any files.

- `app/backend/src/api/v<version>/routes/`
- `app/backend/src/api/v<version>/schemas/`
- `app/backend/src/api/v<version>/mappers/`
- `app/backend/src/api/v<version>/deps/`
- `app/backend/src/api/v<version>/router.py`


## Router Conventions
All router modules MUST expose the same module-level variable name: `router`.
When one router module imports another router module, disambiguation MUST happen through the import alias used by the importing file.

Global API router (`app/backend/src/api/router.py`):
- File role: aggregate API versions.
- Imported child router alias naming: `v<version>_router`, where `<version>` is the numeric API version name.
- Import pattern: `from src.api.v1.router import router as v<version>_router`.
- Include pattern: `router.include_router(v<version>_router)`.

API version router (`app/backend/src/api/v<version>/router.py`):
- File role: aggregate entity routers for one version.
- Imported child router alias naming: `<entities>_router`.
- Import pattern: `from src.api.v<version>.routes.<entity>_router import router as <entities>_router`.
- Include pattern: `router.include_router(<entities>_router)`.

Entity router (`app/backend/src/api/v1/routes/<entity>_router.py`):
- File name: `<entity>_router.py`.
- Exported module variable: `router`.
- REST resource prefix naming: plural global entity name in `APIRouter(prefix=...)` (pattern: `prefix="/<entities>"`)
- Entity ID path naming: `/{<entity>_id}` appended to resource prefix when needed (pattern: `/<entities>/{<entity>_id}`).
- Router handler function naming: verb-first + entity context (pattern: `create_<entity>`, `get_<entity>`, `list_<entities>`, `update_<entity>`, `delete_<entity>`).

## Application Service Conventions
- File name: `<entity>_service.py`
- Class name: `<Entity>Service`
- Constructor dependency fields: underscore-prefixed private attributes (pattern: `self._<entity>_repo`)
- Method naming: use-case verbs (pattern: `get_by_id`, `list_<entities>`, `create`, `update`, `soft_delete`)

### Strict and Optional Method Naming

Methods that require an entity to exist MUST use the standard unprefixed use-case name. Examples include `get_by_id`, `update`, `delete`, and `soft_delete`.

Services SHOULD NOT define an optional variant unless a concrete use case treats entity absence as an expected outcome. A strict method MAY exist without a corresponding optional variant and SHOULD translate the repository's missing result directly into `EntityNotFoundError`.

When an optional variant is needed, it MUST prepend `try_` to the complete strict method name:

- `get_by_id` -> `try_get_by_id`
- `update` -> `try_update`
- `delete` -> `try_delete`
- `soft_delete` -> `try_soft_delete`

The `try_` prefix MUST be used only when entity absence is an expected outcome represented by `None`. A `try_*` method MUST NOT raise `EntityNotFoundError` solely because the entity is absent. When both variants exist for the same use case, the strict method MUST delegate to its corresponding `try_*` method and translate a missing result into `EntityNotFoundError`.

## Domain Service Conventions
- File name: `<entity>_domain_service.py`
- Function naming: verb-first business rule names (pattern: `normalize_create_in`, `normalize_update_in`, `validate_<entity>_name`, `validate_min_value`)

## Domain Model Conventions
- File name: `<entity>_model.py`
- Base entity model class: `<Entity>`
- Use-case input model naming: `<Entity><UseCase>In`
- Use-case output model naming: `<Entity><UseCase>Out`
- List/filter model naming: `<Entity>Filters`

## API Schema Conventions
- File name: `<entity>_schema.py`
- Request model names MUST use the pattern `<Entity><Operation>Request`.
- Request model operation suffixes:
  - `<Entity>CreateRequest`
  - `<Entity>UpdateRequest`
- Response model names MUST use the pattern `<Entity><Shape>Response`.
- Response model shape suffixes:
  - `<Entity>Response`
  - `<Entity>ListResponse`
- Query/filter model names MUST use the pattern `<Entity>ListFilters`.
- Shared error model note: `ProblemDetail` is a cross-cutting API error schema and does not use a `*Response` suffix.
- Reusable constrained type aliases: PascalCase (examples: `Slug`, `Page`, `PerPage`)

## ORM Model Conventions
- File name: `<entity>_orm.py`
- ORM class name: singular PascalCase (`<Entity>`)
- SQL table name (`__tablename__`): lowercase snake_case plural (`<entities>`)
- ORM import alias outside ORM module: `Orm<Entity>` (pattern: `<Entity> as Orm<Entity>`)

## API Mapper Conventions
- File name: `<entity>_api_mapper.py`
- Function naming: `map_<source>_to_<target>`
- Common mappings:
  - `map_create_request_to_domain`
  - `map_update_request_to_domain`
  - `map_list_query_to_domain`
  - `map_domain_to_response`
  - `map_domain_list_to_response`

## Repository ORM Mapper Conventions
- File name: `<entity>_orm_mapper.py`
- Pure mapping function naming:
  - `map_<source>_to_<target>` (`map_create_in_to_orm`, `map_orm_to_domain`)
- In-place patch application naming:
  - `apply_<input>_to_<model>` (`apply_update_in_to_orm`)

## Repository Protocols Conventions
- File name: `<entity>_repo_interface.py`
- Protocol name: `<Entity>Repo`
- When a service directly delegates one action to one repository method, the service and repository method SHOULD keep the same action name for readability.
- Services MAY expose higher-level methods that orchestrate multiple repository actions and do not have a 1:1 repository method name.
- Repositories MAY expose lower-level names not mirrored by service methods.

## Repository Implementation Conventions
- File name: `<entity>_repo.py`
- Class name: `<DBMS><Entity>Repo`
- Concrete repository implementations MUST implement every method declared by their repository protocol. 
- Each implemented method MUST preserve the protocol method signature exactly, including the method name, parameter names, parameter order and kinds, default values, type annotations, and return type.
