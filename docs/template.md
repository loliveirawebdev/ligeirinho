# The template

`template/` is the starting point for new projects. `scripts/init.sh <dir>` copies it, names the project after the
folder (or `--name`) and makes the first commit. `--layout mobile` makes it phones only: `layout.target: mobile`,
phone widths and `LAYOUT_TARGET = 'mobile'`, so the app is locked to a phone column on wider screens
(rules/responsive.md "Mobile only"). The project installs ligeirinho's packages from this repository's
[GitHub Releases](https://github.com/loliveirawebdev/ligeirinho/releases): public tarballs, no registry and no
token.

## What's in it

A small task list (create, list, complete), built the way the [rules](../rules/README.md) ask, so the first real
feature has an example to follow in every layer.

| Where | What |
|---|---|
| `libs/tasks/{domain,application,infrastructure,api,web}` | the `tasks` area, one lib per layer, tagged `area:tasks` and `layer:*` |
| `libs/shared/{kernel,database,http,auth}` | typed errors and ids, Prisma client, Problem Details, the deny-by-default access guard |
| `apps/api` | NestJS composition root; `--export-openapi` writes the contract |
| `apps/web` | Angular (zoneless, signals) with Angular Material (M3 theme in `src/theme.scss`); `/__preview` in dev |
| `apps/e2e` | Playwright journeys and responsive checks over every preview scenario |
| `prisma/` | schema and migrations |
| `bruno/` | one request per route, kept in sync with the contract |
| `docker/`, `compose.yaml` (`compose.ci.yaml` in CI), `Makefile`, `tools/check.sh` | everything runs in the toolbox container |
| `.ligeirinho.yml`, `AGENTS.md`, `CLAUDE.md`, `.claude/`, `.codex/` | ligeirinho enabled for each agent |

## Versions

Nx 24, Angular 22.2, NestJS 11, Prisma 7 (`prisma-client` generator, `@prisma/adapter-pg`), TypeScript 6.0,
Vitest 5, Playwright 1.65, Angular Material 22 (Material 3) with Tailwind 4 for layout, Postgres 18, ESLint 10. Exact versions are in
`template/package.json` and `template/pnpm-lock.yaml`.

## The gate (`make check`)

`tools/check.sh` runs, for what changed since `origin/main` (on `main` with nothing unpushed: the uncommitted
changes). A local run never widens to a full one; the full run is CI's:

1. the preview registry is up to date;
2. `nx affected -t lint typecheck test build`;
3. `ligeirinho-jscpd` (copy-paste) and `gitleaks` (secrets, only in the new commits and changed files);
4. integration tests against a fresh test database;
5. the OpenAPI contract, when the API is affected: Spectral with `@ligeirinho/spectral-ruleset` and
   `ligeirinho-bruno drift`.

`make gate` runs the same for everything in a fresh container. CI runs it on every push to `main` and every pull
request (`.github/workflows/gate.yml`); the local hooks never do. CI keeps the Nx cache and the pnpm store between
runs (`compose.ci.yaml` puts them in `.ci-cache/`, which `actions/cache` restores and saves only after a green run,
keyed by the lockfile, `nx.json` and the toolbox Dockerfile), so tasks whose inputs did not change are replayed.

## The e2e (on demand)

The e2e journeys and the responsive checks over every preview scenario are slow and need the whole stack, so **no
gate runs them**, local or CI, and no hook does. Run them locally, on demand:

- `make e2e-changed`: the journeys of the areas the change touches (and the journey specs it changed) and the
  responsive checks of the screens it touches, since `origin/main` (skipped when it touches neither);
- `make e2e`: every journey and every screen.

The close stage runs `make e2e-changed` through the plugin's `scripts/gate.sh e2e` (machine-wide lock, green stamp
on the commit) and doesn't close without it green; when the change touches no journey and no screen it selects
nothing and passes.

## Releasing the packages

1. Bump `version` in every `packages/*/package.json` (they move together).
2. Commit, then push a tag `v<version>`. The `release` workflow checks the versions, runs every package's tests,
   packs them and creates the GitHub Release with the tarballs attached.
3. Run `scripts/update-template-lockfile.sh <version>`: it points `template/package.json` at the new release and
   refreshes `template/pnpm-lock.yaml`. Commit.

An existing project updates by changing the version in its six `@ligeirinho/*` URLs and running `pnpm install`.

## Trying package changes before a release

`scripts/init.sh <dir> --local` packs the packages from this checkout into `<dir>/vendor/ligeirinho/` and installs
them from there (needs pnpm on the host).
