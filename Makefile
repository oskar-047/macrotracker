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
.PHONY: alembic-dev-autogenerate alembic-dev-upgrade-head alembic-dev-upgrade alembic-dev-downgrade
.PHONY: alembic-prod-upgrade-head alembic-prod-upgrade alembic-prod-downgrade

DC=sudo docker compose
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

# Upgrade Alembic image
alembic-build:
	$(DC) $(YML-DEV) build migrate

# Alembic (one-shot service using migrate profile)
# DEV: use for autogenerate and local migration testing (bind mount enabled).
alembic-dev-autogenerate:
	@if [ -z "$(MSG)" ]; then echo 'Usage: make alembic-dev-autogenerate MSG="your migration message"'; exit 1; fi
	$(DC) $(YML-DEV) --profile migrate run --rm migrate revision --autogenerate -m "$(MSG)"

alembic-dev-upgrade-head:
	$(DC) $(YML-DEV) --profile migrate run --rm migrate upgrade head

alembic-dev-upgrade:
	@if [ -z "$(REV)" ]; then echo 'Usage: make alembic-dev-upgrade REV=<revision>'; exit 1; fi
	$(DC) $(YML-DEV) --profile migrate run --rm migrate upgrade "$(REV)"

alembic-dev-downgrade:
	@if [ -z "$(REV)" ]; then echo 'Usage: make alembic-dev-downgrade REV=<revision>'; exit 1; fi
	$(DC) $(YML-DEV) --profile migrate run --rm migrate downgrade "$(REV)"

# PROD: use for applying already-versioned migrations from immutable image.
alembic-prod-upgrade-head:
	$(DC) $(YML-PROD) --profile migrate run --rm migrate upgrade head

alembic-prod-upgrade:
	@if [ -z "$(REV)" ]; then echo 'Usage: make alembic-prod-upgrade REV=<revision>'; exit 1; fi
	$(DC) $(YML-PROD) --profile migrate run --rm migrate upgrade "$(REV)"

alembic-prod-downgrade:
	@if [ -z "$(REV)" ]; then echo 'Usage: make alembic-prod-downgrade REV=<revision>'; exit 1; fi
	$(DC) $(YML-PROD) --profile migrate run --rm migrate downgrade "$(REV)"
