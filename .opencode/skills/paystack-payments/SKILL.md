---

name: paystack-payments
description: Secure Paystack payment integration guidance covering payment initialization, verification, webhooks, idempotency, order state, and inventory consistency.
-----------------------------------------------------------------------------------------------------------------------------------------------------------------------

# Paystack Payments Skill

Use this skill whenever implementing or modifying:

* Paystack integration
* Payment initialization
* Payment verification
* Payment callbacks
* Paystack webhooks
* Payment references
* Order payment status
* Payment failure handling
* Inventory updates triggered by payment

This skill supplements:

* `AGENTS.md`
* `PROJECT_SPEC.md`
* `backend-engineer.md`
* `security-reviewer.md`
* `ecommerce-checkout`

Global project rules always take precedence.

---

# Core Principle

The backend is the payment source of truth.

Never trust:

* Frontend payment success
* Frontend payment status
* Frontend-calculated amount
* Frontend-calculated currency
* Frontend order status

A successful frontend callback does not independently prove that payment was successful.

---

# Payment Flow

The preferred flow is:

```text
Customer Checkout
       ↓
Backend Validates Cart
       ↓
Backend Calculates Final Total
       ↓
Backend Creates Pending Order
       ↓
Backend Initializes Paystack Payment
       ↓
Customer Completes Payment
       ↓
Paystack Processes Payment
       ↓
Backend Verifies Payment
       ↓
Backend Confirms Reference
       ↓
Backend Confirms Amount
       ↓
Backend Confirms Currency
       ↓
Backend Confirms Order State
       ↓
Idempotent Payment Processing
       ↓
Safe Inventory Update
       ↓
Update Order and Payment State
```

---

# Backend Source of Truth

The backend must independently determine:

* Order amount
* Currency
* Payment reference
* Expected payment state
* Order state
* Inventory state

The client must not be able to alter these values by modifying a request.

---

# Payment Initialization

Before initializing a Paystack payment:

1. Validate the checkout request.
2. Validate products.
3. Validate variants.
4. Validate quantities.
5. Validate inventory.
6. Calculate the subtotal.
7. Calculate the delivery fee.
8. Calculate the final total.
9. Create or prepare the order safely.
10. Generate or assign a unique payment reference.
11. Initialize the payment using backend-controlled values.

The amount sent to Paystack must come from the backend's authoritative order calculation.

---

# Payment Reference

Every payment must have a unique reference.

The reference should be associated with the correct order.

When processing a payment:

1. Receive the reference.
2. Locate the related order.
3. Confirm the reference matches the expected order.
4. Reject mismatched references.

Do not allow a customer to use a payment reference belonging to another order.

---

# Payment Amount Verification

When verifying payment:

```text
Paystack Amount
        =
Expected Order Amount
```

The backend must compare the payment provider's amount with the amount expected by the order.

Reject or flag mismatches.

Never mark an order as successfully paid merely because the payment provider reports a successful status if the amount does not match the expected order amount.

---

# Currency Verification

The payment currency must match the expected order currency.

The backend must verify:

```text
Received Currency
        =
Expected Currency
```

Do not silently accept an unexpected currency.

---

# Payment Verification

A payment should only be treated as successful after backend verification.

Verification should confirm, where applicable:

* Payment status
* Payment reference
* Payment amount
* Currency
* Related order
* Current order state

The exact implementation must follow the current Paystack API documentation and the existing project architecture.

---

# Frontend Callback

The frontend callback may:

* Show a processing state.
* Redirect the customer.
* Request the backend to check payment status.

The frontend callback must not independently:

* Mark the order as paid.
* Confirm payment.
* Reduce inventory.
* Change authoritative order state.

The backend must verify payment independently.

---

# Webhook Security

Webhook requests must be authenticated before processing.

Verify the Paystack webhook signature using the correct secret and the required HMAC SHA-512 verification method.

The webhook handler must:

1. Receive the request.
2. Verify the signature.
3. Reject invalid signatures.
4. Parse and validate the event.
5. Identify the related payment.
6. Identify the related order.
7. Verify the payment reference.
8. Verify the expected amount.
9. Verify the expected currency.
10. Check the current order/payment state.
11. Process the event safely.
12. Return an appropriate response.

Do not process payment events before signature verification.

---

# Webhook Idempotency

Webhook events may be delivered more than once.

The same successful payment event must not:

* Mark the order as paid multiple times.
* Reduce inventory multiple times.
* Trigger duplicate fulfilment actions.
* Create duplicate side effects.

Before processing a successful event:

```text
Check Current Payment State
        ↓
Already Processed?
        ↓
Yes → Safely Ignore or Return Existing Result
        ↓
No → Process Exactly Once
```

The implementation should be safe if the same event is received repeatedly.

---

# Payment State

Payment state and order state are separate concepts.

For example:

```text
Payment Status:
pending
paid
failed
refunded
```

and:

```text
Order Status:
pending
confirmed
processing
completed
cancelled
```

Use the project's actual status definitions.

Do not mix payment status and fulfilment status into a single unclear field.

---

# Payment State Transitions

Payment state transitions should be controlled.

Example:

```text
pending
   ↓
paid
```

or:

```text
pending
   ↓
failed
```

Do not allow arbitrary client requests to change payment status.

Only authorized backend processes should update payment status.

---

# Order State Transitions

Payment success should not automatically imply that every fulfilment step is complete.

For example:

```text
Payment Successful
        ↓
Order Confirmed
        ↓
Processing
        ↓
Ready for Pickup / Out for Delivery
        ↓
Completed
```

The exact order lifecycle must follow the project's specification.

---

# Inventory

Inventory updates must be coordinated with successful payment processing according to the project's defined order flow.

Prevent:

* Negative stock
* Duplicate deductions
* Duplicate webhook deductions
* Overselling

Where appropriate, use:

* Atomic updates
* Conditional updates
* Transactions

The inventory operation must be safe if payment processing is retried.

---

# Cash on Delivery

Cash-on-delivery orders are not automatically paid.

When the order is created:

```text
paymentStatus: pending
```

The payment status must remain pending until an authorized process confirms that payment was received.

Only authorized admin functionality may confirm a cash payment.

---

# Payment Failures

Handle:

* Failed payment
* Cancelled payment
* Expired payment
* Invalid reference
* Amount mismatch
* Currency mismatch
* Invalid webhook signature
* Provider timeout
* Network failure

Do not incorrectly mark failed payments as successful.

Do not silently hide payment failures from the customer.

---

# Duplicate Payment Attempts

A customer may attempt payment more than once.

The system should safely handle:

* Retry after failed payment
* Refresh after payment
* Repeated payment initialization
* Duplicate callback requests
* Duplicate webhook events

Do not create unnecessary duplicate orders for the same checkout attempt where the existing architecture can safely prevent this.

---

# API Security

Payment endpoints must:

* Validate input.
* Authenticate where required.
* Verify order ownership where applicable.
* Prevent reference manipulation.
* Prevent amount manipulation.
* Prevent currency manipulation.
* Prevent unauthorized payment-status updates.

Never expose Paystack secret keys to the frontend.

---

# Logging

Log enough information to diagnose payment problems, but do not log secrets unnecessarily.

Avoid logging:

* Paystack secret keys
* Database credentials
* JWT secrets
* Cloudinary secrets

Be careful with:

* Customer information
* Payment information
* Tokens

Use safe structured logging where available.

---

# Testing Requirements

Test:

## Successful Payment

* Correct reference
* Correct amount
* Correct currency
* Valid successful payment
* Correct order update
* Correct inventory update

## Failed Payment

* Payment failure
* Order remains unpaid
* Inventory is not incorrectly deducted

## Invalid Payment

* Invalid reference
* Unknown order
* Incorrect amount
* Incorrect currency
* Invalid payment state

## Webhooks

* Valid signature
* Invalid signature
* Missing signature
* Duplicate event
* Already-processed payment

## Security

* Frontend attempts to alter amount
* Frontend attempts to alter currency
* Frontend attempts to alter payment status
* User attempts to access another user's order
* Unauthorized user attempts admin payment actions

---

# Paystack API Documentation

When implementing or changing Paystack integration, verify the current API behaviour using the official Paystack documentation rather than relying only on memory.

Use the existing project integration patterns where appropriate.

Do not introduce a new Paystack integration style unnecessarily.

---

# Completion Criteria

A payment feature is not complete until:

* The backend calculates the authoritative amount.
* Payment references are validated.
* Amounts are verified.
* Currency is verified.
* Webhook signatures are verified.
* Duplicate events are handled safely.
* Payment processing is idempotent.
* Inventory cannot be deducted twice.
* Frontend callbacks are not trusted as the payment source of truth.
* Cash-on-delivery remains pending until confirmed.
* Relevant API tests pass.
* Security checks pass.
* Failure cases are handled.
