# Design

How a screen should look, so the agent's screens read like a product a designer shipped, not like generated UI.
[responsive.md](responsive.md) covers how a screen adapts; this file covers what it looks like at any size.

Adapted for real app screens from the craft rules in Benji Taylor's
[stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) skill (MIT), which are written for product
illustrations.

## Reuse first: the catalog

Screens are composed from the project's catalog (`libs/ui`, its README lists every component and screen pattern):
the app shell, page header, filter bar, data table, item list, detail list, input group, notice, empty and loading
states. They wrap Angular Material and add what real screens kept getting wrong.

| Rule | Why |
|---|---|
| **Read `libs/ui/README.md` before writing a view,** and start from the closest screen pattern (`src/examples`) | the agent that composes existing parts can't drift; the one that rebuilds them always does |
| **Never rebuild what the catalog has** in a screen: no `mat-sidenav-container`, `mat-table`, error blocks or field-and-button groups by hand (the lint `@ligeirinho/use-catalog` names the component to use) | every rebuilt copy differs a little, and the little differences are the ugliness |
| **If it almost fits, change the catalog,** for every screen; a new pattern goes into the catalog first, with scenarios, harness and tests (the `catalog` skill) | a one-off variant in a screen is the start of the next inconsistency |

## The one idea

**A screen shows the user's task, simplified to what they need now, with one clear place for the eye to land.**

Generated UI fails in five ways. Name the one you see before fixing anything:

| Failure | What it looks like |
|---|---|
| **Too much** | every field, number and badge on screen at once; three ways to do the same thing |
| **Wireframe** | gray boxes and a button; correct but nothing to recognize |
| **Boxed** | every block in its own bordered card, cards inside cards |
| **Flat** | everything the same size and weight; the eye has nowhere to land |
| **Generic** | could be any app: default grays, a sparkle icon, a purple gradient, an invented logo |

**Why:** these are the tells people notice first. Naming them makes the review concrete instead of "make it nicer".

## Hierarchy

| Rule | Why |
|---|---|
| **One focal element per screen:** the thing the user came to do or see | a screen with two heroes has none |
| **The heaviest marks sit on the subject:** size, weight and the accent go to what matters; secondary information is quieter (smaller, `text-on-surface-variant`), never decorated | weight is a budget; spent everywhere it means nothing |
| **One number gets to be big;** the rest are normal text | a dashboard of equal big numbers is flat |
| **Hierarchy from size, space and one weight step,** not from more boxes, borders or colors | boxes add noise faster than they add order |
| **No cards inside cards.** A card is for an object the user acts on as a whole; a section is just space and a heading. Structure content through proximity grouping (whitespace), typographic hierarchy, or subtle dividers rather than drawing boxes inside boxes | nested frames are the most common "boxed" failure and create visual clutter and margin tangencies |
| **Say it once:** one primary action per screen or section, one confirmation of a result | repeated signals compete with each other |
| **Simplify before polishing:** the fewest surfaces and words that do the job; borders, badges and shadows only where they earn their place | polish on clutter is still clutter |
| **Judge the silhouette first:** squint (or look at the 390 px preview zoomed out). Subject, support and empty space should make one clear picture | details can't fix a confused composition |

## Content

| Rule | Why |
|---|---|
| **Real words:** labels and sample data from the domain (the scenarios' data), never lorem ipsum or "Item 1" | fake text hides whether the layout works with real lengths |
| **Scenarios include the hard cases:** the long name that wraps, the empty list, the error, one item, many items | layouts break on the cases nobody drew |
| **Empty and error states say what happened and what to do next,** with the action right there | "No data" is a dead end |
| **Keep the domain's signature content:** the avatar, the thumbnail, the status the user scans for | swapping it for generic rows makes every screen look the same |

## Words

The copy is part of the design: chatty or generic copy makes a well-drawn screen look generated. The register
(formal, impersonal), the structures (button = verb + object, error = what happened + what to do), the glossary
and the keys are in [copy.md](copy.md), for every language. No text is written in a template.

## Type

| Rule | Why |
|---|---|
| **One family:** the theme's font (Roboto by default). Monospace only for code, identifiers and aligned numbers | a second family is noise unless it carries meaning |
| **Sizes from the M3 type scale only** (`text-title-medium`, `text-body-large`…): inputs stay 16 px on phones (smaller makes iOS zoom in), nothing under 12 px | real sizes keep it legible; a scale keeps it consistent |
| **Line height at least 1.3 for UI text,** around 1.5 for paragraphs; paragraphs capped at about 65 characters (`max-w-prose`) | tight or very long lines are hard to read |
| **Numbers that are compared or that change use `tabular-nums`** | proportional digits jump and misalign in columns |
| **One weight step for hierarchy** (regular and medium or semibold), not four | many weights read as indecision |
| **A title over its subtitle reads as one item:** 4 to 6 px apart, with more space before the next item | proximity is what groups them |

## Spacing and alignment

| Rule | Why |
|---|---|
| **Spacing from the scale only** (Tailwind's 4 px steps, which match M3's 4 dp grid); no arbitrary values like `mt-[13px]` | a scale makes rhythm; arbitrary values make drift |
| **Proximity groups:** things that belong together are closer to each other than to anything else; never spread items evenly to fill a space | even spacing erases the structure |
| **Text keeps an inset of at least 12 px (16 px is the default)** from the edge of a card, panel or row; nothing touches a border | text touching an edge is the clearest "unfinished" signal |
| **Inputs, selects and buttons in one row share one height** (48 px for a field and the button beside it at the compact scale, see "The look") | mismatched control heights in a row are the first thing a designer spots |
| **A standalone button sits 8 to 12 px from the field or block it belongs to** (unless attached in an Input Group, see "Controls") | touching reads as a mistake; far away it belongs to nothing |
| **No near-tangents:** two edges either line up exactly or are at least 8 px apart | edges 1 to 3 px apart look like an accident |
| **Headroom for floating labels:** always space outline fields considering their **focused** state — the floating label rises ~8 px above the top border, so leave at least 12 px (e.g. `gap-3` / `mt-3`) from the heading or control above it; below the field, leave at least 8 px before suggestions | an outline field that looks fine when empty collides with its heading the moment the user focuses it |
| **Nested rounded shapes:** outer radius = inner radius + the padding between them; even padding on every side | mismatched radii look off even when nobody can say why |
| **Columns line up:** rows of a list share one grid (fixed tracks), optional content keeps its track empty | ragged columns make a list hard to scan |
| **Every column aligns to the start (left in LTR), numbers, money and dates included;** a column aligns otherwise only when the user asks for it | a table with some columns on the left and others on the right reads as two tables; one edge is calmer and scans the same way across the row (`tabular-nums` keeps digits lined up) |
| **A control hugs its content;** it doesn't stretch with its contents stuck at one end (full width on phones is a layout choice, not a default) | lopsided controls look broken |
| **Dots, badges and focus rings stay inside the content edge** | marks that stick out read as glitches |
| **Fix overflow by fitting the content** (wrap, truncate with a tooltip, shorten), not by widening the container | a wider box only moves the problem to the next width |
| **An icon beside text lines up with the first line** (`items-start`), never with the middle of a block that can wrap (the lint catches `items-center` with an icon and a `p`/`div`) | a centered icon floats loose when the text wraps to three lines |
| **Content in a container keeps the container's inset;** what goes edge to edge (a table, a divider, an image) does so on purpose, all the way, never half in | a block that bleeds out on one side looks like a mistake |
| **A field's hint and error live in its subscript** (`mat-hint`, `mat-error`), never as a loose paragraph below or as text inside the field | loose text pushes the layout and detaches from the field |
| **Actions inside a block align with its content inset** and sit at its end (`gap-2` between them) | buttons that ignore the padding look pasted on |
| **The browser's default margins are gone** (lists, definition lists, headings, figures: base reset in `styles.css`); all spacing comes from the scale | default margins are where uneven gaps come from |

## Color

| Rule | Why |
|---|---|
| **Colors only from the theme's tokens** (`bg-surface`, `text-on-surface-variant`, `bg-primary`, `border-outline-variant`, …), never hex values or Tailwind's raw palette (`bg-blue-500`) in components | tokens make light and dark work and keep one palette |
| **One neutral family and one accent** to start; the accent marks the primary action and the current selection, little else | an accent everywhere is no accent |
| **Status colors mean status only** (destructive, success, warning), and never color alone: an icon or a word goes with it | color-blind users and quick scanning both need the second cue |
| **Try the fill alone before adding a border;** a border is for separation or state, not decoration | redundant borders are where "boxed" starts |
| **No decorative gradients, glows or glassmorphism** unless the product's identity asks for them | they date fast and fight the content |
| **Hover and press are Material's state layers;** never add your own hover colors, shadows or gradients to controls | a second hover system fights the first |
| **Dark theme: depth from a lighter surface, not from shadows** | shadows disappear on dark backgrounds |
| **Check both themes:** a screen that works in light is not proven in dark; the previewer shows both side by side | the second theme is where forgotten raw colors show up |
| **Quiet is not faint:** muted text still passes contrast against its real background | low-contrast "elegant" gray fails real users (axe checks it in the responsive e2e) |

## Icons and imagery

| Rule | Why |
|---|---|
| **One icon set** (Material Symbols through `<mat-icon>`), one size per context (24 px default, 20 px in dense rows and buttons) | mixed sets and weights are a top tell of generated UI |
| **Never hand-draw an icon or a logo** in SVG; never invent a logo (a letter in a colored square); use the real mark or a plain text wordmark | hand-made glyphs never match their neighbors |
| **An icon earns its place:** it speeds recognition (actions, status, navigation); no icon on every label | decorative icons are noise |
| **Icon-only buttons have an accessible label** (and a tooltip on desktop) | an unlabeled icon is a guess |
| **Emoji are content, never icons** | they render differently on every platform and look unprofessional as UI |
| **AI features get no sparkle, wand or purple:** show what the feature does, in the same visual language as the rest | the sparkle is the most generic mark in software today |
| **No invented illustrations;** a simple icon or nothing in empty states | generic stock art cheapens the screen |

## Density

| Rule | Why |
|---|---|
| **Density follows the task:** a list the user scans every day can be compact; a form filled once a month gets room | one density for everything is wrong for most screens |
| **Empty space is allowed** when it is hierarchy; it is not when it is a void (a list that stops halfway down a pane with nothing below, a gap between a label and its value) | whitespace groups; voids look unfinished |
| **Enlarge or clarify content before adding more elements** | more anatomy is rarely the fix |

## The look: Material 3

Every app built from the template shares one look: Google's [Material 3](https://m3.material.io), through
[Angular Material](https://material.angular.dev). Looking like a Google product is the point: the components,
spacing, type scale and states are already decided and tested, so screens come out right without inventing a style.
**An app changes only its theme** (below); everything else is shared and changes in the template, for everyone. It
lives in `apps/web/src/theme.scss` (the Material theme, in a THEME and a BASE block) and `apps/web/src/styles.css`
(the system tokens as Tailwind utilities).

### Theme: the only part an app changes

| Setting | What it is |
|---|---|
| `$app-accent` | the app's one hue: a prebuilt palette (`mat.$azure-palette`, `$blue`, `$green`, `$violet`, `$rose`…) or one generated from a brand color with `ng generate @angular/material:theme-color`. Material derives primary (actions, links, focus) and a softer secondary (selection: chips, the current page, tonal buttons) from it, for light and dark, already passing contrast |
| `$app-tint` | how much of the accent's hue the grays carry: `0` pure gray, `1` (default) a soft tint like Tailwind's slate next to blue, up to about `1.5` |
| `$app-tertiary` | a second hue for the rare accent that must differ (charts, a highlight); the accent by default |
| `$app-font` | the font family; Roboto by default (self-hosted through `@fontsource/roboto`). An app with a brand font self-hosts it and names it here |

**How the colors talk** is fixed in BASE, the same for every app: every color comes from the accent's hue. Surfaces,
borders and text are grays tinted with it (by `$app-tint`, on slate's curve: barely near white, most in the middle),
selection (chips, the current page, tonal buttons, the avatar) is a soft version of it (`secondary-container`),
actions are the accent itself (`primary`), and the meanings are fixed: error red (`error`, `error-container`) and
success green (`success`, `success-container`). The app shell's frame (drawer and top bar) is `surface`; the page on
it is `surface-container-lowest`.

Don't touch the BASE block per app, don't override component tokens per app and don't restyle components with
Tailwind: if an app needs something the look doesn't give, it is a template change.

### Components first

| Rule | Why |
|---|---|
| **Use the Angular Material component for anything it has:** buttons (`matButton="filled" \| "tonal" \| "outlined" \| "text"`, `matIconButton`, `matFab`), `mat-form-field` + `matInput`, `mat-select`, `mat-checkbox`, `mat-slide-toggle`, `mat-radio-group`, `mat-chip-listbox` (filters), `mat-list`, `mat-table`, `mat-tabs`, `mat-menu`, `mat-dialog`, `mat-sidenav`, `mat-snack-bar`, `mat-progress-bar`, `mat-tooltip` | each one already has the M3 states, focus, touch target and accessibility; a hand-built version never matches |
| **Tailwind is for layout only** (flex, grid, gap, padding, max-width, breakpoints). Colors and type come from the token utilities: `bg-surface`, `bg-surface-container`, `text-on-surface-variant`, `border-outline-variant`, `bg-error-container`…, and the type scale `text-headline-medium`, `text-title-medium`, `text-body-large`, `text-label-large`… | the tokens are what make light and dark and every app's palette work |
| **Never restyle a Material component's internals** (`.mdc-*`, `.mat-mdc-*` selectors, `::ng-deep`). If a size must change, set its documented token (a `--mat-*` custom property, e.g. `[--mat-button-filled-container-height:48px]`) | internals change between versions; tokens are the supported API |

### Page and type

| Rule | Why |
|---|---|
| **Page = `surface`;** groups that need a backdrop sit on `surface-container-low` / `surface-container`, never on a shadow | M3 separates with tonal surfaces, not borders and shadows |
| **The type scale only:** page title `text-headline-medium` (or `headline-small` on dense screens), section titles `text-title-large` / `title-medium`, body `text-body-large` / `body-medium`, metadata `text-body-small` in `text-on-surface-variant` | the scale is the hierarchy; arbitrary sizes break it |
| **Pages use the full width of the content area** (the app shell adds only the side padding); a form or a block of prose inside it may cap its own width (`max-w-2xl`) | long lines and stretched forms are hard to use |

### Controls

| Rule | Why |
|---|---|
| **One filled button per screen or section** for the primary action; tonal for secondary emphasis, outlined or text for the rest | emphasis is a budget |
| **Text fields are `appearance="outline"`** with a `mat-label` (never a placeholder-only field); `subscriptSizing="dynamic"` when no hint or error is shown, so rows don't carry empty space | the floating label stays visible while typing |
| **A button next to a text field, or full width under it, matches its 48 px height** (`[--mat-button-filled-container-height:48px]`, same token family for outlined/tonal; `ui-input-group` does it beside a field) | mismatched control heights are the first thing a designer spots; a 36 px bar under a 48 px field reads thin and unfinished |
| **Text with a fixed shape is masked** (tax ids, phone, postal code, dates, plates): `[uiMask]` on the `matInput`, a pattern from `MASKS` or the screen's own; the form keeps the characters typed, the field shows them formatted | a hint saying "numbers only" leaves the formatting to the user and the validation to luck |
| **Input + direct action is `ui-input-group`:** when a button triggers the immediate action of a text field (add item, invite, subscribe), the field and the button are one attached block of one height. Never a text button inside the field (`matSuffix` holds only icon buttons such as clear or show password; the lint checks it) | a square field beside a loose pill button, or an action hidden inside the field, both read as unfinished |
| **Field suggestions sit below the input:** when offering quick presets or suggestions (like Gmail's account creation suggestions), place compact pills (`text-label-small`) underneath the field with a label (*Sugestões:* / *Suggestions:*), leaving at least 8 px from the input border | preserves full-width input affordance and keeps shortcuts discoverable without crowding the row |
| **The compact scale is the default** (theme.scss BASE): 14 px text, 36 px buttons, 48 px fields, 40 px drawer links. Controls keep Material's 48 px touch target; don't lower `density` itself, which removes it | M3's touch target; the responsive e2e checks at least 40 px |
| **Filters are chips** (`mat-chip-listbox`), toggles are `mat-slide-toggle`, a choice among a few is a chip set or radio group, among many a `mat-select` | the component tells the user how it behaves |
| **Cards:** `mat-card appearance="outlined"` (the default), `raised` only over a busy surface, never `filled` (a gray block that reads as disabled). Actions go in `mat-card-actions`, a footer under a divider with the buttons at the end (the theme draws it) | one card look across the app; a filled card blends into the surface and its tone means nothing |
| **Expansion panels** are one outlined block (the theme draws it: no shadows, the open panel stays in line); for long optional detail, one subject a panel | panels that float apart on open look like separate cards |
| **Lists:** records the user opens are `ui-item-list` or `ui-data-table` (`mat-action-list` underneath); `mat-nav-list` is only navigation, inside a `<nav>` (the app shell has it; the lint checks it); dividers only between rows that would otherwise blur together | a nav list of records announces navigation that isn't there and marks rows as "current" |
| **Detail panels open in a `mat-sidenav`** (`position="end"`, `mode="over"`) or, on phones, a full-screen dialog | the side sheet keeps the list in context |
| **Dialogs come in three kinds, from the catalog:** `ui-confirm-dialog` (`ConfirmDialogs.ask`) to confirm a destructive action, `ui-form-dialog` for a short form, `ui-dialog` for anything else. All of them put the actions in a footer under a divider, at the end, like cards | one look and one behavior for every dialog: the footer reads as the place to decide, the form ones save, fail and guard unsaved changes the same way |
| **Destructive actions confirm in a dialog** (`ConfirmDialogs.ask`), never inline on the screen. Title is the question (*Discard this opportunity?*), the content says what happens, the actions are *Cancel* (text button) and a confirm button that repeats the verb and the object (*Discard opportunity*). The button that opens it ends in *…* | an inline confirm shifts the layout and is easy to click through; a dialog stops the user and names the consequence |
| **Feedback by where it happened:** the result of what the user just did is a snack bar (*Saved*, with *Undo*); something that happened away from the screen (an export finished, a sync failed) is a corner notification (`Notifications.show`); a state of the page is a `ui-notice` | one channel for everything makes every message look equally urgent |
| **Sign-in is a one-time code by default:** the email, then the code in `ui-otp-input` (screen pattern *Sign in*); a password only when the product asks for it | codes skip the forgotten-password flow and read as current |
| **Results of an action are a `MatSnackBar`** (with *Undo* when the action can be undone), not a banner on the page | transient feedback shouldn't move the layout |
| **Errors that block the screen** are a `ui-notice` with `tone="error"` and the retry action inside it | the error container is M3's role for this, built once |
| **A failed submit shows right above the actions** (a dialog's footer, a form's buttons), never at the top of the form; the values stay | the eye is on the button just pressed; an error at the top is off screen on a long form and reads as a page state |
| **Icons are Material Symbols** (outlined, self-hosted) through `<mat-icon>name</mat-icon>`; 24 px default, 20 px inside dense rows. The name must exist in the font (the lint checks it against `material-symbols`; the e2e checks catch an icon drawn as its name) | an unknown name shows the word *arrow_bak* on screen |
| **Light by default; dark through the `dark` class on `<html>`** (the previewer sets it); every token flips by itself | `color-scheme` drives the `light-dark()` pairs of every token |

## The review

Before showing a screen to the user (the `preview` stage), **look at screenshots of every scenario** at 390, 768 and
1280 (a mobile-only app: 360, 390, 430 and the locked column at 1280), light and dark (the responsive e2e saves them in `apps/e2e/test-results/screens/<entry>/`, or take them in a
browser you drive), the way the most exacting designer you know would: the one who screenshots the single wrong thing and sends
it back with "what is this?". If you can picture that screenshot (a badge off its avatar, text touching a card edge,
two icons of different weights, a gray hover on a blue button), that is the next fix.

1. Name which of the five failures it has, if any, and fix that first.
2. Then go through hierarchy, content, words, type, spacing, color, icons and density above, and fix what doesn't pass.
3. Say in one line what the focal element is. If you can't, the screen isn't done.

**Enforced by:** checklist in the `preview` stage (before the user sees the screen) and again at the close; axe in
the responsive e2e (on demand, before the close) catches contrast and missing labels; the lint keeps screens on the catalog (`no-raw-elements`,
`use-catalog`, `nav-list-in-nav`, `icon-aligns-with-text`, `no-suffix-button`, `known-icons`); `catalog.spec.ts`
keeps every catalog component documented, previewable and testable.
