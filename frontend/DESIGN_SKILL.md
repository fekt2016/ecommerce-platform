# Frontend Design Skill

Maintain the color theme, typography, and component system across the frontend. This file is the source of truth for visual consistency.

> **UI/UX Pro Max companion** — Use `.opencode/skills/ui-ux-pro-max/SKILL.md` as a design research tool for inspiration (colors, UX patterns, layouts). Always translate its output into styled-components with theme tokens defined here. Never apply Tailwind CSS or generic palettes directly.

---

## 1. Color Theme

All colors live in `styles/theme.ts`. Never hardcode hex values in components. Always reference theme tokens via `${({ theme }) => theme.colors.xxx}`.

### Token Reference

| Token | Hex | Usage |
|---|---|---|
| `colors.primary` | `#1a1a2e` | Buttons, header background, hero gradient, headings, active states |
| `colors.primaryLight` | `#16213e` | Primary hover state |
| `colors.secondary` | `#e94560` | Sale prices, accent CTAs, badges, promo highlights |
| `colors.secondaryLight` | `#ff6b81` | Secondary hover state |
| `colors.accent` | `#0f3460` | Hero gradient partner, secondary backgrounds |
| `colors.background` | `#ffffff` | Page background |
| `colors.backgroundAlt` | `#f8f9fa` | Card placeholders, image wrappers, section alternates |
| `colors.text` | `#1a1a2e` | Body text, headings |
| `colors.textSecondary` | `#6b7280` | Secondary copy, descriptions, metadata |
| `colors.textLight` | `#9ca3af` | Placeholder text, disabled states, original prices |
| `colors.border` | `#e5e7eb` | Card borders, dividers, input borders |
| `colors.borderLight` | `#f3f4f6` | Subtle dividers, spec rows |
| `colors.success` | `#10b981` | In stock, payment success, confirmed status |
| `colors.warning` | `#f59e0b` | Low stock, pending status |
| `colors.error` | `#ef4444` | Out of stock, errors, failed status |
| `colors.white` | `#ffffff` | Text on dark backgrounds |
| `colors.overlay` | `rgba(0,0,0,0.5)` | Modal backdrops |

### Rules

- Never use raw hex values in styled-components. Use theme tokens only.
- If a new color is needed, add a token to `theme.ts` first.
- The `StoreSettings` model stores `primaryColor` and `secondaryColor` overrides per deployment. The frontend theme can consume these from an API call if dynamic theming is needed.
- Keep the palette lean — do not add colors without a clear semantic role.

---

## 2. Typography

### Font Families

| Role | Face | Token |
|---|---|---|
| Display (headings) | `Helvetica Neue`, `Segoe UI`, system sans-serif | `typography.fontFamily.display` |
| Body | `Inter`, `Segoe UI`, system sans-serif | `typography.fontFamily.body` |
| Mono (data, SKU) | `JetBrains Mono`, `Fira Code`, monospace | `typography.fontFamily.mono` |

### Type Scale

| Token | Size | Weight | Line Height | Usage |
|---|---|---|---|---|
| `fontSize.xs` | 0.75rem | — | — | Captions, labels |
| `fontSize.sm` | 0.875rem | — | — | Metadata, nav links |
| `fontSize.base` | 1rem | — | 1.5 | Body text |
| `fontSize.lg` | 1.125rem | — | — | Large body, specs |
| `fontSize.xl` | 1.25rem | — | — | Section headers |
| `fontSize['2xl']` | 1.5rem | — | — | Product name on detail |
| `fontSize['3xl']` | 1.875rem | — | 1.1 | Page titles |
| `fontSize['4xl']` | 2.25rem | — | 1.1 | Section hero titles |
| `fontSize['5xl']` | 3rem | — | 1.1 | Homepage hero |

### Font Weights

| Token | Value | Usage |
|---|---|---|
| `fontWeight.normal` | 400 | Body |
| `fontWeight.medium` | 500 | Nav, labels |
| `fontWeight.semibold` | 600 | Buttons, product names |
| `fontWeight.bold` | 700 | Headings, prices |
| `fontWeight.extrabold` | 800 | Logo |

### Rules

- Headings always use `fontFamily.display` with `fontWeight.bold`.
- Body text always uses `fontFamily.body` with `fontWeight.normal`.
- Never set font-family, font-size, or font-weight directly in a component — use theme tokens.
- Avoid external font imports unless explicitly needed — system fonts guarantee fast load and consistent rendering.

---

## 3. Spacing

### Token Map

| Token | Value |
|---|---|
| `spacing[1]` | 0.25rem |
| `spacing[2]` | 0.5rem |
| `spacing[3]` | 0.75rem |
| `spacing[4]` | 1rem |
| `spacing[5]` | 1.25rem |
| `spacing[6]` | 1.5rem |
| `spacing[8]` | 2rem |
| `spacing[10]` | 2.5rem |
| `spacing[12]` | 3rem |
| `spacing[16]` | 4rem |
| `spacing[20]` | 5rem |
| `spacing[24]` | 6rem |

### Rules

- Use only these values for margin, padding, and gap. No arbitrary pixel values.
- Section padding: `spacing[16]` vertical (`8` on mobile).
- Card padding: `spacing[4]`.
- Grid gaps: `spacing[6]`.

---

## 4. Border Radii

| Token | Value | Usage |
|---|---|---|
| `radii.sm` | 0.25rem | Small badges |
| `radii.md` | 0.5rem | Buttons, inputs, cards |
| `radii.lg` | 0.75rem | Cards (outer), modals |
| `radii.xl` | 1rem | Hero sections |
| `radii.full` | 9999px | Pills, avatars |

---

## 5. Shadows

| Token | Value | Usage |
|---|---|---|
| `shadows.sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle elevation |
| `shadows.md` | `0 4px 6px -1px rgba(0,0,0,0.1)` | Cards |
| `shadows.lg` | `0 10px 15px -3px rgba(0,0,0,0.1)` | Dropdowns, hover state |
| `shadows.xl` | `0 20px 25px -5px rgba(0,0,0,0.1)` | Modals |

---

## 6. Breakpoints

| Token | Value | Target |
|---|---|---|
| `breakpoints.xs` | 480px | Small phones |
| `breakpoints.sm` | 640px | Large phones |
| `breakpoints.md` | 768px | Tablets |
| `breakpoints.lg` | 1024px | Desktop |
| `breakpoints.xl` | 1280px | Wide desktop |

### Media Query Pattern

Always use `min-width` and mobile-first:

```ts
@media (min-width: ${({ theme }) => theme.breakpoints.md}) {
  // tablet+ styles
}
```

For exceptions use `max-width`:

```ts
@media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
  // mobile-only overrides
}
```

---

## 7. Transition & Animation

### Timing Tokens

| Token | Value | Easing | Usage |
|---|---|---|---|
| `transitions.fast` | 150ms | ease-out | Button press, hover, color changes |
| `transitions.normal` | 250ms | ease-out | Card hover lift, image zoom |
| `transitions.slow` | 350ms | ease-in-out | Modal enter, drawer slide |

### Animation Rules (from emil-design-eng skill)

- **Only animate `transform` and `opacity`** — these run on the GPU. Never animate `width`, `height`, `margin`, `padding`.
- **Buttons must scale on press**: `transform: scale(0.97)` via `:active` with `transitions.fast`.
- **Never animate from `scale(0)`** — start from `scale(0.95)` combined with `opacity: 0`.
- **Never use `ease-in`** for UI animations — always `ease-out` (entering) or `ease-in-out` (moving on screen).
- **UI animations must stay under 300ms** — 150–250ms is the sweet spot.
- **Keyboard-initiated actions must not animate** — instant response only.
- **Respect `prefers-reduced-motion`** (already handled in GlobalStyles).
- **Hover effects must gate behind** `@media (hover: hover) and (pointer: fine)` to avoid sticky hover on touch.

### Custom Easing Curves

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* fast, responsive */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);   /* smooth, deliberate */
```

These are baked into `theme.transitions`. Do not use CSS default `ease`, `ease-in`, or `ease-out` keywords.

---

## 8. Component Patterns

### All Components

- Files go in `components/{category}/ComponentName.tsx`
- Must be `'use client'` if they use styled-components, hooks, or interactivity
- Import theme via `${({ theme }) => ...}` in styled-component template literals
- Every component must handle: **loading**, **empty**, **error**, and **success** states

### Button

```tsx
// Usage
<Button $variant="primary" $size="md" $fullWidth>Label</Button>

// $variant: 'primary' | 'secondary' | 'outline' | 'ghost'
// $size: 'sm' | 'md' | 'lg'
```

- Inherits `:active { transform: scale(0.97) }` from base styled-component
- Disabled state: `opacity: 0.5`, cursor `not-allowed`

### Card

```tsx
<Card $hover>
```

- `$hover` adds lift-on-hover with shadow transition

### Input

```tsx
<Input $hasError={!!error} placeholder="..." />
```

- Focus state: primary color border + subtle box-shadow
- Error state: red border via `$hasError`

### Container

```tsx
<Container>
```

- Max-width 1200px, centered, responsive horizontal padding

---

## 9. Page Structure

- Each page directory under `app/` follows Next.js App Router conventions
- Pages that use styled-components or hooks must be `'use client'`
- Data fetching uses `fetch` with `apiUrl()` from `lib/api.ts`
- State: TanStack Query for server state, React `useState` for local UI state
- API calls go through `lib/api.ts` which handles credentials and JSON parsing

---

## 10. Admin Convention (when building admin pages)

- Admin layout: sidebar + main content area
- Sidebar links: Dashboard, Products, Orders, Customers, Delivery Zones, Settings
- Admin pages at `app/admin/*`
- Admin API routes are prefixed `/api/v1/admin/*` and require admin JWT
- Always show loading state → empty state → error state → data

---

## 11. Design Principles (from frontend-design skill)

- **The hero is a thesis.** The homepage hero makes the first impression — bold gradient, clear CTA, minimal text.
- **Typography carries personality.** Display faces for impact, body for readability. No generic stacking.
- **Structure is information.** Spacing and layout encode hierarchy. Never add decorative flourishes that don't serve the content.
- **Boldness in one place.** Let the signature element (hero, product imagery) be memorable; keep everything else quiet and disciplined.
- **Mobile-first.** Every layout starts at the smallest screen and scales up.

---

## 12. Quality Checklist

Before merging any frontend change, verify:

- [ ] No hardcoded hex colors — all via theme tokens
- [ ] No hardcoded font sizes — all via theme tokens
- [ ] No hardcoded spacing — all via theme tokens
- [ ] `@media (hover: hover)` gate on hover effects
- [ ] `prefers-reduced-motion` respected
- [ ] Button has `:active` scale feedback
- [ ] Loading, empty, and error states present
- [ ] Responsive at mobile, tablet, desktop
- [ ] styled-components `'use client'` directive present
- [ ] No `transition: all` — individual properties only
- [ ] No `scale(0)` entrance animations
