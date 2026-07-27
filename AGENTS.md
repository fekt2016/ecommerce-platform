# OpenCode Engineering Rules

## 1. Inspect Before Editing

Before modifying the codebase:

1. Inspect the repository structure.
2. Read relevant `package.json` files.
3. Identify the frontend and backend.
4. Identify framework versions.
5. Inspect existing styling patterns.
6. Inspect existing API architecture.
7. Inspect database models.
8. Inspect environment configuration.
9. Identify reusable components.
10. Identify existing tests and scripts.

Do not assume the project is empty.

Do not immediately rewrite the project.

---

## 2. Follow the Project Specification

Read `PROJECT_SPEC.md` before implementing major features.

Treat it as the product and architecture source of truth.

If the existing codebase conflicts with the specification:

1. Identify the conflict.
2. Explain the impact.
3. Prefer the least disruptive solution.
4. Do not rewrite working systems unnecessarily.

---

## 3. Work in Small Phases

Do not attempt to build the entire application in one operation.

Work phase by phase.

After each major phase:

1. Verify the implementation.
2. Run relevant checks.
3. Fix errors.
4. Review the changed files.
5. Continue only when the current phase is stable.

---

## 4. Inspect Before Installing Dependencies

Before installing a package:

1. Check whether the dependency already exists.
2. Check whether the functionality already exists in the codebase.
3. Prefer existing dependencies when appropriate.
4. Avoid adding unnecessary packages.

Do not install packages simply because they are popular.

---

## 5. Protect Secrets

Never:

* Read or expose real secrets unnecessarily.
* Print secrets to the terminal.
* Commit `.env` files containing credentials.
* Hardcode Paystack secret keys.
* Hardcode MongoDB credentials.
* Hardcode Cloudinary secrets.
* Hardcode JWT secrets.

Use `.env.example` for documentation.

---

## 6. Do Not Overwrite Working Code

Before changing a file:

* Understand what it does.
* Check how it is used.
* Preserve existing functionality.
* Make the smallest reasonable change.

Do not rewrite entire files when a focused change is sufficient.

---

## 7. Avoid Duplicate Code

Before creating:

* A component
* A hook
* A utility
* A service
* A validator
* A database helper

Search the repository to determine whether an equivalent already exists.

Reuse existing abstractions where appropriate.

---

## 8. Frontend Rules



Use:

* Next.js App Router
* TypeScript
* styled-components
* Centralized theme tokens
* Reusable components
* TanStack Query for server state

Do not use Tailwind CSS.

Do not introduce multiple styling systems without a clear reason.

Keep server and client components correctly separated.

Use client components only when necessary.

Check for:

* Hydration errors
* Responsive layout issues
* Loading states
* Error states
* Empty states
* Accessibility issues

---

---

## 8.1 State Management

Use TanStack Query for server state, including:

* Products
* Orders
* Customers
* Delivery zones
* Store settings
* Cart data where the backend is the source of truth

Use local React state for local UI state, including:

* Modal visibility
* Form state
* Temporary UI selections
* Dropdown state
* Local interaction state

Do not introduce Zustand or another global state management library unless a specific client-only global state requirement cannot reasonably be handled with React state.

Avoid multiple sources of truth.

The backend remains the source of truth for:

* Products
* Prices
* Inventory
* Orders
* Payment status
* Delivery fees
* Permissions

## 9. Backend Rules

Keep responsibilities separated.

Prefer:

```text
Routes
  ↓
Controllers
  ↓
Services
  ↓
Models
```

Do not place all business logic inside route handlers.

Use centralized error handling.

Validate external input.

Do not trust frontend-calculated:

* Prices
* Totals
* Delivery fees
* Inventory
* Payment status

---

## 10. Payment Rules

Treat the backend as the payment source of truth.

Never trust a frontend payment-success callback alone.

For Paystack:

* Verify webhook signatures.
* Verify payment references.
* Verify amounts.
* Verify currency.
* Verify order state.
* Prevent duplicate processing.
* Make webhook processing idempotent.

Do not reduce inventory multiple times for the same successful payment.

---

## 11. Database Rules

Use Mongoose validation.

Add indexes where appropriate.

Use timestamps.

Avoid unnecessary database queries.

Use atomic operations where inventory consistency requires them.

Do not expose raw database errors directly to users.

---

## 12. Cloudinary Rules

Product images must be stored in Cloudinary.

MongoDB should store:

* Image URL
* Cloudinary public ID
* Alt text
* Sort order

When deleting or replacing images, consider whether the Cloudinary asset should also be deleted.

Do not store image binary data in MongoDB.

---

## 13. Testing and Verification

After making changes, run the most relevant checks available.

At minimum, where scripts exist:

```text
TypeScript check
Lint
Tests
Frontend build
Backend build
```

If a command fails:

1. Read the error.
2. Identify the root cause.
3. Fix the issue.
4. Run the command again.

Do not simply report errors that can reasonably be fixed.

---

## 14. Browser and UI Verification

After implementing significant frontend features:

Check the UI in a browser when browser tooling is available.

Inspect:

* Desktop layout
* Mobile layout
* Navigation
* Forms
* Product cards
* Checkout
* Admin pages
* Loading states
* Error states
* Empty states

Fix visual issues rather than assuming the UI works because the code compiles.

---

## 15. API Verification

After implementing or modifying an API:

Verify:

* Successful requests
* Invalid requests
* Unauthorized requests
* Forbidden requests
* Missing resources
* Validation errors

Check that responses follow the project's consistent response format.

---

## 16. Git Safety

Do not:

* Delete unrelated work.
* Reset the repository without explicit permission.
* Rewrite history.
* Force push.
* Remove user-created files without understanding their purpose.

Keep changes focused on the requested task.

---

## 17. Ask Questions Only When Necessary

Do not ask questions for information that can be discovered by inspecting the repository.

Ask a focused question only when:

* A decision cannot be inferred.
* Multiple approaches have materially different consequences.
* Continuing could cause data loss.
* A required credential or external configuration is missing.

---

## 18. Completion Report

After completing a task, report:

### Changes Made

What was implemented.

### Files Created

List new files.

### Files Modified

List modified files.

### Commands Run

List relevant verification commands.

### Verification Results

State what passed and what failed.

### Remaining Issues

Mention unresolved issues honestly.

### Next Step

Recommend the next logical development step.

Keep the report concise and factual.

---

## 19. Default Development Behaviour

Prefer:

* Simple solutions
* Maintainable architecture
* Small focused changes
* Reusable components
* Strong validation
* Clear naming
* Type safety
* Explicit error handling
* Secure defaults

Avoid:

* Premature abstraction
* Unnecessary dependencies
* Over-engineering
* Duplicate systems
* Hardcoded vendor logic
* Hardcoded payment logic
* Unnecessary rewrites

The goal is to build a reliable reusable e-commerce product that can be deployed separately for different vendors.
