# Responsive

Every project says who its screens are for, in `layout.target` of `.ligeirinho.yml`:

- **`responsive`** (default): phones, tablets and desktops. Everything below applies.
- **`mobile`**: phones only. Everything below applies, plus [Mobile only](#mobile-only), which replaces the
  tablet and desktop part.

## Layout rules

| Rule | Why |
|---|---|
| **Mobile first**: the base style is for phones; `min-width` adds on top | the phone is the hardest case; starting there avoids hiding things later |
| **Fluid layout**: no fixed px widths for columns; `max-width` only for text (readability) | fixed widths break between breakpoints |
| **Container queries**, never viewport ones: `@2xl:` not `sm:`, `@container` not `@media (min-width)`, `hostIsAtLeast(px)` (`libs/ui`) not `BreakpointObserver` | a component adapts to the space it has, not to the screen; it works the same in a sidebar, on a full page and in a mobile-only app's column. `app-root` is the outermost container, so `@2xl:` always has one |
| **Breakpoints only from the tokens** of the design system | three known breakpoints, not twenty |
| **Touch targets ≥ 40 px** | Material 3's compact scale (36 px buttons in a 40 px target, 40 px rows); WCAG 2.5.8 AA asks for 24 px |
| **Nothing that depends on hover** (menus, actions, information) | phones have no hover |
| **Tables become cards on phones** through a design system component | a wide table doesn't fit; one component solves it for every screen |

**Enforced by:** style lint (stylelint: forbids px `width` outside tokens, `@media` with non-token values, `:hover`
as the only trigger); automatic checks run on demand (below); checklist for the rest.

## Automatic checks (properties, not images)

For **every scenario** of every view, Playwright opens the previewer at **390, 768 and 1280** (`preview.widths`; a
mobile-only project: 360, 390 and 430, then the locked column at 1280), in light and dark,
and checks:

1. no horizontal scrolling (`scrollWidth <= clientWidth` on the document);
2. no clickable element cut off or off screen (below the fold of a scrolling area is fine);
3. every clickable target at least 40 × 40 px (a dense grid's, like a calendar's event chips, may be marked
   `data-touch-target="compact"` and held to 24 × 24);
4. every icon drawn as a glyph, not its name;
5. no axe violations (accessibility), at 390.

They run with the e2e, locally and on demand, never in a gate. `make e2e-changed` checks only the screens of the
projects a change touches (a change to the theme or to a `libs/ui` component checks that component's own screens,
not every screen using it); `make e2e` checks them all.

A new screen gets these checks **just by having scenarios**: the test reads the previewer's scenario list, nobody
has to write anything.

**Why:** image comparison is brittle and needs someone looking at it. Properties catch what actually breaks and
run on their own.

**Enforced by:** `e2e-kit` (a ligeirinho package), run on demand (`make e2e-changed`, through `gate.sh e2e`) before a
feature with screen changes closes.

## Mobile only

With `layout.target: mobile`, the screens are designed, reviewed and checked **only at phone widths**, and on any
wider screen the app is **locked to a phone-wide column**, centred, with the surface around it. Nobody designs a
tablet or desktop layout, because there is none.

| Rule | Why |
|---|---|
| **Phone widths only: 360, 390 and 430** (`preview.widths`); nothing wider than the column (480 px) | a small Android, an iPhone and a large one cover the phones; the rest is the column |
| **No tablet or desktop layout**: no `md:`/`lg:`/`xl:` variants, no `BreakpointObserver`, no "wide" branch in a view | the app never gets wider than a phone, so that code never runs and nobody checks it |
| **Adapt to the column, not the screen** (the container rule above, with no exception) | on a desktop the viewport is 1280 wide while the app is 480: a viewport query would switch to a layout the column can't hold |
| **What opens over the app** (a cascader's panel) takes the app's width (`appIsAtLeast(px)`); snack bars and corner notifications follow the screen | a panel belongs to the app; a toast belongs to the device |
| **Bars stick with `position: sticky`** inside the shell, not `position: fixed` | a fixed bar spans the whole screen on a desktop, outside the column |
| **Phone-first patterns**: lists, not tables; a bottom sheet or a full-screen dialog, not a side panel; one column of fields | they are what a phone can show; no "cards on phones" variant needed |
| **The shell is locked by the template** (`LAYOUT_TARGET` in `apps/web/src/app/layout-target.ts`, the same as `layout.target`; `app-root` marked `data-ligeirinho-shell`) | one place locks every screen; the screens don't know about it |

The checks open every scenario at the phone widths (the five checks above), then **at 1280**, where the element
marked `data-ligeirinho-shell` must be at most 480 px wide and centred, the five checks must still pass inside it,
and **the column must be laid out exactly as on a 480 px phone** (same elements shown, same boxes): a viewport
query or a `BreakpointObserver` anywhere inside shows up there. The responsive e2e also fails when `layout.target` and `LAYOUT_TARGET` disagree, and when a mobile-only project
lists a width wider than the column. The previewer shows only phone presets.

Start a mobile-only project with `scripts/init.sh <dir> --layout mobile`. To switch an existing project, change
`layout.target` and `preview.widths` in `.ligeirinho.yml` and `LAYOUT_TARGET` together.

**Enforced by:** `e2e-kit`, run on demand before a feature with screen changes closes (phone widths, the locked
column at 1280 and its layout against the phone, the two settings agreeing); checklist for the rest.
