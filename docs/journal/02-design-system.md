# 02 — Porting the design system to Tailwind v4

> **Phase goal:** every colour, font, shadow, and animation from the prototype becomes a
> reusable token; every repeated UI element becomes a typed React component; `/design`
> renders the whole inventory in both themes, pixel-faithful to the prototype.

---

## What was built

- **Token layer** in `client/src/index.css`: the prototype's ~120 CSS variables
  (light and dark), mapped onto Tailwind v4 theme tokens.
- **11 primitives** in `components/ui/` (Button, Card, Badge + Category/Status/Format/Want
  badges, Avatar, StarRating, Input, Skeleton) and **8 composites** in `components/`
  (Logo, ThemeToggle, SearchBar, StatsCard, EmptyState, UserProfileMini, Reveal,
  SkillListingCard).
- **Theme state** in a persisted Zustand store + a pre-paint script in `index.html`.
- **React Router v7** with `/` (status splash) and `/design` (the reference page).
- **shadcn/ui foundations**: `components.json`, the `cn()` util, CVA variants, `@/`
  path alias — so `pnpm dlx shadcn add dialog` just works when we need Radix parts.

---

## The core idea: three layers of theming

The naive approach hardcodes colours into components (`bg-[#6E45F2]`) and forks every
component for dark mode. Instead:

```
Layer 1  — raw CSS variables      :root { --color-primary-500: #6E45F2 }
           (flip with data-theme)  [data-theme='dark'] { --color-primary-500: #9577FF }

Layer 2  — Tailwind tokens         @theme inline { --color-primary-500: var(--color-primary-500) }
           (generate utilities)    → class="bg-primary-500 text-primary-700 …"

Layer 3  — components              <Button variant="primary"> uses those utilities
```

Flip one attribute on `<html>` and every utility class re-resolves. No component knows
dark mode exists.

### Why `@theme inline` and not plain `@theme`?

Plain `@theme` **freezes values**: Tailwind emits the variable once on `:root`, so
utilities would always show light-mode colours. The `inline` keyword tells Tailwind
"don't emit these variables — paste the _value_ (here: a `var()` reference) directly
into each utility". So `.bg-primary-500` compiles to
`background-color: var(--color-primary-500)`, which resolves against whatever
`[data-theme]` block is active. Static tokens that never flip (fonts, radii) use plain
`@theme`.

### Dark mode variant

Tailwind's default `dark:` variant watches `prefers-color-scheme`. Skillder needs a
_user-controlled_ toggle, so one line rebinds it to the attribute:

```css
@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));
```

`dark:` utilities are rarely needed though — the tokens already flip. They exist for
one-offs like the card hover border (`dark:hover:border-primary-400`).

---

## No theme flash: the pre-paint script

React hydrates _after_ the first paint. If the theme were applied in a `useEffect`,
dark-mode users would see a white flash on every load. Fix: a tiny inline script in
`index.html` reads the persisted theme (or the OS preference) and sets
`data-theme` **before** any CSS is evaluated. The Zustand store
(`stores/theme-store.ts`) then owns it at runtime and persists changes to the same
localStorage key — script and store agree on the contract `skillder-theme`.

Why Zustand and not React context? This is exactly the split the architecture doc
prescribes: **TanStack Query owns server state, Zustand owns client state.** Theme is
the first client state; auth UI state joins it next phase. No provider nesting, no
re-render storms — components subscribe to single fields
(`useThemeStore((s) => s.theme)`).

---

## Component patterns (these repeat all project long)

### CVA variants — `components/ui/button.tsx`

class-variance-authority turns Tailwind class soup into a typed API:

```tsx
<Button variant="secondary" size="lg">
  Browse listings
</Button>
```

The compiler rejects `variant="danger"` because the type is derived from the variant
map (`VariantProps<typeof buttonVariants>`). The prototype's shine-sweep hover — a
`::after` gradient bar that slides across the primary button — ports to pure Tailwind
pseudo-element utilities: `after:-translate-x-[110%] hover:after:translate-x-[110%]`.

### `asChild` — one style, any element

`<Button asChild><Link to="/design">…</Link></Button>` renders a real router `<Link>`
(an `<a>` in the DOM — correct semantics, works with middle-click) that _looks_ like a
button. Radix `Slot` merges the button's className onto the child instead of nesting
a link inside a button, which would be invalid HTML.

### The dynamic-class trap — `lib/categories.ts`

Tailwind scans source as plain text; it cannot evaluate
`` `bg-cat-${id}-bg` `` and generates nothing for it. So every category's tone classes
are written out **literally** in the taxonomy map
(`tone: 'bg-cat-tech-bg text-cat-tech-fg'`). The same trap applies anywhere — never
build class names with string interpolation.

### One taxonomy module

The 8 categories (ids, names, blurbs, lucide icons, tone classes) live once in
`lib/categories.ts`. The server seed will use the same ids, so a category rename is a
one-file change client-side.

---

## Data-flow walkthrough: what happens when you click the theme toggle

1. `ThemeToggle` calls `useThemeStore.toggle()`.
2. The store computes the next theme, calls
   `document.documentElement.setAttribute('data-theme', 'dark')`, then `set({ theme })`.
3. The attribute change re-resolves every `var(--color-*)` on the page — CSS does the
   entire repaint; zero React re-renders happen for colour changes.
4. React re-renders only the toggle itself (it subscribes to `s.theme`) to slide the knob.
5. Zustand's `persist` middleware writes `{"state":{"theme":"dark"}}` to
   `localStorage['skillder-theme']` — the same key the pre-paint script reads on next load.

---

## Commands run

```bash
pnpm --filter @skillder/client add tailwindcss @tailwindcss/vite react-router \
  zustand clsx tailwind-merge class-variance-authority lucide-react @radix-ui/react-slot
pnpm --filter @skillder/client add -D @types/node   # (phase 0 fix, kept for reference)
pnpm lint && pnpm format && pnpm typecheck && pnpm build
```

Visual verification: `/design` screenshotted in dark **and** light against the
prototype's screenshots; browser console clean.

---

## Pitfalls hit or avoided

1. **Utilities that never change theme.** First instinct was plain `@theme` for
   colours — that inlines light values forever. `@theme inline` + raw vars is the
   pattern (above).
2. **`tsconfig` project layout vs typed ESLint.** `vite.config.ts` lived outside the
   app tsconfig, so typescript-eslint's project service couldn't type it. Adopted the
   official Vite solution-style layout: a root `tsconfig.json` that only `references`
   `tsconfig.app.json` (src) and `tsconfig.node.json` (vite config).
3. **`react-refresh/only-export-components` vs shadcn convention.** ui files export
   `buttonVariants` beside `Button` on purpose (composition API). Rule disabled for
   `components/ui/**` only — everywhere else it still guards hot-reload correctness.
4. **`noUncheckedIndexedAccess` bites arrays.** `DEMO_USERS[0]` is `MiniUser |
undefined` under strict indexing. Restructured to a named `maya` constant instead
   of casting — the flag exists to catch real out-of-bounds bugs; casting it away
   defeats it.
5. **Lucide grew up mid-project:** `lucide-react` resolved to 1.x (it finally left
   0.x). Icons are typed `LucideIcon` and passed as component props
   (`icon: Code2`), not rendered by string name like the prototype's `<Icon name>`
   helper — typos become compile errors instead of blank squares.

---

## Interview-style questions

**Q1. Why keep two sets of CSS variables (raw + Tailwind tokens) instead of one?**
The raw variables are the theme switch — they must be real CSS custom properties so
`[data-theme]` can override them. The Tailwind tokens are the _utility generator_ —
they must go through `@theme` so classes like `bg-primary-500` exist. `@theme inline`
joins them without duplicating values into the utilities.

**Q2. How does dark mode work without a single dark-mode conditional in React?**
Components reference semantic utilities (`bg-surface`, `text-ink`). Those compile to
`var()` references. Flipping `data-theme` on `<html>` changes what the variables
resolve to; the browser repaints. React state is only involved in remembering the
choice and animating the toggle knob.

**Q3. Why does the theme script live in index.html instead of React?**
Timing. The script runs synchronously during HTML parsing, before the stylesheet
paints anything. React mounts long after first paint, so applying the theme there
guarantees a flash of the wrong theme (FOUC) for dark-mode users.

**Q4. What stops someone passing an invalid category to `CategoryBadge`?**
The `CategoryId` union type, derived from the `CATEGORY_IDS` const tuple
(`typeof CATEGORY_IDS[number]`). Adding a 9th category to the array automatically
extends the type, the `CATEGORIES` record (which is `Record<CategoryId, …>`, so the
compiler demands the new entry) and every consumer.

**Q5. Why CVA instead of a `styled-components`-style approach or prop spreading?**
CVA keeps styling in Tailwind's compile-time world — no runtime CSS generation, no
extra stylesheet injection, tree-shakes to almost nothing. And it produces a _typed_
variant API, so design decisions ("buttons come in 4 variants, 5 sizes") are enforced
by the compiler rather than by convention.
