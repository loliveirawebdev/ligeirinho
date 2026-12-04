# E2E

## Only critical journeys, truly end to end

E2E covers the journeys that stop the product if they break: login, invite and accept, create and see it in the
list, permission denied, payment… Real front end, API and database, **no mocks**.

**Why:** e2e is expensive and slow. Everything else is already covered by unit, component and integration tests.

**Enforced by:** the plan lists the journeys touched; **a new critical journey without e2e doesn't close** (close
checklist: the test is written; running it is the user's call).

## How to write them

| Rule | Why |
|---|---|
| Elements by role and accessible text (`getByRole`, `getByLabel`), **never by CSS class** | tests what the user sees, and enforces accessibility on the side |
| **No `sleep`** / `waitForTimeout`; wait for state (`expect(...).toBeVisible()`) | sleep is slow and flaky at the same time |
| **Each test creates its own data** (through the factories/seed) | tests run in parallel and in any order |
| Trace kept on failure | you can see what happened without running it again |
| Same seed as Bruno and the previewer | a single example dataset (see [testing.md](testing.md)) |

**Enforced by:** Playwright lint (`eslint-plugin-playwright`: `no-wait-for-timeout`, `prefer-native-locators`, a
rule that forbids `locator('.class')`); `e2e-kit` config with `trace: 'retain-on-failure'`.

## Where it runs

The whole stack in Docker with a clean database, **locally and on demand only**: they are slow and need the whole
stack, so no gate runs them (not `make check`, not `make gate` or CI), no hook and no stage does: the agent runs
them only when the user asks.

- `make e2e-changed` → only the journeys of the areas the change touches (`libs/<area>/…` →
  `<area>.journey.spec.ts`) and the journey specs it changed; when the user asks, the agent runs it through
  `gate.sh e2e`, under the same machine-wide lock as the gate (one heavy Docker run at a time);
- `make e2e` → all of them.
