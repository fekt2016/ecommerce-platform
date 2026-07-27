```
.
├── .env
├── .env.example
├── .gitignore
├── AGENTS.md
├── PROJECT_SPEC.md
├── package.json
├── package-lock.json
├── review.md
├── backend
│   ├── package.json
│   ├── tsconfig.json
│   └── src
│       ├── app.ts
│       ├── seed.ts
│       ├── server.ts
│       ├── config
│       │   ├── database.ts
│       │   └── index.ts
│       ├── controllers
│       │   ├── adminController.ts
│       │   ├── authController.ts
│       │   ├── cartController.ts
│       │   ├── categoryController.ts
│       │   ├── deliveryZoneController.ts
│       │   ├── orderController.ts
│       │   ├── paymentController.ts
│       │   ├── productController.ts
│       │   └── storeSettingsController.ts
│       ├── middleware
│       │   ├── auth.ts
│       │   ├── errorHandler.ts
│       │   └── notFound.ts
│       ├── models
│       │   ├── Cart.ts
│       │   ├── Category.ts
│       │   ├── DeliveryZone.ts
│       │   ├── Order.ts
│       │   ├── Product.ts
│       │   ├── StoreSettings.ts
│       │   └── User.ts
│       ├── routes
│       │   ├── admin.ts
│       │   ├── auth.ts
│       │   ├── cart.ts
│       │   ├── categories.ts
│       │   ├── deliveryZones.ts
│       │   ├── orders.ts
│       │   ├── payments.ts
│       │   ├── products.ts
│       │   └── storeSettings.ts
│       ├── services
│       │   └── cloudinary.ts
│       ├── types
│       ├── utils
│       │   └── validation.ts
│       └── validators
│           ├── auth.ts
│           ├── category.ts
│           └── product.ts
├── frontend
│   ├── DESIGN_SKILL.md
│   ├── next-env.d.ts
│   ├── next.config.js
│   ├── package.json
│   ├── tsconfig.json
│   ├── app
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── providers.tsx
│   │   ├── admin
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── customers
│   │   │   │   └── page.tsx
│   │   │   ├── delivery-zones
│   │   │   │   └── page.tsx
│   │   │   ├── orders
│   │   │   │   └── page.tsx
│   │   │   ├── products
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [id]
│   │   │   │       └── edit
│   │   │   │           └── page.tsx
│   │   │   └── settings
│   │   │       └── page.tsx
│   │   ├── cart
│   │   │   └── page.tsx
│   │   ├── checkout
│   │   │   └── page.tsx
│   │   ├── login
│   │   │   └── page.tsx
│   │   ├── order-success
│   │   │   └── page.tsx
│   │   ├── orders
│   │   │   ├── page.tsx
│   │   │   └── [id]
│   │   │       └── page.tsx
│   │   ├── products
│   │   │   ├── page.tsx
│   │   │   └── [slug]
│   │   │       └── page.tsx
│   │   └── register
│   │       └── page.tsx
│   ├── components
│   │   ├── admin
│   │   │   └── Sidebar.tsx
│   │   ├── cart
│   │   ├── checkout
│   │   ├── layout
│   │   │   ├── Footer.tsx
│   │   │   └── Header.tsx
│   │   ├── orders
│   │   ├── products
│   │   └── ui
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Container.tsx
│   │       └── Input.tsx
│   ├── hooks
│   │   ├── useAdmin.ts
│   │   ├── useAuth.ts
│   │   ├── useCart.ts
│   │   ├── useOrders.ts
│   │   ├── useProducts.ts
│   │   └── useUser.ts
│   ├── lib
│   │   ├── api.ts
│   │   └── token.ts
│   ├── stores
│   ├── styles
│   │   ├── GlobalStyles.ts
│   │   ├── StyledComponentsRegistry.tsx
│   │   └── theme.ts
│   ├── types
│   │   ├── index.ts
│   │   └── styled.d.ts
│   └── utils
```
