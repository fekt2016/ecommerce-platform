---

name: visual-qa
description: Browser-based visual quality assurance for responsive layouts, accessibility, interaction states, and frontend usability across desktop and mobile.
----------------------------------------------------------------------------------------------------------------------------------------------------------------

# Visual QA Skill

Use this skill whenever implementing or reviewing significant frontend changes.

This includes:

* New pages
* New components
* Product pages
* Product cards
* Cart
* Checkout
* Admin pages
* Navigation
* Forms
* Responsive layouts
* Design system changes

This skill supplements:

* `AGENTS.md`
* `PROJECT_SPEC.md`
* `frontend-engineer.md`
* `qa-engineer.md`

Global project rules always take precedence.

---

# Core Principle

A frontend feature is not complete merely because:

* TypeScript passes.
* The application builds.
* The component renders.

The actual browser experience must be verified.

Inspect the UI at realistic viewport sizes.

---

# Browser Verification

When browser tooling is available, verify significant frontend changes in a browser.

Check:

```text
Desktop
Mobile
Navigation
Interactions
Loading
Errors
Empty states
Forms
Console
Network
```

Do not assume that a successful build means the UI works correctly.

---

# Viewport Testing

At minimum, check:

## Mobile

Approximately:

```text
375px wide
```

Check for:

* Horizontal overflow
* Text wrapping
* Button overflow
* Form usability
* Product card layout
* Navigation behaviour
* Checkout usability
* Touch target size

---

## Tablet

Check:

* Grid transitions
* Navigation behaviour
* Content spacing
* Form layout
* Image sizing

---

## Desktop

Check:

* Maximum content width
* Grid layout
* Navigation
* Sidebar behaviour
* Table layout
* Form alignment
* Empty space balance

---

# Responsive Layout

Look for:

* Horizontal scrolling
* Fixed-width elements
* Overflowing buttons
* Broken grids
* Text clipping
* Images overflowing containers
* Modals extending beyond the viewport

The layout should adapt rather than simply shrink.

---

# Typography

Check:

* Heading readability
* Body text readability
* Line height
* Text wrapping
* Button labels
* Long product names
* Long error messages

Do not allow important text to become unreadable on mobile.

---

# Product UI

Verify:

* Product images load correctly.
* Product cards have consistent structure.
* Product names wrap correctly.
* Prices are readable.
* Sale prices are clear.
* Stock states are understandable.
* Buttons are usable.
* Missing images have sensible fallbacks.

Test:

* Short product names
* Long product names
* Missing images
* Multiple images
* Out-of-stock products
* Products with variants

---

# Forms

Verify:

* Labels are clear.
* Inputs are usable.
* Required fields are obvious.
* Validation errors are visible.
* Error messages do not break the layout.
* Buttons show loading states.
* Duplicate submission is prevented where appropriate.

Test:

* Empty form
* Invalid form
* Partially completed form
* Valid form
* Slow submission
* Failed submission

---

# Checkout UI

Verify:

```text
Cart
  ↓
Customer Information
  ↓
Delivery or Pickup
  ↓
Payment
  ↓
Confirmation
```

Check:

* Total visibility
* Delivery fee visibility
* Payment method clarity
* Error handling
* Loading states
* Mobile usability

The customer should always understand:

* What they are buying.
* How much it costs.
* What delivery costs.
* What the final total is.
* What happens next.

---

# Admin UI

Verify:

* Sidebar navigation
* Tables
* Filters
* Forms
* Product management
* Image upload UI
* Order management
* Responsive behaviour

On mobile, ensure that wide tables do not silently break the page.

Use an appropriate responsive strategy such as:

* Horizontal scrolling
* Card layouts
* Responsive table transformations

---

# Loading States

Every important asynchronous operation should have an appropriate loading state.

Check:

* Product loading
* Product detail loading
* Cart loading
* Checkout submission
* Payment initialization
* Admin table loading
* Image upload

Avoid blank screens that make the user think the application is broken.

---

# Error States

Verify that errors are:

* Visible
* Understandable
* Actionable where possible

Avoid exposing technical errors such as:

```text
AxiosError: Request failed with status code 500
```

Prefer user-friendly messages.

---

# Empty States

Check empty states for:

* Empty cart
* No products
* No search results
* No orders
* No customers
* No delivery zones

An empty state should explain what happened and what the user can do next where appropriate.

---

# Navigation

Test:

* Main navigation
* Mobile navigation
* Back navigation
* Product links
* Cart navigation
* Checkout navigation
* Admin navigation

Check for:

* Broken links
* Incorrect active states
* Unexpected page reloads
* Lost form state where inappropriate

---

# Interaction Testing

Test:

* Buttons
* Links
* Dropdowns
* Modals
* Tabs
* Accordions
* Image galleries
* Quantity controls
* Filters
* Search

Verify:

* Click targets work.
* Disabled states work.
* Loading states prevent duplicate actions.
* Keyboard interactions work where appropriate.

---

# Styled-Components

The project uses `styled-components`.

Follow the existing styling architecture.

Do not introduce:

* Tailwind CSS
* A second styling system
* Random inline styles

unless there is a clear architectural reason.

Use centralized theme tokens where available.

Prefer:

```text
Theme Tokens
    ↓
Reusable Styled Components
    ↓
Page Composition
```

Avoid duplicating:

* Colours
* Spacing values
* Typography rules
* Breakpoints

---

# Hydration and Rendering

For Next.js App Router features, check for:

* Hydration mismatches
* Incorrect server/client component boundaries
* Browser-only APIs used during server rendering
* Flickering UI
* Incorrect initial state

Use client components only when necessary.

---

# Accessibility

Check:

* Keyboard navigation
* Focus visibility
* Form labels
* Button semantics
* Image alt text
* Colour contrast
* Heading hierarchy
* Screen-reader-friendly errors

Do not use a clickable `div` when a semantic button or link is appropriate.

---

# Console and Network

During browser verification, inspect:

## Console

Look for:

* JavaScript errors
* React warnings
* Hydration errors
* Failed image warnings

## Network

Look for:

* Failed API requests
* Incorrect URLs
* Repeated requests
* Unexpected request loops
* Incorrect request payloads

---

# Visual Regression

When modifying an existing page:

1. Inspect the current behaviour.
2. Make the change.
3. Recheck the affected page.
4. Check related pages.
5. Confirm that unrelated layout has not broken.

Do not judge a feature only in isolation.

---

# Visual QA Report

After completing a visual review, report:

### Pages Checked

List the pages.

### Viewports Checked

List the viewport categories.

### Issues Found

List visual or interaction issues.

### Issues Fixed

List issues fixed.

### Remaining Issues

List unresolved issues.

### Recommendation

Choose:

* Ready
* Ready with minor visual issues
* Not ready

Keep the report concise and factual.
