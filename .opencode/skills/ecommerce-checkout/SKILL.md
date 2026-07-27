---
name: ecommerce-checkout
description: Rules and implementation guidance for cart validation, checkout, order creation, delivery, pickup, pricing, inventory, and payment preparation.
---

# E-Commerce Checkout Skill

Use this skill whenever implementing or modifying:

* Cart functionality
* Checkout
* Order creation
* Delivery
* Pickup
* Pricing
* Inventory validation
* Payment preparation
* Customer information collection

This skill supplements:

* `AGENTS.md`
* `PROJECT_SPEC.md`
* Relevant agent instructions
* `ecommerce-architecture`

Global project rules always take precedence.

---

# Core Principle

The frontend is an untrusted client.

The backend is the source of truth for:

* Product existence
* Product availability
* Product prices
* Sale prices
* Variant prices
* Inventory
* Subtotal
* Delivery fees
* Final total
* Payment status
* Order state

Never trust values calculated or submitted by the frontend.

---

# Checkout Flow

The preferred checkout flow is:

```text
Customer Cart
     ↓
Validate Cart Items
     ↓
Fetch Current Products
     ↓
Validate Product Availability
     ↓
Validate Variants
     ↓
Validate Quantities
     ↓
Validate Stock
     ↓
Resolve Current Prices
     ↓
Calculate Subtotal
     ↓
Select Fulfilment Method
     ↓
Calculate Delivery Fee
     ↓
Calculate Final Total
     ↓
Create Pending Order
     ↓
Process Payment or Cash on Delivery
     ↓
Verify Payment Where Applicable
     ↓
Update Order State
     ↓
Update Inventory Safely
```

---

# Cart Validation

Before creating an order, the backend must validate every cart item.

For each item:

1. Confirm the product exists.
2. Confirm the product is available for purchase.
3. Confirm the product is published where required.
4. Confirm the selected variant exists.
5. Confirm the requested quantity is valid.
6. Confirm sufficient stock exists.
7. Resolve the current authoritative price.

Do not use stale frontend product data as the source of truth.

---

# Quantity Validation

Reject:

* Zero quantities
* Negative quantities
* Invalid numeric values
* Excessively large quantities

Quantities should be validated both:

* At the API validation layer
* During the business operation

Do not rely on only one layer of validation.

---

# Price Calculation

The backend must calculate:

```text
Item Price
    ×
Quantity
    =
Line Total
```

Then:

```text
All Line Totals
    =
Subtotal
```

Then:

```text
Subtotal
    +
Delivery Fee
    =
Final Total
```

The frontend may display estimated totals for user experience.

The backend must recalculate the final authoritative total.

---

# Sale Prices

When a product has a valid sale price:

```text
Effective Price = Sale Price
```

Otherwise:

```text
Effective Price = Regular Price
```

The exact sale-price rules must follow the existing product model and project specification.

Do not allow the frontend to decide whether a sale price is valid.

---

# Variant Pricing

If variants affect price:

1. Confirm the selected variant exists.
2. Resolve the variant's authoritative price.
3. Confirm the selected variant has sufficient stock.
4. Use the resolved price in the order calculation.

Never trust a variant price submitted by the frontend.

---

# Order Price Snapshot

When creating an order, preserve the purchase-time information.

The order should store relevant snapshots such as:

* Product name
* SKU
* Selected variant
* Price at purchase
* Quantity
* Line total

Future product changes must not modify historical order pricing.

---

# Delivery

Delivery must be calculated by the backend.

The frontend may submit information such as:

* Customer address
* Area
* City
* Region
* Digital address where supported

The backend must determine the applicable delivery rule.

The frontend must not be allowed to submit an arbitrary delivery fee and have it accepted.

---

# Delivery Flow

```text
Customer Location
      ↓
Validate Location
      ↓
Find Matching Delivery Zone
      ↓
Check Zone Status
      ↓
Resolve Configured Fee
      ↓
Add Fee to Order Total
```

If no valid delivery zone exists:

* Do not silently apply an incorrect fee.
* Return a clear validation error.
* Allow the customer to correct the location where appropriate.

---

# Pickup

Pickup should be handled as a separate fulfilment method.

Example:

```text
fulfilmentMethod: pickup
```

For pickup:

* Do not charge a delivery fee unless explicitly configured.
* Store the selected fulfilment method.
* Use the configured pickup information.
* Ensure the customer receives clear pickup instructions.

---

# Delivery and Pickup Validation

The backend must validate:

```text
Delivery:
- Valid customer information
- Valid location
- Valid delivery zone
- Active delivery zone
- Correct configured delivery fee

Pickup:
- Valid customer information
- Valid pickup configuration
- Correct fulfilment method
```

Do not trust frontend-calculated fulfilment costs.

---

# Customer Information

Validate all required customer information.

Depending on the project requirements, this may include:

* Full name
* Phone number
* Email address
* Delivery address
* City
* Region
* Digital address
* Additional delivery instructions

Validation should reject:

* Missing required fields
* Invalid formats
* Excessively long values
* Invalid phone numbers
* Invalid email addresses where email is required

---

# Guest Checkout

Guest checkout should be supported if enabled by the project specification.

Guest checkout must still:

* Validate customer information.
* Validate cart items.
* Validate prices.
* Validate stock.
* Calculate delivery fees on the backend.
* Create an order safely.

Do not require account creation unless the product specification requires it.

---

# Registered Checkout

For authenticated customers:

* Verify the authenticated user.
* Do not trust customer identity fields sent by the frontend where the backend can derive them from the session.
* Prevent users from creating orders on behalf of another user unless explicitly permitted.

---

# Order Creation

Create the order only after authoritative validation.

Preferred sequence:

```text
1. Receive checkout request
2. Validate request format
3. Validate authentication where applicable
4. Fetch current product data
5. Validate product availability
6. Validate variants
7. Validate quantities
8. Validate inventory
9. Resolve authoritative prices
10. Calculate subtotal
11. Resolve fulfilment method
12. Calculate delivery fee
13. Calculate final total
14. Create order
15. Continue payment flow
```

---

# Order State

Use explicit order states.

The exact enum should follow the project specification.

Typical examples may include:

```text
pending
confirmed
processing
ready_for_pickup
out_for_delivery
completed
cancelled
```

Do not create arbitrary status strings throughout the codebase.

Use the project's central status definitions.

---

# Payment State

Payment state is separate from order state.

For example:

```text
Order Status:
pending

Payment Status:
pending
```

A successful payment should only be recorded after backend verification.

---

# Cash on Delivery

Cash-on-delivery orders must initially use:

```text
paymentStatus: pending
```

The order must not automatically be considered paid.

Only an authorized admin operation should confirm payment collection.

---

# Payment Preparation

Before payment initialization:

1. Create or identify the order safely.
2. Calculate the authoritative amount on the backend.
3. Store the expected amount.
4. Store the expected currency.
5. Generate or store a unique payment reference.
6. Initialize payment using the backend-controlled amount.

Do not use a frontend-provided amount as the payment source of truth.

---

# Inventory

Inventory validation must occur before order confirmation.

Prevent:

* Negative stock
* Overselling
* Duplicate deduction

Where appropriate, use:

* Atomic updates
* Conditional updates
* Transactions

The implementation should remain appropriate for the MVP architecture.

---

# Race Conditions

Be aware that two customers may attempt to purchase the same final unit at the same time.

The backend should use a safe inventory strategy.

Do not assume:

```text
Check Stock
    ↓
Later Reduce Stock
```

is automatically safe under concurrent requests.

Where inventory consistency requires it, use an atomic conditional update or transaction.

---

# Duplicate Requests

Checkout requests may be submitted more than once due to:

* Double-clicks
* Network retries
* Browser refreshes
* Mobile network issues
* Payment provider retries

Design important operations to avoid accidental duplicate orders or duplicate payment effects where practical.

---

# Frontend Behaviour

The frontend should:

* Display cart items.
* Display estimated totals.
* Collect customer information.
* Allow fulfilment selection.
* Show loading states.
* Prevent duplicate submissions where possible.
* Display validation errors.
* Display API errors.
* Show order confirmation.

The frontend must not be the authoritative source for:

* Prices
* Stock
* Delivery fees
* Final totals
* Payment status

---

# TanStack Query

Use TanStack Query for server interactions.

Typical operations:

```text
Queries:
- Fetch cart data where applicable
- Fetch products
- Fetch delivery zones where appropriate
- Fetch order information

Mutations:
- Create order
- Update cart
- Initiate payment
- Cancel order where allowed
```

After mutations:

* Invalidate affected queries.
* Update cache where appropriate.
* Avoid stale data being displayed as authoritative.

---

# Error Handling

Return clear errors for:

* Product no longer available
* Product price changed
* Variant unavailable
* Insufficient stock
* Invalid quantity
* Invalid delivery area
* Inactive delivery zone
* Invalid customer information
* Payment initialization failure

Do not expose internal database errors.

---

# Checkout Testing

Test:

## Valid

* Single product
* Multiple products
* Product with variant
* Delivery
* Pickup
* Guest checkout
* Registered checkout
* Paystack payment
* Cash on Delivery

## Invalid

* Missing product
* Deleted product
* Unpublished product
* Invalid variant
* Invalid quantity
* Quantity above stock
* Invalid delivery area
* Inactive delivery zone
* Incorrect frontend price
* Incorrect frontend subtotal
* Incorrect frontend delivery fee
* Incorrect frontend total

---

# Completion Criteria

A checkout implementation is not complete until:

* Cart items are validated by the backend.
* Prices are resolved by the backend.
* Inventory is validated safely.
* Delivery fees are calculated by the backend.
* Final totals are calculated by the backend.
* Orders preserve historical purchase data.
* Payment state is verified securely.
* Duplicate processing is handled safely.
* Loading states exist.
* Error states exist.
* Relevant API tests pass.
* Relevant frontend tests pass.
* Browser verification is completed where appropriate.
