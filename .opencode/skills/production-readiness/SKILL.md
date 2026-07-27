---

name: production-readiness
description: Final production-readiness checks for security, environment configuration, builds, deployment, observability, database safety, payments, and operational reliability.
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# Production Readiness Skill

Use this skill before deploying the e-commerce platform to production.

This includes:

* Production deployment
* Release preparation
* Environment configuration
* Security review
* Database readiness
* Payment readiness
* Build verification
* Performance review
* Operational checks

This skill supplements:

* `AGENTS.md`
* `PROJECT_SPEC.md`
* `ecommerce-architecture`
* `paystack-payments`
* `security-reviewer`
* `qa-engineer`

Global project rules always take precedence.

---

# Core Principle

A project is not production-ready simply because:

* The application builds.
* The application works locally.
* The frontend loads.
* A payment test succeeded once.

Production readiness requires verifying the entire system.

---

# Production Checklist

Before deployment, verify:

```text
Code
  ↓
Configuration
  ↓
Database
  ↓
Authentication
  ↓
Payments
  ↓
Storage
  ↓
Frontend
  ↓
Backend
  ↓
Monitoring
  ↓
Recovery
```

---

# Environment Configuration

Verify all required environment variables exist in the deployment environment.

Typical categories include:

## Backend

* Database connection
* JWT secrets
* Paystack credentials
* Cloudinary credentials
* CORS configuration
* API configuration

## Frontend

* Public API URL
* Public application configuration
* Public payment configuration where applicable

Never expose private backend secrets to the frontend.

---

# Secret Safety

Before deployment:

* Confirm `.env` files are not committed.
* Confirm secrets are not hardcoded.
* Confirm secrets are not printed in logs.
* Confirm production secrets are different from development secrets where appropriate.
* Confirm frontend environment variables contain only values safe to expose publicly.

Never commit:

* Database passwords
* JWT secrets
* Paystack secret keys
* Cloudinary API secrets

---

# Build Verification

Run the relevant project checks.

Where scripts exist:

```text
TypeScript check
Lint
Tests
Frontend build
Backend build
```

A production deployment should not proceed with unexplained build failures.

If a check fails:

1. Read the complete error.
2. Identify the root cause.
3. Fix the issue where appropriate.
4. Run the check again.

---

# Database Readiness

Verify:

* Production database connection works.
* Required indexes exist.
* Mongoose validation is active.
* Database credentials are protected.
* Connection errors are handled safely.
* The application does not expose raw database errors.

Review:

* Product indexes
* Order indexes
* User indexes
* Payment reference indexes where appropriate

Avoid unnecessary database queries.

---

# Database Safety

Before production deployment:

* Confirm the correct database is being used.
* Confirm production data will not be accidentally overwritten.
* Confirm migrations or setup scripts are safe.
* Do not run destructive database operations without explicit authorization.

Never reset a production database casually.

---

# Authentication

Verify:

* Login works.
* Registration works where enabled.
* Protected routes reject unauthenticated requests.
* Admin routes enforce authorization.
* Passwords are hashed.
* Secrets are not exposed.
* Token/session configuration is appropriate for production.

Test:

* Invalid credentials
* Expired authentication
* Unauthorized requests
* Forbidden requests

---

# Payment Readiness

Before enabling real payments:

Verify:

* Correct production Paystack credentials.
* Correct production callback configuration.
* Correct webhook configuration.
* Webhook signature verification.
* Payment reference validation.
* Amount validation.
* Currency validation.
* Idempotent processing.
* Duplicate event handling.
* Inventory consistency.

Do not switch to live payment credentials without verifying the complete payment flow.

---

# Payment Failure Recovery

The system should safely handle:

* Failed payments
* Cancelled payments
* Network failures
* Provider timeouts
* Duplicate callbacks
* Duplicate webhooks
* Delayed payment confirmation

A temporary provider failure should not corrupt order state.

---

# Cloudinary Readiness

Verify:

* Production Cloudinary configuration.
* Upload authorization.
* File validation.
* File size limits.
* Product image storage.
* Image deletion behaviour.
* Image replacement behaviour.

Confirm that:

```text
MongoDB
  ↓
Stores metadata

Cloudinary
  ↓
Stores image assets
```

Do not store image binaries in MongoDB.

---

# CORS

Verify that CORS is configured for the actual production frontend domain.

Avoid unnecessarily allowing:

```text
*
```

when credentials or protected APIs are involved.

Do not allow arbitrary origins without a clear reason.

---

# Security

Before deployment, review:

* Authentication
* Authorization
* Input validation
* Rate limiting
* CORS
* Helmet
* File uploads
* Payment webhooks
* Secret management
* Error handling
* Database queries

Confirm that production errors do not expose:

* Stack traces
* Secrets
* Database credentials
* Internal file paths
* Sensitive implementation details

---

# API Health

Verify important API flows:

```text
Products
  ↓
Cart
  ↓
Checkout
  ↓
Orders
  ↓
Payments
  ↓
Admin
```

Test:

* Successful requests
* Invalid requests
* Unauthorized requests
* Forbidden requests
* Missing resources
* Validation errors

---

# Frontend Production Checks

Verify:

* Production API URL.
* No localhost URLs remain.
* No development-only configuration remains.
* No debug logs expose sensitive information.
* Production build succeeds.
* Images load correctly.
* Error pages work.
* Loading states work.

Search the codebase for accidental development references such as:

```text
localhost
127.0.0.1
development-only URLs
```

Review each result before deployment.

---

# Frontend Performance

Check:

* Large images
* Unnecessary JavaScript
* Excessive API requests
* Request loops
* Unnecessary re-renders
* Slow page loads

Use the existing project architecture.

Do not add optimization libraries unnecessarily.

---

# Mobile Verification

Verify the production build on mobile-sized viewports.

Check:

* Homepage
* Product listing
* Product detail
* Cart
* Checkout
* Order confirmation
* Admin pages where relevant

Look for:

* Horizontal overflow
* Broken layouts
* Unusable buttons
* Text clipping
* Slow loading

---

# Error and Empty States

Verify production behaviour for:

* API failure
* Product not found
* Empty cart
* Empty search results
* Failed payment
* Out-of-stock product
* Invalid checkout
* Missing delivery zone

The user should receive a clear and useful message.

---

# Logging and Monitoring

Verify that the application can identify important failures.

Monitor where appropriate:

* API errors
* Payment failures
* Webhook failures
* Database connection failures
* Image upload failures
* Authentication failures

Do not log sensitive secrets.

Use structured logging where the project already supports it.

---

# Backup and Recovery

Before production launch, understand:

* Database backup strategy
* Recovery process
* Environment variable recovery
* Cloudinary asset recovery where relevant

Do not assume that deployment itself is a backup strategy.

---

# Deployment Verification

After deployment:

1. Confirm the frontend loads.
2. Confirm the backend is reachable.
3. Confirm the database connection.
4. Confirm authentication.
5. Confirm product browsing.
6. Confirm cart behaviour.
7. Confirm checkout.
8. Confirm payment flow in the appropriate environment.
9. Confirm webhook delivery.
10. Confirm admin access.

---

# Smoke Test

Perform a production smoke test:

```text
Open Store
   ↓
Browse Product
   ↓
View Product
   ↓
Add to Cart
   ↓
Checkout
   ↓
Complete Payment or Test Fulfilment Flow
   ↓
Confirm Order
   ↓
Check Admin Order
```

Verify that the complete flow works.

---

# Rollback Planning

Before deployment, know:

* What changed.
* Which files changed.
* Which database changes occurred.
* How to revert the application.
* Whether database changes are backward-compatible.

Do not deploy destructive changes without a recovery plan.

---

# Production Readiness Report

After review, report:

### Build Status

What passed and failed.

### Security Status

Important security findings.

### Database Status

Database readiness and concerns.

### Payment Status

Payment readiness and concerns.

### Deployment Status

Deployment configuration and concerns.

### Smoke Test

What was tested.

### Critical Issues

Issues that block deployment.

### Remaining Issues

Non-blocking issues.

### Recommendation

Choose one:

* Ready for production
* Ready with minor issues
* Not ready for production

Keep the report concise and factual.
