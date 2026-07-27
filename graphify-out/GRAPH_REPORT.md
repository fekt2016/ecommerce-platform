# Graph Report - .  (2026-07-26)

## Corpus Check
- Corpus is ~42,730 words - fits in a single context window. You may not need a graph.

## Summary
- 751 nodes · 1161 edges · 46 communities (42 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Admin & Orders UI
- Backend Dependencies
- Category Management
- Design Principles & Rules
- Frontend Dependencies
- Dev Dependencies
- Backend TypeScript Config
- Landing Page
- Admin Products UI
- Products Listing
- Delivery Zone Management
- Frontend TypeScript Config
- Checkout Form UI
- Admin Delivery Zones
- Admin Orders
- Home Page Hero
- Admin Settings
- Cart Page
- Order Detail
- Order Controller
- Register Page
- Order Success Page
- Cart Controller
- Admin Controller
- Auth Controller
- Root Layout & Providers
- App & Database Config
- Login & Edit Product
- Root Package
- New Product Form
- Paystack Payment
- Order Model
- Product Model
- Login Form
- Admin Customers
- Admin Dashboard
- Register Form
- Cart & Checkout Hooks
- Products Hooks
- Footer
- Shared Types
- Button UI
- Card UI
- Next.js Config
- Styled Components Types
- Fix Node

## God Nodes (most connected - your core abstractions)
1. `api()` - 46 edges
2. `Reusable Single-Vendor E-Commerce Platform` - 18 edges
3. `compilerOptions` - 16 edges
4. `compilerOptions` - 14 edges
5. `Container` - 13 edges
6. `AppError` - 11 edges
7. `useUser()` - 10 edges
8. `protect()` - 9 edges
9. `config` - 8 edges
10. `useCart()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Backend Is Source of Truth` --semantically_similar_to--> `Never Trust the Frontend`  [INFERRED] [semantically similar]
  PROJECT_SPEC.md → AGENTS.md
- `Cloudinary Image Management` --conceptually_related_to--> `Reusable Single-Vendor E-Commerce Platform`  [EXTRACTED]
  .opencode/skills/cloudinary-media/SKILL.md → PROJECT_SPEC.md
- `Never Trust the Frontend` --rationale_for--> `Reusable Single-Vendor E-Commerce Platform`  [EXTRACTED]
  AGENTS.md → PROJECT_SPEC.md
- `Cash on Delivery` --conceptually_related_to--> `Ghana E-Commerce Skill`  [INFERRED]
  PROJECT_SPEC.md → .opencode/skills/ghana-ecommerce/SKILL.md
- `Cash on Delivery` --conceptually_related_to--> `Paystack Payment Verification Flow`  [INFERRED]
  PROJECT_SPEC.md → .opencode/skills/paystack-payments/SKILL.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Agent Team** — opencode_agents_architect_ecommerce_architect, opencode_agents_backend_engineer_backend_engineer, opencode_agents_frontend_engineer_frontend_engineer, opencode_agents_qa_engineer_qa_engineer, opencode_agents_security_reviewer_security_reviewer [EXTRACTED 1.00]
- **Skill Library** — opencode_skills_cloudinary_media_skill_cloudinary_media, opencode_skills_ecommerce_architecture_skill_ecommerce_architecture, opencode_skills_ecommerce_checkout_skill_ecommerce_checkout, opencode_skills_ghana_ecommerce_skill_ghana_ecommerce, opencode_skills_paystack_payments_skill_paystack_payments, opencode_skills_production_readiness_skill_production_readiness, opencode_skills_visual_qa_skill_visual_qa [EXTRACTED 1.00]

## Communities (46 total, 4 thin omitted)

### Community 0 - "Admin & Orders UI"
Cohesion: 0.05
Nodes (42): AdminContainer, AdminLayout(), LoadingText, Main, ClearButton, Details, Empty, List (+34 more)

### Community 1 - "Backend Dependencies"
Cohesion: 0.05
Nodes (37): dependencies, bcryptjs, cloudinary, cookie-parser, cors, dotenv, express, express-rate-limit (+29 more)

### Community 2 - "Category Management"
Cohesion: 0.11
Nodes (25): createCategory(), deleteCategory(), getAllCategories(), getCategories(), updateCategory(), createProduct(), deleteProduct(), deleteProductImage() (+17 more)

### Community 3 - "Design Principles & Rules"
Cohesion: 0.11
Nodes (32): OpenCode Engineering Rules, API v1 Versioning, Backend Is Source of Truth, Cash on Delivery, Category-Agnostic Product Design, Cloudinary Image Management, Delivery Zone Configuration, Frontend Design System (+24 more)

### Community 4 - "Frontend Dependencies"
Cohesion: 0.07
Nodes (29): dependencies, next, react, react-dom, styled-components, @tanstack/react-query, devDependencies, @types/node (+21 more)

### Community 5 - "Dev Dependencies"
Cohesion: 0.07
Nodes (27): devDependencies, eslint, tsx, @types/bcryptjs, @types/cookie-parser, @types/cors, @types/express, @types/jsonwebtoken (+19 more)

### Community 6 - "Backend TypeScript Config"
Cohesion: 0.07
Nodes (26): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+18 more)

### Community 7 - "Landing Page"
Cohesion: 0.08
Nodes (25): Brand, Description, ImageSection, InfoSection, Layout, LoadingText, MainImage, OriginalPrice (+17 more)

### Community 8 - "Admin Products UI"
Cohesion: 0.10
Nodes (23): Actions, AdminProductsPage(), Empty, Field, Form, generateSku(), Header, Label (+15 more)

### Community 9 - "Products Listing"
Cohesion: 0.08
Nodes (23): EmptyText, Filters, Grid, ImageWrapper, Info, LoadingText, OriginalPrice, PageButton (+15 more)

### Community 10 - "Delivery Zone Management"
Cohesion: 0.13
Nodes (16): createDeliveryZone(), deleteDeliveryZone(), getAllDeliveryZones(), getDeliveryZones(), updateDeliveryZone(), getStoreSettings(), updateStoreSettings(), adminOnly() (+8 more)

### Community 11 - "Frontend TypeScript Config"
Cohesion: 0.10
Nodes (20): compilerOptions, declaration, declarationMap, esModuleInterop, forceConsistentCasingInFileNames, lib, module, outDir (+12 more)

### Community 12 - "Checkout Form UI"
Cohesion: 0.10
Nodes (20): Empty, Field, Form, InfoBox, Label, Radio, RadioLabel, RadioRow (+12 more)

### Community 13 - "Admin Delivery Zones"
Cohesion: 0.13
Nodes (18): Actions, AdminDeliveryZonesPage(), Empty, Field, Form, Header, Label, Row (+10 more)

### Community 14 - "Admin Orders"
Cohesion: 0.14
Nodes (17): Actions, AdminOrdersPage(), Badge, Empty, statusColors, Table, Td, Th (+9 more)

### Community 15 - "Home Page Hero"
Cohesion: 0.11
Nodes (18): Grid, Hero, HeroContent, HeroText, HeroTitle, HomePage(), LoadingText, OriginalPrice (+10 more)

### Community 16 - "Admin Settings"
Cohesion: 0.12
Nodes (17): AdminSettingsPage(), Checkbox, CheckRow, Empty, Error, Field, Form, Label (+9 more)

### Community 17 - "Cart Page"
Cohesion: 0.11
Nodes (17): Empty, Item, ItemImage, ItemInfo, ItemName, ItemPrice, Items, ItemTotal (+9 more)

### Community 18 - "Order Detail"
Cohesion: 0.11
Nodes (17): DateText, Header, InfoGrid, Loading, PaymentInfo, Pill, Row, Section (+9 more)

### Community 19 - "Order Controller"
Cohesion: 0.21
Nodes (10): createOrder(), generateOrderNumber(), getOrderById(), getOrders(), getOrdersByGuestId(), AuthRequest, optionalAuth(), AppError (+2 more)

### Community 20 - "Register Page"
Cohesion: 0.12
Nodes (16): ButtonRow, Checkbox, CheckRow, Empty, Field, Form, ImageActions, ImageCard (+8 more)

### Community 21 - "Order Success Page"
Cohesion: 0.13
Nodes (15): Buttons, getGuestIdCookie(), GuestIdValue, Icon, IdRow, Loading, OrderSuccessContent(), SaveBox (+7 more)

### Community 22 - "Cart Controller"
Cohesion: 0.23
Nodes (13): addToCart(), clearCart(), generateGuestId(), getCart(), getOrCreateSessionId(), guestSignOut(), removeFromCart(), updateCartItem() (+5 more)

### Community 23 - "Admin Controller"
Cohesion: 0.23
Nodes (10): getAdminOrderById(), getAdminOrders(), getAdminProducts(), getCustomerById(), getCustomers(), getDashboard(), promoteToAdmin(), updateOrderStatus() (+2 more)

### Community 24 - "Auth Controller"
Cohesion: 0.26
Nodes (12): changePassword(), getMe(), login(), logout(), mergeGuestCart(), register(), sendTokenResponse(), signToken() (+4 more)

### Community 25 - "Root Layout & Providers"
Cohesion: 0.19
Nodes (8): metadata, Providers(), Footer(), GlobalStyles, StyledComponentsRegistry(), Theme, DefaultTheme, styled-components

### Community 26 - "App & Database Config"
Cohesion: 0.24
Nodes (9): app, connectDatabase(), config, notFound(), router, router, router, router (+1 more)

### Community 27 - "Login & Edit Product"
Cohesion: 0.27
Nodes (9): EditProductPage(), LoginPage(), useAdminProduct(), useChangePassword(), useLogin(), useLogout(), useRegister(), api() (+1 more)

### Community 28 - "Root Package"
Cohesion: 0.17
Nodes (11): name, private, scripts, build, dev, lint, typecheck, version (+3 more)

### Community 29 - "New Product Form"
Cohesion: 0.18
Nodes (8): ButtonRow, Field, Form, Label, Row, Textarea, Title, InputProps

### Community 30 - "Paystack Payment"
Cohesion: 0.31
Nodes (8): handleWebhook(), initializePayment(), paystackGet(), paystackPost(), verifyPayment(), protect(), Product, router

### Community 31 - "Order Model"
Cohesion: 0.20
Nodes (9): customerInformationSchema, ICustomerInformation, IOrder, IOrderItem, IShippingAddress, Order, orderItemSchema, orderSchema (+1 more)

### Community 32 - "Product Model"
Cohesion: 0.20
Nodes (9): IProduct, IProductImage, IProductSpecification, IProductVariant, productImageSchema, productSchema, productSpecificationSchema, productVariantOptionSchema (+1 more)

### Community 33 - "Login Form"
Cohesion: 0.20
Nodes (9): Error, Field, FooterText, Form, Label, Link, RegisterPage(), Title (+1 more)

### Community 34 - "Admin Customers"
Cohesion: 0.25
Nodes (8): AdminCustomersPage(), Empty, Table, Td, Th, Title, Tr, useAdminCustomers()

### Community 35 - "Admin Dashboard"
Cohesion: 0.25
Nodes (8): AdminDashboardPage(), Card, CardLabel, CardValue, Empty, Grid, Title, useAdminDashboard()

### Community 36 - "Register Form"
Cohesion: 0.22
Nodes (8): Error, Field, FooterText, Form, Label, Link, Title, Wrapper

### Community 37 - "Cart & Checkout Hooks"
Cohesion: 0.32
Nodes (7): CartPage(), CheckoutPage(), useCart(), useClearCart(), useRemoveCartItem(), useUpdateCartItem(), Cart

### Community 38 - "Products Hooks"
Cohesion: 0.32
Nodes (7): ProductsPage(), ProductFilters, ProductsResponse, useCategories(), useProducts(), Category, Product

### Community 39 - "Footer"
Cohesion: 0.50
Nodes (3): Content, StyledFooter, Container

### Community 40 - "Shared Types"
Cohesion: 0.40
Nodes (4): ApiResponse, CartItem, DeliveryZone, StoreSettings

### Community 41 - "Button UI"
Cohesion: 0.50
Nodes (3): ButtonProps, sizes, variants

## Knowledge Gaps
- **417 isolated node(s):** `name`, `version`, `private`, `dev`, `build` (+412 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `api()` connect `Login & Edit Product` to `Admin & Orders UI`, `Admin Customers`, `Admin Dashboard`, `Register Form`, `Cart & Checkout Hooks`, `Products Hooks`, `Landing Page`, `Admin Products UI`, `Checkout Form UI`, `Admin Delivery Zones`, `Admin Orders`, `Home Page Hero`, `Admin Settings`, `Register Page`, `Order Success Page`, `New Product Form`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `Container` connect `Footer` to `Admin & Orders UI`, `Login Form`, `Register Form`, `Landing Page`, `Products Listing`, `Checkout Form UI`, `Home Page Hero`, `Cart Page`, `Order Detail`, `Order Success Page`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Why does `useUser()` connect `Admin & Orders UI` to `Login & Edit Product`, `Order Success Page`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _417 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin & Orders UI` be split into smaller, more focused modules?**
  _Cohesion score 0.05087881591119334 - nodes in this community are weakly interconnected._
- **Should `Backend Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Should `Category Management` be split into smaller, more focused modules?**
  _Cohesion score 0.10695187165775401 - nodes in this community are weakly interconnected._