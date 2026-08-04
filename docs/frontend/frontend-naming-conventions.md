> WIP: This file is subject to change.

# Frontend Naming Conventions

## Purpose
Define the REQUIRED naming conventions for frontend modules and symbols in this repository.

## Scope
This policy applies to frontend code under:
- `app/frontend/src/`

i18n key and namespace naming is defined in `docs/frontend/i18n/frontend-i18n-naming-and-expansion-guide.md`.

## Core Rules
- Feature and folder names MUST use lowercase `kebab-case`.
- Resource feature names SHOULD be plural when the feature represents a collection-backed backend resource.
- React components, pages, providers, contexts, classes, and types MUST use `PascalCase`.
- Hooks MUST use the `use<Subject>` pattern.
- Variables and functions MUST use `camelCase`.
- Fixed global constants SHOULD use `UPPER_SNAKE_CASE`.
- Feature key objects and runtime config objects MUST use `camelCase`.
- CSS custom properties MUST use lowercase `kebab-case`.
- API type property names MUST match the backend JSON contract (`is_active`, `created_at`, `per_page`).
- Names MUST be explicit.
- Abbreviations MUST NOT be used unless they are established technical terms (`API`, `HTTP`, `SWR`, `ID`, `URL`).

## Folder Structure Naming
Frontend code MUST use these top-level folders:

- `app/frontend/src/app/`
- `app/frontend/src/features/`
- `app/frontend/src/shared/`

Feature code SHOULD use this structure when the corresponding files exist:

- `app/frontend/src/features/<feature>/api/`
- `app/frontend/src/features/<feature>/components/`
- `app/frontend/src/features/<feature>/hooks/`
- `app/frontend/src/features/<feature>/lib/`
- `app/frontend/src/features/<feature>/pages/`
- `app/frontend/src/features/<feature>/router.tsx`

Shared code SHOULD use these folders when the corresponding files exist:

- `app/frontend/src/shared/api/`
- `app/frontend/src/shared/config/`
- `app/frontend/src/shared/hooks/`
- `app/frontend/src/shared/i18n/`
- `app/frontend/src/shared/lib/`
- `app/frontend/src/shared/theme-system/`

## Feature Naming
Feature folder names MUST describe a business capability or resource, not only a technical implementation or UI pattern.

Examples:
- `products`
- `auth`
- `items`

Anti-patterns:
- `api-client`
- `form-handler`
- `modal-manager`
- `list-view`

## App and Router Conventions
Application shell files:
- App shell: `App.tsx` / `App`
- Provider composition: `AppProviders.tsx` / `AppProviders`
- Root route composition: `AppRouter.tsx` / `AppRouter`

Feature routers:
- File name: `router.tsx`
- File role: aggregate all pages for one feature.
- Exported component name: `<Feature>Router`
- Route parameter names: `camelCase` with entity context (example: `productId`)

## Component and Page Conventions
Feature components:
- File and exported component names MUST use descriptive `PascalCase` with feature or entity context.
- Component prop types MUST use the pattern `<ComponentName>Props`.
- Event callback props MUST use `on<Action>`.
- Local event handlers MUST use `handle<Action>`.

Examples:
- `ProductsList`
- `ProductsTable`
- `ProductCreateForm`
- `ProductDetailSearchForm`
- `ProductsTableProps`
- `onOpenDetail`
- `handleSubmit`

Page files and components MUST use the `<Name>Page` suffix.

Examples:
- `ProductsPage.tsx`
- `ProductDetailPage.tsx`

## Hook Conventions
Hook files MUST match the exported hook name.

Action hook names SHOULD use the `use<Action><Entity>` pattern.

Read hook names SHOULD indicate whether the hook returns one resource or a collection. Use singular entity names for detail-style hooks and plural entity names for list-style hooks.

Examples:
- `useProduct`
- `useProducts`

Mutation hooks SHOULD use verb-first names.

Examples:
- `useCreateProduct`
- `usePatchProduct`
- `useDeleteProduct`

Hook return values SHOULD expose semantic feature-language names instead of only generic data names.

Examples:
- `product`
- `createProduct`
- `patchProduct`
- `deleteProduct`
- `isError`
- `isLoading`

## API Conventions
Feature API modules:
- API file name: `<entities>.api.ts`
- Type file name: `<entities>.types.ts`
- Key object name: `<entities>Keys`
- Key object members: `all`, `list`, and `detail` when applicable.

API functions MUST use verb-first names with entity context.

Examples:
- `getProducts`
- `getProduct`
- `createProduct`
- `patchProduct`
- `deleteProduct`

API request, response, and filter types MUST use:
- `<Entity><Operation>ApiRequest`
- `<Entity><Shape>ApiResponse`
- `<Entity>ListApiFilters`

Examples:
- `ProductCreateApiRequest`
- `ProductUpdateApiRequest`
- `ProductApiResponse`
- `ProductListApiResponse`
- `ProductListApiFilters`
