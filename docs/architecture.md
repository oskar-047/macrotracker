# MacroTrack Architecture

MacroTrack is a React and TypeScript single-page application backed by FastAPI and PostgreSQL. The backend stores foods, meal entries, weight measurements, and goals.

## System Overview

![Production architecture: the server's reverse proxy terminates TLS and forwards requests to Nginx in Docker Compose. FastAPI handles Google sign-in and shares PostgreSQL with the session cleanup job.](assets/architecture.svg)

In production, the server's reverse proxy terminates TLS and forwards requests over HTTP to the project's [Nginx container](../infra/nginx/nginx.conf) in [Docker Compose](../compose.prod.yml). Nginx serves the frontend build and proxies API, authentication, and health requests to FastAPI.

In development, [Vite](../app/frontend/vite.config.ts) serves the frontend and proxies the same routes. In both environments, the browser sends application requests to the same origin that served the page.

## How a Meal Is Logged

A meal entry represents one food, a quantity in grams, a date, and a meal type.

1. **Frontend.** The food list submits the food ID, quantity, date, and meal type to `POST /api/v1/meals` through [`useCreateMeal`](../app/frontend/src/features/meals/hooks/useCreateMeal.ts). The browser includes the session cookie. The request body contains no user ID.
2. **API.** FastAPI resolves `AuthenticatedUserId` from the session and validates the body against the Pydantic schema. The [meal router](../app/backend/src/api/v1/routes/meal_router.py) maps `MealCreateRequest` to the domain model `MealCreateIn`.
3. **Application service.** [`MealService`](../app/backend/src/services/meal_service.py) looks up the food by both food ID and authenticated user ID. The API returns `404` if the food does not exist, is archived, or belongs to someone else. This helps mitigate resource enumeration attacks.
4. **Persistence.** The PostgreSQL repository inserts the entry through SQLAlchemy. A composite foreign key from `meals(food_id, user_id)` to `foods(id, user_id)` prevents a meal from referencing another user's food even if an application check is missed.
5. **Response.** The repository returns a domain object, which the router maps to `MealResponse`. After a successful write, the hook asks SWR to revalidate active meal and day queries.

### Dependencies and Transactions

Services depend on repository protocols and work with domain dataclasses. [FastAPI dependencies](../app/backend/src/api/deps/meal_deps.py) supply the PostgreSQL implementations. This keeps HTTP validation and SQLAlchemy models out of the service layer, at the cost of explicit mappings at both boundaries.

The [`get_db` dependency](../app/backend/src/db/deps.py) provides one SQLAlchemy session per request. Repositories can flush changes to obtain generated IDs or detect constraint violations, but they do not commit independently. The dependency commits on success and rolls back on failure, so an operation spanning several repositories can succeed or fail as a unit.

### Error Handling

Repositories translate known database constraint violations into domain errors. [Exception handlers](../app/backend/src/core/handlers/exception_handlers.py) map domain errors and request validation errors to `application/problem+json`. The response's `X-Request-ID` and the problem's `instance` field share a trace ID for correlating errors with backend logs.

## Authentication and Account Data

### Google Sign-In, Registration, and Consent

Both `/login` and `/register` use Google OpenID Connect. The backend requires a [verified email address](../app/backend/src/api/auth_router.py) but [identifies accounts](../app/backend/src/services/auth_service.py) by the provider and Google's subject identifier (`sub`). If no account is linked to that identity, the backend creates one.

MacroTrack requires explicit consent to process the user's food records, weight measurements, and nutritional goals, which may constitute health data.

At each sign-in, the backend checks whether the user has accepted the current version of the consent text. Users with valid consent receive a session immediately. New users and those who accepted an earlier version are redirected to `/consent`.

Until they accept, the backend issues a signed [`pending_consent`](../app/backend/src/core/pending_consent.py) cookie valid for ten minutes. This cookie authorizes only the consent flow, not access to tracking data.

When the user accepts, [`POST /auth/consent`](../app/backend/src/api/consent_router.py) verifies that the displayed version is still current, records the acceptance, and creates the session in one transaction. The session cookie replaces the temporary cookie.

### Session Validation

The browser holds an opaque random token in an `HttpOnly`, `SameSite=Strict` cookie, marked `Secure` in production. The [session service](../app/backend/src/services/session_service.py) stores a SHA-256 hash of the token in PostgreSQL rather than the token itself.

Each authenticated request requires a database lookup. In return, revoking one or all sessions takes effect on the next request, without waiting for the cookie to expire. A separate [cleanup job](../app/backend/src/jobs/cleanup_sessions.py) removes expired and revoked rows.

### Export and Deletion

Both operations use the account identified by the session. The [versioned JSON export](../app/backend/src/api/v1/schemas/user_export_schema.py) includes the profile, current goals, foods (including archived foods), meals, weight measurements, and consent records. It excludes OAuth identities, sessions, and the internal default food import flag.

In MacroTrack, withdrawing consent to store food records, weight measurements, and nutritional goals requires deleting the account. That is why the withdrawal option in Settings takes the user to the account deletion page. The account is deleted only after the user confirms deletion on that page.

The backend deletes the user row, and PostgreSQL removes all owned records, including OAuth links, consents, and sessions, in the same transaction through `ON DELETE CASCADE`. The backend clears authentication cookies and the frontend clears its SWR cache.

The database cascade does not cover technical logs, rights requests and replies, or data subject to legally required blocking. The [privacy policy](../legal/privacy-policy-v1.0.0.en.md#6-data-retention) specifies separate retention rules for these records.

## Nutrition and Weight Data

### Food Search and Import

Each account owns its food list. PostgreSQL uses `word_similarity` from `pg_trgm` to rank approximate name matches before pagination.

The optional import copies the [default catalog](../app/backend/src/catalogs/default_foods.json) into the account in English or Spanish. Once imported, foods become part of the user's personal catalog, and changing the interface language does not affect their names.

To enforce one import per account, [`PostgresFoodRepo`](../app/backend/src/repositories/postgres/food_repo.py) uses a conditional `UPDATE ... RETURNING` to change `default_foods_imported` from `false` to `true`. Only the request that changes the flag can insert the foods. Both changes share a transaction, so concurrent requests cannot import the catalog twice and a failed insert leaves the account eligible to retry.

### Daily Totals

[`PostgresDayRepo`](../app/backend/src/repositories/postgres/day_repo.py) joins meals to foods by food ID and user ID. PostgreSQL sums `value per 100 g × quantity in grams / 100` for calories, protein, carbohydrates, and fat.

- **Food edits:** Nutritional values are immutable because changing them would recalculate past meals. Renaming a food changes the name shown in past entries without changing their totals.
- **Archiving:** Deleting a food sets `deleted_at`. Existing meals still reference the food, but it is no longer available for new entries.
- **Consumption marker:** `consumed` is a visual reminder only. Every logged entry counts immediately, whether marked as eaten or not.

### Nutrition and Weight Charts

[`DayService`](../app/backend/src/services/day_service.py) fills dates without meal entries with zero totals. The nutrition chart and the optional calorie series on the weight chart use the same daily summaries. Nutrition goal lines show the user's current goals across the entire range, not the goals in effect on each date.

PostgreSQL enforces a single weight measurement per user per day. Unlike nutrition totals, missing weight measurements are not treated as zero. Users can turn interpolation between measurements on or off with a button on the [weight chart](../app/frontend/src/features/weights/components/WeightStatsSection.tsx). The chart can also carry the last known weight forward. These estimates exist only in the chart and never become recorded measurements.

## Frontend Architecture

### Features and State

Under [`app/frontend/src/`](../app/frontend/src/), `app/` composes routes and providers, `features/` groups code by business capability, and `shared/` contains reusable infrastructure and UI. For example, the weight and nutrition features share a date range selector and chart layout, while each feature defines its own series and calculations.

React manages form drafts and chart controls locally. The kcal calculator also runs in the browser. Saving a calorie goal sends the resulting value to the API without sending the personal inputs used to estimate it.

### Server Data and Caching

Feature hooks use SWR to cache server data. API functions use a [shared HTTP client](../app/frontend/src/shared/api/http.ts) that sends cookies and wraps unsuccessful responses in `HttpError`. For daily summaries, the SWR key includes the requested date range, so both charts can reuse the same data.

On the [home page](../app/frontend/src/features/days/pages/HomePage.tsx), the selected date comes from the URL. The meal list and daily summary load independently, while the page and the route guard share the current user query. The guard controls navigation; the backend enforces access on every protected request.

### Language and Theme

Language and theme preferences live in the browser, not in the account. [i18next](frontend/frontend-i18n-naming-and-expansion-guide.md) groups interface messages by namespace. Consent and privacy texts are separate, versioned [Markdown files](../legal/).

[`ThemeProvider`](../app/frontend/src/shared/theme-system/ThemeProvider.tsx) restores the saved theme from `localStorage` if it is valid. Otherwise, it follows the system’s theme preference, defaulting to light mode. It saves the selection in `localStorage` under the `theme` key and sets `data-theme` on the document root. [Semantic CSS variables](../app/frontend/src/shared/theme-system/themes/main-themes.css) supply colors to Tailwind utilities and charts, so components do not need separate rendering logic for each theme.
