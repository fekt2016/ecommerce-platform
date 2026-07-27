---

name: ghana-ecommerce
description: Ghana-focused e-commerce guidance for local customer behaviour, Ghanaian payments, delivery, phone numbers, currency, addresses, and practical checkout experiences.
---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# Ghana E-Commerce Skill

Use this skill whenever implementing features that depend on the Ghanaian market.

This includes:

* Ghanaian payments
* Ghanaian phone numbers
* Ghanaian currency
* Delivery in Ghana
* Customer addresses
* Digital addresses
* Cash on Delivery
* Pickup
* Local checkout behaviour
* Ghanaian e-commerce UX

This skill supplements:

* `AGENTS.md`
* `PROJECT_SPEC.md`
* `ecommerce-architecture`
* `ecommerce-checkout`
* `paystack-payments`

Global project rules always take precedence.

---

# Core Principle

Build for real Ghanaian customers.

The system should be:

* Mobile-friendly
* Fast
* Simple
* Trustworthy
* Clear
* Practical for local delivery
* Friendly to customers who may prefer WhatsApp or phone communication

Do not assume that users have:

* Perfect internet connections
* Exact street addresses
* International payment cards
* High technical knowledge

---

# Currency

The primary currency is:

```text
GHS
```

Display prices in Ghanaian cedis using the project's consistent formatting rules.

The frontend and backend must use the same currency configuration.

Never allow the frontend to change the authoritative currency of an order.

---

# Payments

The payment architecture should support the project's configured payment providers.

For Ghanaian e-commerce, common payment methods may include:

* Mobile Money
* Bank cards
* Cash on Delivery

Paystack integration must follow the `paystack-payments` skill.

The backend must verify:

* Amount
* Currency
* Payment reference
* Payment status

Never trust a frontend payment-success callback alone.

---

# Mobile Money

Where Mobile Money payment is supported:

* Clearly show the payment instructions.
* Handle pending payment states.
* Handle failed payments.
* Handle cancelled payments.
* Avoid marking orders as paid before backend verification.

The customer should understand whether payment is:

```text
Pending
Successful
Failed
```

Do not assume that leaving the payment page means payment failed.

---

# Cash on Delivery

Cash on Delivery may be useful depending on the vendor and delivery model.

When an order is created with Cash on Delivery:

```text
paymentStatus: pending
```

The order must not automatically be marked as paid.

Only an authorized process should confirm payment collection.

---

# Ghanaian Phone Numbers

Phone numbers should be validated using the project's chosen phone-number rules.

The system should handle common Ghanaian formats where appropriate.

Examples may include:

```text
024XXXXXXX
020XXXXXXX
050XXXXXXX
+23324XXXXXXX
```

Do not blindly assume that all valid customers will enter their phone numbers in exactly one format.

Where appropriate:

1. Normalize the number.
2. Validate it.
3. Store it consistently.
4. Display it safely.

Do not expose customer phone numbers unnecessarily.

---

# Delivery

Delivery is a major part of the Ghanaian e-commerce experience.

The system should support practical delivery information such as:

* Region
* City
* Area
* Landmark
* Street or house information
* Digital address where available
* Phone number
* Delivery instructions

The exact fields must follow the project's specification.

---

# Address Design

Do not rely only on a traditional street address.

Many customers may provide:

* Area name
* Landmark
* Nearby location
* House number
* Digital address
* Additional instructions

A practical delivery form may collect:

```text
Region
City
Area
Landmark
Address Details
Digital Address
Delivery Instructions
```

Only include fields that are actually required by the project.

Avoid making checkout unnecessarily long.

---

# Delivery Zones

Delivery fees should be configured by the vendor.

The backend should determine:

```text
Customer Location
      ↓
Matching Delivery Zone
      ↓
Configured Fee
```

The frontend must not be trusted to submit the final delivery fee.

---

# Accra and Other Locations

Do not hardcode the entire application around Accra.

The platform should support configurable delivery zones for:

* Accra
* Kumasi
* Tema
* Takoradi
* Tamale
* Other locations

The vendor should be able to configure the actual delivery areas.

---

# Pickup

Pickup can be useful for customers who:

* Live nearby
* Want to avoid delivery fees
* Prefer collecting their order

Pickup should clearly communicate:

* Pickup location
* Pickup instructions
* Operating hours where applicable
* Contact information where appropriate

Do not charge a delivery fee for pickup unless explicitly configured.

---

# Customer Communication

The customer experience should provide clear information about:

* Order confirmation
* Payment status
* Delivery status
* Pickup status
* Contact information

Where the project supports WhatsApp or SMS communication, integrate it through the backend and protect credentials.

Do not expose private messaging credentials to the frontend.

---

# Trust and Conversion

Ghanaian customers may need clear reassurance before purchasing.

Where appropriate, the storefront should make it easy to understand:

* Business identity
* Product information
* Price
* Delivery fee
* Payment options
* Return policy
* Contact information

Do not hide important fees until the final step.

---

# Product Pricing

Prices should be clearly displayed in Ghanaian cedis.

Avoid confusing:

* Regular price
* Sale price
* Delivery fee
* Final total

The checkout should clearly separate:

```text
Subtotal
Delivery Fee
Total
```

---

# Mobile-First Experience

A large portion of customers may access the store from mobile devices.

Prioritize:

* Fast page loading
* Large touch targets
* Simple navigation
* Short checkout forms
* Clear buttons
* Readable text
* Responsive product grids

Avoid unnecessary heavy animations.

---

# Network Reliability

Design the frontend to handle:

* Slow connections
* Failed requests
* Temporary network failures
* Payment delays

Show:

* Loading states
* Retry options
* Clear error messages

Do not silently fail.

---

# Guest Checkout

Guest checkout should be supported when enabled by the project specification.

Do not force account creation unnecessarily.

Collect only the information required to fulfil the order.

---

# Local E-Commerce UX

Prefer clear language.

For example:

```text
Add to Cart
Buy Now
Checkout
Pay Now
Cash on Delivery
Pickup
Delivery Fee
Order Confirmed
```

Avoid overly technical terminology.

---

# Security

Local market customization must not weaken security.

Always maintain:

* Backend validation
* Payment verification
* Authorization
* Input validation
* Secret protection
* Rate limiting where appropriate

Never bypass security because a local workflow is convenient.

---

# Testing Requirements

Test:

## Payments

* Mobile Money where supported
* Card payments where supported
* Cash on Delivery
* Failed payment
* Pending payment

## Customer Information

* Ghanaian phone formats
* Invalid phone numbers
* Missing delivery information
* Different location formats

## Delivery

* Valid delivery zone
* Invalid delivery zone
* Pickup
* Delivery fee calculation

## Mobile

* Small-screen checkout
* Slow network behaviour
* Touch interactions
* Responsive layouts

---

# Completion Criteria

A Ghana-focused feature is not complete until:

* The customer flow is practical for Ghanaian users.
* Currency is consistently handled.
* Payment status is securely verified.
* Phone numbers are handled appropriately.
* Delivery information is practical.
* Pickup is handled correctly where supported.
* The experience works well on mobile.
* Error states are clear.
* Backend security rules remain enforced.
