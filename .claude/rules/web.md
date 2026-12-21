---
paths:
  - "apps/web/**"
---

# Web implementation rules

## Design
- The design lives in `docs/design/`. Find a component by `data-component="<Name>"` (also `data-variant`, `data-part`, `data-base`, `data-screen`) and use the same name in code.
- Values there are CSS variables (`var(--gain)`); use the Tailwind utility with the same name (`text-gain`, `p-3` for `--space-3`), defined in `globals.css` `@theme`. Never copy the design's HTML or inline styles.
- `preview-*` variables are canvas backdrops; don't build them.
- Name differences: design `--text-primary` … `--text-inverse` → `fg-primary` … `fg-inverse` (`text-fg-primary`); `--highlight` / `--ring-subtle` → `shadow-highlight` / `shadow-ring-subtle`; `--duration-*` → `duration-*` utilities.

## Components
- Props are typed view models; no `contracts` types or raw numbers in component props.
- Merge classes with `cn()`; variants with `cva`.
- Numbers use `tabular-nums`.
- Glass blur only on fixed chrome (tab bar, top bar, sheets, toasts).

## Motion
- Use `ease-standard` / `ease-spring` and the `duration-*` tokens only.
- Every animation stops with `prefers-reduced-motion`.

## Accessibility
- Use `<button>` for actions and `<a>` / `<Link>` for navigation; never a clickable `div`.
- Give icon-only buttons an `aria-label`; mark decorative icons `aria-hidden`.
- Make every tap target at least 44×44 px.
