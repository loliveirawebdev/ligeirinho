# `.ligeirinho.yml`

The file at the repository root that says "this project uses ligeirinho". Without it, the plugin stays quiet.

A **two-level** YAML file (section and key), so hooks can read it without extra dependencies.

```yaml
version: 1

commands:
  test: make test            # fast; runs before every commit (toolbox up, docker compose exec)
  gate: make check           # only what changed, never widens; the close stage requires it green
  full_gate: make gate       # everything, fresh container; CI runs it, not the local hooks
  preview: make preview      # starts the previewer at /__preview
  e2e: make e2e              # on demand only, never in a gate
  e2e_changed: make e2e-changed  # the e2e of what changed; scripts/gate.sh e2e runs it at the close

docs:
  areas: docs/areas
  features: docs/features

layout:
  target: responsive         # responsive | mobile: phones only, locked to a phone column (rules/responsive.md)

preview:
  url: http://localhost:4200/__preview
  widths: 390,768,1280       # mobile: 360,390,430 (the default for mobile; nothing over 480)

copy:
  source: en                 # the locale texts are written in first and approved in
  locales: en                # every locale the product ships, comma separated (en, es, pt-BR)
  register: formal           # formal | neutral (rules/copy.md)

adoption:
  enabled: false             # true in an existing project: rules old code doesn't meet yet become warnings
```

| Key | Required | Used by |
|---|---|---|
| `commands.test` | yes | the before-commit hook |
| `commands.gate` | yes | `scripts/gate.sh`, close stage |
| `commands.full_gate` | no | `scripts/gate.sh full` |
| `commands.preview` | if there's a front end | preview skill |
| `commands.e2e` | no | on demand; `scripts/gate.sh e2e` when there's no `commands.e2e_changed`; no gate runs it |
| `commands.e2e_changed` | no | `scripts/gate.sh e2e` (close stage); with neither key the close stage asks for no e2e |
| `docs.areas`, `docs.features` | no (default `docs/areas`, `docs/features`) | skills, stop hook |
| `layout.target` | no (default `responsive`) | rules/responsive.md, plan/preview/catalog skills, `e2e-kit` (`readLayoutConfig`); the template's `LAYOUT_TARGET` must match |
| `preview.url`, `preview.widths` | no (defaults above; `mobile`: 360,390,430) | preview skill, `e2e-kit` |
| `copy.source`, `copy.locales` | no (default `en`) | `@ligeirinho/copy-text` lint (through `readCopyConfig`), plan and preview skills |
| `copy.register` | no (default `formal`) | plan and preview skills (rules/copy.md) |
| `adoption.enabled` | no (default `false`) | every rule |

Working state (current feature, stage, green-gate stamp) lives in `.ligeirinho/`, outside git.
