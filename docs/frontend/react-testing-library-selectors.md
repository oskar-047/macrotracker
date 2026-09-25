# Selectors in React Testing Library

## Problem

A test should verify a component's **behavior**, not its implementation details. Selectors based on CSS or Tailwind classes are fragile:

```ts
container.querySelector(".stroke-nutrient-kcal");
```

If styling changes while the component continues to work, this test fails for no behavioral reason.

## Solution

Use the selector priority below only when that selector naturally applies to the element. Do not change a component or add accessibility attributes solely to make `getByRole` or any other specific selector work. If a role selector is unavailable, try the other suitable natural selectors; use `getByTestId` only when none is available. Avoid fragile identifiers, especially CSS classes. Use text only when it is stable, visible content relevant to the behavior being tested.

## Selector Priority

1. **`getByRole`** — Preferred when the element has a suitable accessible role, such as `button`, `textbox`, or `img`. Use `name` to distinguish elements by accessible name.
2. **`getByLabelText`** — Use for controls naturally associated with a `<label>`.
3. **`getByText`** — Use when stable, visible text is relevant to the behavior being tested.
4. **`getByTestId`** — Use only when no suitable role, label, or stable text selector is available. Add a `data-testid` attribute:

   ```html
   <div data-testid="progress-ring"></div>
   ```

## Rules

- Prefer natural accessible roles and labels; use stable visible text only when relevant.
- Do not add `role` or `aria-label` solely to make an element easier to select in tests.
- Do not use CSS or Tailwind classes, or other fragile implementation details, as selectors.
- Add `data-testid` only as the last resort when no suitable natural selector exists.
- Write tests that remain valid across styling changes and refactors that preserve behavior.
