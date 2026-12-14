# Database Schema & Backend Modules

## 1. Database Models

| Model              | Purpose                                                   |
| ------------------ | --------------------------------------------------------- |
| User               | Seller account and authentication details                 |
| Product            | Core product information                                  |
| SKU                | Seller's internal inventory identifier                    |
| MarketplaceListing | Product listing on Amazon, Flipkart, or Meesho            |
| Order              | Marketplace order information                             |
| OrderItem          | Individual products within an order                       |
| Expense            | Product-related expenses and marketplace charges          |
| ReportImport       | Uploaded marketplace reports and import processing status |

## 2. Database Enums

| Enum          | Values / Purpose                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------- |
| Marketplace   | AMAZON, FLIPKART, MEESHO                                                                          |
| ListingStatus | ACTIVE, INACTIVE, DRAFT                                                                           |
| OrderStatus   | PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED, RETURN_REQUESTED, RETURNED, RTO_INITIATED, RTO |
| ExpenseType   | MARKETPLACE_FEE, SHIPPING, PACKAGING, ADVERTISING, STORAGE, RETURN_FEE, RTO_FEE, REFUND, OTHER    |
| ImportStatus  | PENDING, PROCESSING, COMPLETED, FAILED                                                            |

## 3. Database Relationships

- User → Products (one-to-many)
- User → Orders (one-to-many)
- User → ReportImports (one-to-many)
- Product → SKUs (one-to-many)
- SKU → MarketplaceListings (one-to-many)
- SKU → Expenses (one-to-many)
- MarketplaceListing → OrderItems (one-to-many)
- Order → OrderItems (one-to-many)

### Product and Marketplace Structure

One product can have multiple internal SKUs.

One internal SKU can have listings on multiple marketplaces.

Example:

Product: Cotton T-Shirt

- Internal SKU: TSHIRT-BLK-M
  - Amazon listing
  - Flipkart listing
  - Meesho listing

Each marketplace listing can have its own seller SKU, listing identifier, and selling price.

## 4. Planned Backend Modules

| Module              | Responsibility                                     |
| ------------------- | -------------------------------------------------- |
| AuthModule          | Registration, login, authentication, authorization |
| UsersModule         | Seller profile and account management              |
| ProductsModule      | Product CRUD operations                            |
| SKUsModule          | Internal SKU and inventory identifiers             |
| MarketplacesModule  | Marketplace configuration and listings             |
| OrdersModule        | Order management and order items                   |
| ExpensesModule      | Marketplace fees and operational expenses          |
| ImportsModule       | CSV/Excel upload and report processing             |
| ReturnsModule       | Customer returns, refunds, and RTO tracking        |
| InventoryModule     | Stock tracking and inventory management            |
| AnalyticsModule     | Sales, revenue, and performance analytics          |
| ProfitabilityModule | Deterministic SKU-level profit calculations        |
| ForecastingModule   | Sales and inventory forecasting                    |
| AIChatModule        | AI assistant grounded in verified platform data    |
| HealthModule        | API and database health checks                     |
| PrismaModule        | Database client and connection management          |

## 5. Planned Backend Architecture

- Framework: NestJS
- Language: TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Validation: class-validator, class-transformer, Joi
- Authentication: JWT
- Background Jobs: Redis + BullMQ (planned)
- AI Integration: OpenAI / Gemini (planned)
- File Processing: CSV and Excel (planned)

## 6. Important Business Rules

1. A seller can manage multiple products and SKUs.
2. A product can be listed on multiple marketplaces.
3. Marketplace-specific seller SKU identifiers must be stored separately.
4. Selling price can differ between marketplaces.
5. Orders must retain their marketplace identity.
6. Profitability calculations must use verified sales, costs, fees, returns, and adjustments.
7. AI must not independently calculate or invent financial figures.
8. All seller-owned data must be protected by user-level authorization.

## 7. Implementation Status

- [ ] Database schema finalized
- [ ] Prisma validation
- [ ] Prisma client generation
- [ ] Initial database migration
- [ ] PrismaModule
- [ ] HealthModule
- [ ] AuthModule
- [ ] ProductsModule
- [ ] SKUsModule
- [ ] MarketplacesModule
- [ ] OrdersModule
- [ ] ExpensesModule
- [ ] ImportsModule
- [ ] ReturnsModule
- [ ] InventoryModule
- [ ] AnalyticsModule
- [ ] ProfitabilityModule
- [ ] ForecastingModule
- [ ] AIChatModule

_Status should be updated as implementation progresses._
