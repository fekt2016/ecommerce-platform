# Reusable Single-Vendor E-Commerce Platform

## Project Overview

Build a reusable, production-ready single-vendor e-commerce platform designed to be deployed separately for different businesses.

The platform must use one reusable codebase while allowing each deployment to represent one independent vendor/store.

This is not a marketplace.

Each deployment represents exactly one independent business.

The application must be configurable so the same codebase can be used for:

* Electronics stores
* Phone and accessory stores
* Fashion stores
* Beauty stores
* Grocery stores
* General retail businesses
* Other product-based businesses

The system must not be hardcoded around a single product category.

---

# Deployment Architecture

Use a monorepo containing both the frontend and backend.

```text
ecommerce-platform/

├── frontend/
├── backend/
├── package.json
├── AGENTS.md
├── PROJECT_SPEC.md
└── README.md
```

Each vendor receives a separate deployment.

Example:

```text
Reusable Codebase
        │
        ├── Vendor A
        │   ├── Frontend
        │   ├── Backend
        │   ├── MongoDB Database
        │   ├── Cloudinary Account/Configuration
        │   └── Paystack Account
        │
        ├── Vendor B
        │   ├── Frontend
        │   ├── Backend
        │   ├── MongoDB Database
        │   ├── Cloudinary Account/Configuration
        │   └── Paystack Account
        │
        └── Vendor C
```

There must be no cross-vendor data sharing.

Each deployment must be isolated through its own environment variables and database.

Do not build multi-tenancy into the MVP.

However, keep the architecture modular enough that a future multi-tenant SaaS version could be developed later.

---

# Technology Stack

## Frontend

* Next.js
* App Router
* TypeScript
* styled-components
* TanStack Query for server state
* REST API communication with Express
* Responsive, mobile-first UI

Do not use Tailwind CSS.

All styling must use styled-components.

---

## Backend

* Node.js
* Express.js
* TypeScript
* MongoDB
* Mongoose
* REST API

The backend must contain the application's business logic.

---

## Services

### Database

MongoDB with Mongoose.

### Payments

Paystack.

Support all payment channels available through the vendor's Paystack account.

Also support:

* Cash on Delivery

### Image Management

Cloudinary.

Product images must not be stored directly inside MongoDB.

MongoDB should store Cloudinary URLs and relevant public IDs.

---

# Store Configuration

The application must not hardcode vendor-specific information.

Create a configurable store settings system.

The store configuration should support:

```text
Store Settings

- storeName
- logo
- favicon
- description
- contactEmail
- phoneNumber
- currency
- country
- address
- primaryColor
- secondaryColor
- deliveryEnabled
- pickupEnabled
- cashOnDeliveryEnabled
- paystackEnabled
- pickupLocation
- pickupInstructions
```

The admin should be able to configure the store where appropriate.

Vendor-specific secrets must remain environment variables.

Never store sensitive Paystack secret keys in the database.

---

# Branding and Design

The visual style should be:

## Bold Ghanaian E-Commerce

The design should feel:

* Bold
* Energetic
* Modern
* Trustworthy
* Conversion-focused
* Mobile-first
* Suitable for Ghanaian businesses
* Professional enough for different types of vendors

Avoid creating a design that is too specific to one vendor or product category.

The design system should support customization through theme variables.

Use:

* Strong visual hierarchy
* Bold typography
* High-quality product imagery
* Clear CTAs
* Prominent pricing
* Clear delivery information
* Trust indicators
* Mobile-friendly navigation
* Responsive product grids
* Strong checkout visibility

Use animation carefully. Do not add excessive animations that negatively affect performance.

---

# Styled-Components Requirements

Use styled-components throughout the frontend.

Do not use Tailwind CSS.

Create a centralized theme system.

Recommended structure:

```text
frontend/

├── styles/
│   ├── theme.ts
│   ├── GlobalStyles.ts
│   └── StyledComponentsRegistry.tsx
```

The theme should define reusable:

* Colors
* Typography
* Spacing
* Border radii
* Shadows
* Breakpoints
* Z-index values
* Transitions

Example:

```ts
theme = {
  colors: {},
  typography: {},
  spacing: {},
  radii: {},
  shadows: {},
  breakpoints: {},
  transitions: {}
}
```

Do not repeatedly hardcode the same design values across components.

Configure styled-components correctly for the Next.js App Router.

Prevent:

* Hydration mismatches
* Incorrect server-side style injection
* Flashing or missing styles

---

# User Types

The system must support:

## Guest Customer

Can:

* Browse products
* Search products
* Filter products
* Add products to cart
* Checkout
* Pay with Paystack
* Select Cash on Delivery if enabled
* Place an order without creating an account

---

## Registered Customer

Can:

* Register
* Log in
* Manage their account
* View order history
* View order details
* Track order status

---

## Admin

Can:

* Manage products
* Manage categories
* Manage inventory
* Manage product images
* Manage orders
* Manage customers
* Manage delivery zones
* Manage pickup settings
* Configure store settings
* Configure payment settings where appropriate
* View basic sales information

All admin permissions must be enforced on the backend.

Do not rely on frontend route protection alone.

---

# Product System

The product system must be flexible enough for multiple industries.

## Product Fields

Support:

* name
* slug
* description
* brand
* category
* SKU
* price
* salePrice
* costPrice where appropriate
* stock
* lowStockThreshold
* condition
* images
* variants
* specifications
* isPublished
* createdAt
* updatedAt

---

# Product Images

Use Cloudinary.

The admin must be able to:

* Upload multiple product images
* Set a primary image
* Reorder images where practical
* Delete images
* Replace images

Store:

```text
image:
- url
- publicId
- altText
- sortOrder
```

Do not store image binary data in MongoDB.

---

# Product Variants

Products should support optional variants.

Examples:

```text
Phone:
- Storage: 128GB
- Colour: Black
```

```text
Clothing:
- Size: Large
- Colour: Blue
```

```text
Shoes:
- Size: 42
- Colour: White
```

The variant system must be flexible and should not be hardcoded to phones.

Variants should be able to affect:

* Price
* Sale price
* Stock
* SKU

Do not over-engineer variants unnecessarily for the MVP.

---

# Product Specifications

Support flexible product specifications.

Example:

```text
Phone:
RAM: 8GB
Storage: 256GB
Network: 5G
```

```text
Laptop:
Processor: Intel Core i7
RAM: 16GB
Storage: 512GB SSD
```

```text
Fashion:
Material: Cotton
Gender: Men
Fit: Regular
```

Use a flexible structure that allows different product categories to define relevant attributes.

---

# Product Catalogue

The frontend must support:

* Product listing
* Product detail pages
* Search
* Category filtering
* Sorting
* Pagination
* Price filtering where appropriate
* Published/unpublished products

Product listing API responses should be optimized for performance.

---

# Authentication

Use secure JWT-based authentication.

Implement:

* Registration
* Login
* Logout
* Current user
* Protected routes
* Admin authorization

Use secure password hashing.

Prefer secure HTTP-only cookies where appropriate.

Do not store sensitive authentication tokens insecurely in localStorage without a clear architectural reason.

Explain the selected authentication architecture before implementation.

---

# Guest Checkout

Guest checkout is required.

A customer must be able to place an order without creating an account.

Guest order data must contain the required customer information necessary to process the order.

If a guest later creates an account, do not automatically expose historical guest orders unless a secure account-linking system is explicitly implemented.

---

# Cart

The cart must support:

* Add product
* Update quantity
* Remove product
* Clear cart
* Persist cart appropriately

The backend must remain the source of truth for:

* Product prices
* Stock
* Product availability
* Sale prices

Never trust prices or totals sent by the frontend.

---

# Checkout

The checkout must support:

## Fulfilment Method

```text
delivery
pickup
```

---

## Delivery

The customer should provide:

```text
fullName
phone
region
city
area
digitalAddress
additionalInstructions
```

The address structure should be flexible enough for different locations and vendors.

---

## Pickup

The vendor should be able to configure:

```text
pickupLocation
pickupInstructions
```

The customer should see pickup information during checkout.

---

# Delivery Zones

Delivery fees must be configurable based on location.

Example:

```text
Delivery Zone:
- name
- areas
- deliveryFee
- estimatedDeliveryTime
- isActive
```

Example:

```text
Accra Central → GHS 20
East Legon → GHS 25
Tema → GHS 40
```

The admin must be able to:

* Create delivery zones
* Edit delivery zones
* Delete delivery zones
* Activate/deactivate delivery zones
* Set delivery fees

The backend must calculate the final delivery fee.

Never trust a delivery fee sent by the frontend.

---

# Order System

Orders should contain:

```text
orderNumber
userId (optional)
customerInformation
items
subtotal
deliveryFee
totalAmount
currency
fulfillmentMethod
shippingAddress
pickupLocation
paymentMethod
paymentStatus
paymentReference
orderStatus
notes
createdAt
updatedAt
```

Order items must store a snapshot of product information at the time of purchase.

Example:

```text
OrderItem:
- productId
- name
- sku
- price
- quantity
- subtotal
- variant
```

Product prices may change after an order is created.

The historical order must not change.

---

# Payment Methods

## Paystack

Support payment channels available through Paystack.

The backend must:

1. Validate the customer
2. Validate products
3. Fetch current prices
4. Validate stock
5. Calculate subtotal
6. Calculate delivery fee
7. Calculate final total
8. Create a pending order
9. Initialize the Paystack transaction
10. Return the required payment information

The frontend must never determine the final amount.

---

## Cash on Delivery

Cash-on-delivery orders should initially have:

```text
paymentStatus: pending
```

The order should only become paid after the admin confirms payment has been received.

Cash-on-delivery orders must not be automatically marked as paid when created.

---

# Paystack Webhooks

Implement secure Paystack webhook handling.

The webhook must:

* Verify the Paystack signature using HMAC SHA-512
* Reject invalid signatures
* Confirm the order exists
* Confirm the payment reference
* Confirm the amount
* Confirm the currency
* Be idempotent
* Prevent duplicate payment processing
* Update payment status
* Update order status
* Safely update inventory

The system must be safe if the same webhook is received multiple times.

---

# Inventory

Prevent:

* Negative inventory
* Overselling
* Duplicate inventory reduction
* Duplicate webhook processing

Use appropriate MongoDB atomic operations or transactions where appropriate.

Keep the implementation simple and reliable for the MVP.

---

# Admin Dashboard

Create an admin dashboard with:

## Dashboard

Display basic information such as:

* Total orders
* Pending orders
* Revenue
* Products
* Low-stock products

Keep analytics simple for the MVP.

---

## Product Management

Admin can:

* Create products
* Edit products
* Delete products
* Publish/unpublish products
* Upload images
* Manage variants
* Manage specifications
* Manage inventory
* Set sale prices

---

## Order Management

Admin can:

* View orders
* View order details
* Update order status
* Confirm Cash on Delivery payments
* View fulfilment method
* View customer information

---

## Customer Management

Admin can:

* View customers
* View customer orders
* View customer details

---

## Delivery Management

Admin can:

* Manage delivery zones
* Set delivery fees
* Set estimated delivery time
* Enable/disable zones

---

## Store Settings

Admin can manage configurable non-secret store settings.

Sensitive credentials must remain in environment variables.

---

# Frontend Pages

Implement:

```text
/
 /products
 /products/[slug]
 /login
 /register
 /cart
 /checkout
 /order-success
 /orders
 /orders/[id]
 /admin
 /admin/products
 /admin/products/new
 /admin/products/[id]/edit
 /admin/orders
 /admin/customers
 /admin/delivery-zones
 /admin/settings
```

Create reusable components.

Examples:

```text
Button
Input
Select
Modal
Card
Badge
Container
Header
Footer
ProductCard
ProductGrid
ProductFilters
ProductSearch
CartItem
CartSummary
CheckoutForm
OrderStatusBadge
AdminProductForm
LoadingState
Skeleton
ErrorState
EmptyState
```

---

## State Management

Use TanStack Query for server state.

This includes:

- Products
- Categories
- Cart data where the backend is the source of truth
- Orders
- Customers
- Delivery zones
- Store settings
- Admin data

Use local React state for local UI state.

This includes:

- Modal visibility
- Form state
- Dropdown state
- Temporary selections
- UI interaction state

Do not install or introduce Zustand.

Do not introduce another global state management library unless the architecture is explicitly reconsidered.

Avoid multiple sources of truth.

The backend is the source of truth for:

- Products
- Prices
- Inventory
- Orders
- Payment status
- Delivery fees
- Permissions

---

# API Structure

Use a versioned REST API:

```text
/api/v1
```

## Authentication

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

## Products

```text
GET    /api/v1/products
GET    /api/v1/products/:id
POST   /api/v1/products
PATCH  /api/v1/products/:id
DELETE /api/v1/products/:id
```

## Cart

```text
GET    /api/v1/cart
POST   /api/v1/cart/items
PATCH  /api/v1/cart/items/:productId
DELETE /api/v1/cart/items/:productId
DELETE /api/v1/cart
```

## Orders

```text
POST /api/v1/orders
GET  /api/v1/orders
GET  /api/v1/orders/:id
```

## Payments

```text
POST /api/v1/payments/initialize
GET  /api/v1/payments/verify/:reference
POST /api/v1/payments/webhook
```

## Admin

```text
GET   /api/v1/admin/orders
PATCH /api/v1/admin/orders/:id/status
```

Adapt the API structure if the existing codebase already follows a different but well-designed convention.

---

# Security

Implement:

* Helmet
* Proper CORS configuration
* Rate limiting
* Input validation
* Secure password hashing
* Secure cookie configuration
* Environment variables
* Webhook signature verification
* Authorization middleware
* Protection against mass assignment
* Safe MongoDB queries
* Consistent error handling

Never expose:

* Password hashes
* JWT secrets
* Paystack secret keys
* Cloudinary secrets
* Database credentials
* Internal stack traces in production

---

# Environment Variables

Create `.env.example`.

Example:

```env
NODE_ENV=development

PORT=4000

MONGODB_URI=

JWT_SECRET=

FRONTEND_URL=http://localhost:3000

PAYSTACK_SECRET_KEY=
PAYSTACK_PUBLIC_KEY=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Never commit real credentials.

Each vendor deployment must have its own environment configuration.

---

# Backend Structure

Use a modular structure:

```text
backend/

└── src/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── services/
    ├── utils/
    ├── validators/
    ├── types/
    ├── app.ts
    └── server.ts
```

---

# Frontend Structure

Use:

```text
frontend/

├── app/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── products/
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   └── admin/
├── styles/
│   ├── theme.ts
│   ├── GlobalStyles.ts
│   └── StyledComponentsRegistry.tsx
├── lib/
├── stores/
├── hooks/
├── types/
└── utils/
```

Adapt this structure to the existing repository rather than blindly enforcing it.

---

# Development Phases

## Phase 1 — Project Audit

Inspect the repository before making changes.

Identify:

* Current architecture
* Existing frontend
* Existing backend
* Package versions
* Existing styling system
* Existing components
* Existing API patterns
* Existing database code
* Existing environment configuration
* Existing problems

Report findings and create an implementation plan.

Do not make major changes before the audit.

---

## Phase 2 — Backend Foundation

Implement and verify:

* Express application
* TypeScript
* Environment configuration
* MongoDB connection
* Security middleware
* Error handling
* API versioning
* Health check

---

## Phase 3 — Database Models

Implement:

* User
* Product
* Cart
* Order
* DeliveryZone
* StoreSettings where appropriate

Add:

* Validation
* Indexes
* Timestamps
* Relationships

---

## Phase 4 — Authentication

Implement:

* Registration
* Login
* Logout
* Current user
* Protected routes
* Admin authorization

---

## Phase 5 — Product System

Implement:

* Product CRUD
* Categories
* Search
* Filtering
* Pagination
* Variants
* Specifications
* Cloudinary image uploads

---

## Phase 6 — Cart and Checkout

Implement:

* Guest cart
* Authenticated cart
* Add/update/remove items
* Delivery selection
* Pickup selection
* Delivery fee calculation
* Checkout validation

---

## Phase 7 — Orders and Payments

Implement:

* Order creation
* Paystack initialization
* Payment verification
* Paystack webhooks
* Cash on Delivery
* Payment status management
* Inventory updates
* Idempotency

---

## Phase 8 — Frontend

Implement:

* Storefront
* Product catalogue
* Product detail pages
* Cart
* Checkout
* Payment flow
* Order success page
* Customer order history

Use styled-components only.

---

## Phase 9 — Admin Dashboard

Implement:

* Dashboard
* Product management
* Inventory
* Orders
* Customers
* Delivery zones
* Store settings

---

## Phase 10 — Verification

Run:

* TypeScript checks
* Linting
* Tests
* Frontend build
* Backend build
* API verification
* Authentication verification
* Payment flow verification
* Webhook verification
* Responsive UI inspection
* Styled-components hydration checks

Fix issues instead of merely reporting them.

---

# Final Requirement

The application must be designed as a reusable product.

Do not hardcode:

* Vendor name
* Vendor logo
* Product category
* Delivery locations
* Payment configuration
* Store colours
* Contact details

The codebase should be deployable for a new vendor by changing configuration, environment variables, and store data rather than rewriting the application.
