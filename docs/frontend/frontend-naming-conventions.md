# Frontend Naming Conventions

These conventions apply to code under `app/frontend/src/`. All source paths below are relative to that directory. For translation keys and namespaces, see the [Frontend i18n Naming and Expansion Guide](frontend-i18n-naming-and-expansion-guide.md).

## Core Rules

- Folder names MUST use lowercase `kebab-case` (e.g., `foods`, `theme-system`).
- React components, pages, providers, contexts, classes, and types MUST use `PascalCase` (e.g., `FoodForm`, `ThemeContext`, `HttpError`).
- Variables, functions, cache key objects, and runtime configuration objects MUST use `camelCase` (e.g., `foodId`, `getFood`, `foodsKeys`, `appConfig`).
- Fixed module-level constants SHOULD use `UPPER_SNAKE_CASE` (e.g., `FOODS_BASE_URL`).
- CSS custom properties MUST use lowercase `kebab-case` after the `--` prefix (e.g., `--surface-card`).
- Names MUST be explicit. Use abbreviations only for established technical terms (e.g., `API`, `HTTP`, `SWR`, `ID`, `URL`).

## Module Layout

| Responsibility | Path pattern |
| --- | --- |
| Routes | `features/<feature>/router.tsx` |
| Pages | `features/<feature>/pages/` |
| Components | `features/<feature>/components/` |
| Hooks | `features/<feature>/hooks/` |
| API | `features/<feature>/api/` |
| Models | `features/<feature>/model/` |
| Utilities | `features/<feature>/lib/` |

## Feature Conventions

- Feature name: a business capability or resource (e.g., `auth`, `settings`, `foods`), not a UI pattern or technical mechanism (e.g., `list-view`, `api-client`).
- Keep feature-specific code in `features/<feature>/`. Create subdirectories only when needed.
- Place reusable code under `shared/` by responsibility (e.g., `api/`, `components/`, `config/`, `hooks/`, `i18n/`, `lib/`, `theme-system/`).

## Router Conventions

`AppRouter` registers pages directly or delegates a group of routes to a feature router.

- Feature router file: `features/<feature>/router.tsx` (e.g., `features/foods/router.tsx`).
- Exported router component: `<Feature>Router` (e.g., `FoodsRouter`, `WeightsRouter`).
- Route parameters: `camelCase` with entity context (e.g., `foodId` rather than `id`).

## Component and Page Conventions

- Component file: `<Component>.tsx` (e.g., `FoodForm.tsx` exports `FoodForm`). Include the feature or entity when it helps identify the component.
- Page component: `<Name>Page` (e.g., `FoodsPage`, `StatisticsPage`).
- Props type: `<Component>Props` (e.g., `FoodFormProps`).
- Callback prop: `on<Action>` (e.g., `onSubmit`).
- Local event handler: `handle<Action>` (e.g., `handleSubmit`).

## Hook Conventions

Hook names MUST start with `use`. The file name SHOULD match the exported hook (e.g., `useFoods.ts` exports `useFoods`).

- Single resource: `use<Entity>` (e.g., `useFood`).
- Collection: `use<Entities>` (e.g., `useFoods`).
- Mutation: `use<Action><Entity>` (e.g., `useCreateFood`, `usePatchFood`, `useDeleteFood`).
- Return values: expose domain-specific names for data and actions (e.g., `foods`, `createFood`) and conventional names for request state (e.g., `isLoading`, `error`).

## API Conventions

### Modules and Cache Keys

Group API modules by resource or capability under `features/<feature>/api/`.

- API functions: `<resource>.api.ts` (e.g., `foods.api.ts`, `consent.api.ts`).
- API types: `<resource>.types.ts` (e.g., `foods.types.ts`).
- Cache keys: `<resource>.keys.ts` (e.g., `foods.keys.ts` exports `foodsKeys`).
- Cache key members: `all`, `list`, and `detail` where applicable. Name additional keys after the operation (e.g., `foodsKeys.importDefaults`).

Start API function names with a verb and include the resource or operation (e.g., `getFood`, `getFoods`, `createFood`, `patchFood`, `deleteFood`, `importDefaultFoods`).

### Request and Response Types

- Request types: `<Entity><Operation>ApiRequest` (e.g., `FoodCreateApiRequest`, `FoodUpdateApiRequest`).
- Response types: `<Entity><Shape>ApiResponse` (e.g., `FoodApiResponse`, `FoodListApiResponse`). Omit the shape for a single entity.
- List filters: `<Entity>ListApiFilters` (e.g., `FoodListApiFilters`).
- Mutation arguments: `<Entity><Operation>Mutation` when grouping an ID and a request body (e.g., `FoodUpdateMutation`).

API fields MUST match the backend JSON contract (e.g., `is_deleted`, `per_page`, `sort_by`). Use `camelCase` for properties created by the frontend. For example, `useFoods` maps `data.per_page` to `pagination.perPage`.
