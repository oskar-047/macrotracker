.PHONY: check fix format fmt

# quality
BACKEND=./app/backend
check:
	ruff check $(BACKEND) --show-fixes
	black --check $(BACKEND)

fix:
	ruff check $(BACKEND) --fix --show-fixes

format:
	black $(BACKEND)

fmt: fix format


# Docker Compose
.PHONY: dev dev-build prod test logs-backend down-dev down-prod down-test
.PHONY: alembic-build alembic-dev-autogenerate alembic-upgrade alembic-downgrade

DC=docker compose
YML-DEV=-f compose.yml -f compose.dev.yml
YML-PROD=-f compose.yml -f compose.prod.yml
YML-TEST=-p kcal_tracker_test -f compose.test.yml

dev:
	$(DC) ${YML-DEV} up -d

dev-build:
	$(DC) ${YML-DEV} up -d --build

prod:
	$(DC) ${YML-PROD} up -d --build

test:
	$(DC) $(YML-TEST) up --build --abort-on-container-exit --exit-code-from backend_test

logs-backend:
	$(DC) ${YML-DEV} logs -f backend

down-dev:
	$(DC) ${YML-DEV} down

down-prod:
	$(DC) $(YML-PROD) down

down-test:
	$(DC) $(YML-TEST) down

.PHONY: logs-session-cleanup
logs-session-cleanup:
	$(DC) $(YML-PROD) logs --tail=100 -f session-cleanup

# Alembic
MIGRATION_ENV ?= dev
ifeq ($(MIGRATION_ENV),dev)
MIGRATION_YML = $(YML-DEV)
else ifeq ($(MIGRATION_ENV),prod)
MIGRATION_YML = $(YML-PROD)
else
MIGRATION_YML = $(error MIGRATION_ENV must be dev or prod)
endif
MIGRATION_COMPOSE = $(DC) $(MIGRATION_YML) --profile migrate

alembic-build:
	$(MIGRATION_COMPOSE) build migrate

alembic-dev-autogenerate:
	@if [ -z "$(MSG)" ]; then echo 'Usage: make alembic-dev-autogenerate MSG="your migration message"'; exit 1; fi
	$(DC) $(YML-DEV) --profile migrate run --rm migrate revision --autogenerate -m "$(MSG)"

alembic-upgrade: REV ?= head
alembic-upgrade:
	$(MIGRATION_COMPOSE) run --rm \
		$(if $(filter prod:head,$(MIGRATION_ENV):$(REV)),--build) migrate upgrade "$(REV)"

alembic-downgrade:
	@if [ -z "$(REV)" ]; then echo 'Usage: make alembic-downgrade REV=<revision>'; exit 1; fi
	$(MIGRATION_COMPOSE) run --rm migrate downgrade "$(REV)"
