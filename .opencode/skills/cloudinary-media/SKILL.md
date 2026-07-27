---

name: cloudinary-media
description: Guidance for secure product image uploads, Cloudinary asset management, image metadata, replacement, deletion, optimization, and frontend delivery.
----------------------------------------------------------------------------------------------------------------------------------------------------------------

# Cloudinary Media Skill

Use this skill whenever implementing or modifying:

* Product image uploads
* Product image replacement
* Product image deletion
* Cloudinary integration
* Image metadata
* Image optimization
* Image delivery
* Admin media management

This skill supplements:

* `AGENTS.md`
* `PROJECT_SPEC.md`
* `backend-engineer.md`
* `security-reviewer.md`
* `ecommerce-architecture`

Global project rules always take precedence.

---

# Core Principle

Product images are stored in Cloudinary.

MongoDB stores image metadata.

The preferred architecture is:

```text
Admin Upload
    ↓
Backend Authorization
    ↓
Backend Validation
    ↓
Cloudinary Upload
    ↓
Cloudinary Asset
    ↓
MongoDB Image Metadata
    ↓
Frontend Image URL
```

Do not store image binary data in MongoDB.

---

# Image Data Model

Product image metadata should include, where appropriate:

```text
url
publicId
altText
sortOrder
```

Example conceptual structure:

```text
images: [
  {
    url: string,
    publicId: string,
    altText: string,
    sortOrder: number
  }
]
```

Follow the existing project schema and naming conventions.

Do not create a duplicate image representation unnecessarily.

---

# Upload Authorization

Only authorized users should be able to upload product images.

Verify:

* Authentication
* Admin role
* Appropriate product permissions

Do not rely on frontend admin UI visibility.

A user must not be able to upload media simply by directly calling the upload API.

---

# File Validation

Validate uploads before sending them to Cloudinary.

Check:

* File type
* File size
* Upload limits

Reject files that do not meet project requirements.

Do not trust only the filename extension.

Use the existing upload validation approach where possible.

---

# Cloudinary Credentials

Never expose:

* Cloudinary API secret
* Private credentials
* Server-side signing secrets

Cloudinary credentials must remain on the backend.

Do not place private credentials in frontend environment variables.

---

# Upload Flow

The preferred upload flow is:

```text
1. Admin selects image
2. Frontend sends image to backend
3. Backend authenticates request
4. Backend validates authorization
5. Backend validates file
6. Backend uploads to Cloudinary
7. Cloudinary returns asset information
8. Backend stores image metadata
9. Backend returns safe image data
```

The exact implementation may differ if the project uses a secure signed-upload architecture.

Do not introduce a second upload architecture unnecessarily.

---

# Product Image Association

When uploading an image for a product:

1. Confirm the product exists.
2. Confirm the admin has permission.
3. Upload the asset.
4. Store the Cloudinary public ID.
5. Store the secure URL.
6. Store alt text where supported.
7. Store sort order where supported.
8. Associate the image with the correct product.

Do not allow images to be silently associated with the wrong product.

---

# Image Ordering

If product images support ordering:

```text
sortOrder: 0
sortOrder: 1
sortOrder: 2
```

The frontend should display images according to the backend-provided order.

When reordering images:

* Validate the product.
* Validate the image belongs to the product.
* Update only the intended image metadata.
* Avoid accidentally modifying unrelated images.

---

# Image Replacement

When replacing an image:

1. Confirm the existing image belongs to the product.
2. Upload the new image.
3. Store the new metadata.
4. Consider deleting the old Cloudinary asset.
5. Ensure the database does not retain an invalid reference.

Avoid deleting the old asset before the new upload succeeds.

Preferred sequence:

```text
Old Image
    ↓
Upload New Image
    ↓
Save New Metadata
    ↓
Delete Old Asset Where Appropriate
```

If the new upload fails, the old image should remain usable.

---

# Image Deletion

When deleting an image:

1. Authenticate the request.
2. Verify authorization.
3. Confirm the image belongs to the product.
4. Remove or update the database metadata.
5. Consider deleting the corresponding Cloudinary asset.

Avoid leaving unnecessary orphaned assets where practical.

If Cloudinary deletion fails after the database update:

* Log the failure safely.
* Do not expose internal Cloudinary details to the customer.
* Consider a retry or cleanup strategy if the project supports one.

---

# Cloudinary Public IDs

Store the Cloudinary public ID when the project needs to:

* Delete an asset
* Replace an asset
* Manage media later

Do not attempt to reconstruct public IDs unreliably from URLs.

---

# Image Delivery

Use Cloudinary delivery URLs appropriately.

Where supported, optimize:

* Image dimensions
* Format
* Quality
* Responsive delivery

Do not unnecessarily serve huge original images to small mobile displays.

Follow the existing frontend image strategy.

---

# Frontend Image Behaviour

The frontend should handle:

* Loading states
* Broken images
* Missing images
* Product galleries
* Mobile image layouts
* Desktop image layouts

Use appropriate alt text.

Do not assume every product has at least one image.

---

# Accessibility

Product images should have meaningful alt text where possible.

Avoid:

```text
alt="image"
```

Prefer descriptive text related to the product.

For decorative images, follow the project's accessibility conventions.

---

# Security

Review for:

* Unauthorized uploads
* Excessive file sizes
* Dangerous file types
* Credential exposure
* Unauthorized asset deletion
* Cross-product image manipulation

A user must not be able to modify or delete another product's media without authorization.

---

# Database Consistency

Avoid inconsistent states such as:

```text
MongoDB:
Image exists

Cloudinary:
Asset does not exist
```

or:

```text
MongoDB:
Image removed

Cloudinary:
Unnecessary asset remains forever
```

Perfect consistency may not always be possible during external service failures.

Design for safe recovery where appropriate.

---

# Error Handling

Handle:

* Invalid file
* File too large
* Cloudinary upload failure
* Cloudinary deletion failure
* Missing product
* Missing image
* Unauthorized request
* Invalid image metadata

Return user-safe errors.

Do not expose:

* API secrets
* Internal stack traces
* Cloudinary private configuration

---

# Testing Requirements

Test:

## Upload

* Authorized upload
* Unauthorized upload
* Invalid file type
* Oversized file
* Successful Cloudinary upload

## Association

* Correct product
* Missing product
* Incorrect product reference

## Replacement

* Successful replacement
* Failed new upload
* Old asset cleanup

## Deletion

* Authorized deletion
* Unauthorized deletion
* Missing image
* Cloudinary deletion failure

## Security

* User attempts to access another product's image
* User attempts to delete another product's image
* User attempts to upload unsupported files
* User attempts to bypass authorization

---

# Completion Criteria

A media feature is not complete until:

* Upload authorization is enforced.
* File validation exists.
* Cloudinary credentials remain private.
* MongoDB stores metadata rather than image binaries.
* Public IDs are stored where needed.
* Replacement behaviour is safe.
* Deletion behaviour is considered.
* Image ordering works where required.
* Frontend images have appropriate loading and error states.
* Relevant tests pass.
* Security checks pass.
