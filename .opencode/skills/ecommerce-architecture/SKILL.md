---

name: ecommerce-architecture
description: Architecture guidance for building and extending the reusable single-vendor e-commerce platform without unnecessary rewrites or vendor-specific coupling.
----------------------------------------------------------------------------------------------------------------------------------------------------------------------

# E-Commerce Architecture Skill

Use this skill when planning or implementing features that affect multiple parts of the e-commerce platform.

This skill supplements `AGENTS.md`, `PROJECT_SPEC.md`, and the relevant agent instructions.

Global project rules always take precedence.

---

## Product Architecture

The platform is designed as a reusable single-vendor e-commerce product.

The platform should be deployable separately for different vendors.

Avoid hardcoding the application around a specific:

* Vendor
* Product category
* Brand
* Industry
* Payment provider
* Delivery provider

Vendor-specific behaviour should be configurable where practical.

---

## Repository Architecture

The expected repository structure is:

```text
/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── providers/
│   ├── services/
│   ├── styles/
│   └── types/
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── types/
│       ├── utils/
│       └── validators/
│
├── AGENTS.md
├── PROJECT_SPEC.md
└── README.md
```

Do not force this structure if the existing codebase uses a different but coherent structure.

Inspect before changing.

---

## Architectural Layers

The preferred request flow is:

```text
Frontend
    ↓
TanStack Query
    ↓
API Client
    ↓
REST API
    ↓
Route
    ↓
Middleware
    ↓
Validation
    ↓
Controller
    ↓
Service
    ↓
Model
    ↓
Database
```

Each layer should have a clear responsibility.

---

## Frontend Responsibilities

The frontend is responsible for:

* Rendering the user interface
* Collecting user input
* Displaying server data
* Managing temporary UI state
* Calling backend APIs
* Showing loading states
* Showing error states
* Showing empty states
* Providing client-side validation for user experience

The frontend is not the source of truth for:

* Prices
* Inventory
* Delivery fees
* Payment status
* Order totals
* Permissions

---

## Backend Responsibilities

The backend is responsible for:

* Authentication
* Authorization
* Input validation
* Business rules
* Price calculation
* Inventory validation
* Delivery fee calculation
* Order creation
* Payment verification
* Webhook processing
* Database operations
* Cloudinary integration

Business logic that affects correctness or security belongs on the backend.

---

## State Management

Use:

```text
TanStack Query
    ↓
Server state
```

Use TanStack Query for:

* Products
* Categories
* Orders
* Customers
* Delivery zones
* Store settings
* Cart API data
* Authentication requests
* Mutations

Use:

```text
React useState
    ↓
Local UI state
```

Use `useState` for:

* Form fields
* Modal visibility
* Tabs
* Temporary selections
* Local interaction state

Use React Context only when genuinely shared client state is required.

Do not use Zustand.

Do not introduce another global state library without an explicit architectural reason.

---

## Server State Rules

The backend remains the source of truth.

When server data changes:

1. Perform the mutation through the API.
2. Invalidate or update the relevant TanStack Query cache.
3. Refetch or update the UI as appropriate.

Do not create multiple competing sources of truth.

Avoid storing the same server data unnecessarily in:

* React Context
* Local component state
* Separate global stores

---

## API Design

Use versioned APIs:

```text
/api/v1
```

Prefer resource-oriented endpoints.

Example:

```text
GET    /api/v1/products
GET    /api/v1/products/:id
POST   /api/v1/products
PATCH  /api/v1/products/:id
DELETE /api/v1/products/:id
```

Follow the existing API conventions before creating new patterns.

Do not introduce a second response format unnecessarily.

---

## Business Logic

Prefer:

```text
Route
  ↓
Controller
  ↓
Service
  ↓
Model
```

Use services for:

* Order calculation
* Payment processing
* Inventory operations
* Delivery fee calculation
* Complex product operations
* Cloudinary workflows

Controllers should coordinate requests and responses.

Routes should remain thin.

Models should not become a dumping ground for all business logic.

---

## Product Architecture

Products must remain category-agnostic.

A product may contain:

* Name
* Slug
* Description
* Brand
* Category
* SKU
* Price
* Sale price
* Stock
* Low-stock threshold
* Condition
* Images
* Variants
* Specifications
* Published state

Do not create a separate architecture for every product category unless the business requirement genuinely requires it.

---

## Product Images

Product media should follow:

```text
Upload
  ↓
Cloudinary
  ↓
URL + Public ID
  ↓
MongoDB
```

MongoDB should store metadata such as:

* Image URL
* Cloudinary public ID
* Alt text
* Sort order

Do not store image binary data in MongoDB.

---

## Order Architecture

The order lifecycle should be explicit.

A typical flow:

```text
Cart
  ↓
Validate products
  ↓
Fetch current prices
  ↓
Validate variants
  ↓
Validate stock
  ↓
Calculate subtotal
  ↓
Calculate delivery fee
  ↓
Calculate final total
  ↓
Create order
  ↓
Process payment
  ↓
Verify payment
  ↓
Update order
  ↓
Update inventory
```

The exact order of operations must account for payment and inventory consistency.

Do not trust frontend totals.

---

## Order Snapshots

Orders must preserve historical information.

Order items should store snapshots of relevant product information at the time of purchase.

Future changes to a product must not rewrite historical order information.

For example:

```text
Product name at purchase
Price at purchase
Variant at purchase
SKU at purchase
```

must remain available even if the product later changes.

---

## Payment Architecture

Payment state must be controlled by the backend.

The frontend may initiate payment, but payment success must be independently verified.

For Paystack:

```text
Create order
    ↓
Initialize payment
    ↓
Customer completes payment
    ↓
Paystack event/callback
    ↓
Backend verifies payment
    ↓
Backend confirms amount
    ↓
Backend confirms currency
    ↓
Backend checks order state
    ↓
Idempotent order update
    ↓
Safe inventory update
```

Never trust frontend payment success alone.

---

## Inventory Architecture

Inventory operations must prevent:

* Negative stock
* Overselling
* Duplicate deductions

Where appropriate, use:

* Atomic updates
* Transactions
* Conditional updates

Inventory changes must be safe if requests are duplicated.

---

## Delivery Architecture

Delivery should be configurable.

The backend should determine:

```text
Customer location
    ↓
Matching delivery zone
    ↓
Configured delivery fee
```

The frontend may display a delivery fee, but the backend must recalculate and verify it.

Pickup should be handled as a separate fulfilment method.

---

## Authentication Architecture

Authentication and authorization are separate concerns.

```text
Authentication
    ↓
Who is the user?

Authorization
    ↓
What may the user do?
```

The backend must enforce both.

The frontend should not be treated as a security boundary.

---

## Configuration

Use environment variables for secrets and deployment-specific configuration.

Examples include:

* Database connection
* JWT secrets
* Paystack keys
* Cloudinary credentials
* API URLs

Use `.env.example` to document required configuration.

Never commit real secrets.

---

## Dependency Rules

Before installing a package:

1. Search the repository.
2. Check existing dependencies.
3. Check whether the functionality already exists.
4. Prefer the existing project approach where appropriate.

Avoid adding packages merely because they are popular.

---

## Reuse Before Creation

Before creating a new:

* Component
* Hook
* Utility
* Service
* Validator
* Database helper

Search for an existing equivalent.

Extend or reuse existing abstractions when appropriate.

---

## Change Strategy

Prefer the smallest safe change.

Before changing a file:

1. Read it.
2. Search for usages.
3. Understand its dependencies.
4. Identify affected flows.
5. Make the focused change.
6. Run relevant checks.

Do not rewrite entire systems unnecessarily.

---

## Feature Planning

For cross-layer features, plan:

```text
1. Requirements
2. Existing architecture
3. Database changes
4. Backend changes
5. API changes
6. Frontend changes
7. State-management changes
8. Validation
9. Testing
10. Browser verification
```

Implement in small phases.

Verify each phase before continuing.

---

## Architectural Review Questions

Before approving a change, ask:

1. Does this duplicate existing functionality?
2. Does this create a second source of truth?
3. Is business logic in the correct layer?
4. Is the backend validating the important values?
5. Does this create unnecessary coupling?
6. Does this make the reusable platform vendor-specific?
7. Does this introduce an unnecessary dependency?
8. Does this preserve existing functionality?
9. Is the security model still correct?
10. Can the change be implemented more simply?

---

## Definition of Done

A feature is not complete merely because the code compiles.

Where relevant, completion requires:

* Implementation
* TypeScript checks
* Linting
* Tests
* API verification
* Browser verification
* Responsive verification
* Error-state verification
* Security review for sensitive features

Report unresolved issues honestly.
