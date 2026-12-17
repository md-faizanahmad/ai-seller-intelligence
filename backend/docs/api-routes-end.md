# Backend API Endpoints

## 1. Authentication Module

| Method | Endpoint         | Action   | Role          | Description                          |
| ------ | ---------------- | -------- | ------------- | ------------------------------------ |
| POST   | `/auth/register` | Register | Public        | Create a new seller account          |
| POST   | `/auth/login`    | Login    | Public        | Authenticate seller and generate JWT |
| GET    | `/auth/profile`  | View     | Authenticated | Get logged-in seller profile         |

## 2. Products Module

| Method | Endpoint             | Action   | Role          | Description            |
| ------ | -------------------- | -------- | ------------- | ---------------------- |
| POST   | `/products`          | Add      | Authenticated | Create a new product   |
| GET    | `/products`          | View All | Authenticated | Get seller's products  |
| GET    | `/products/:id`      | View One | Authenticated | Get product details    |
| PATCH  | `/products/:id`      | Edit     | Authenticated | Update product details |
| DELETE | `/products/:id`      | Delete   | Authenticated | Delete a product       |
| POST   | `/products/:id/skus` | Add SKU  | Authenticated | Add a SKU to a product |

## 3. Marketplaces Module

| Method | Endpoint                     | Action   | Role          | Description                               |
| ------ | ---------------------------- | -------- | ------------- | ----------------------------------------- |
| POST   | `/marketplaces/listings`     | Add      | Authenticated | Create a marketplace listing              |
| GET    | `/marketplaces/listings`     | View All | Authenticated | Get seller's marketplace listings         |
| GET    | `/marketplaces/listings/:id` | View One | Authenticated | Get listing details                       |
| PATCH  | `/marketplaces/listings/:id` | Edit     | Authenticated | Update listing details                    |
| DELETE | `/marketplaces/listings/:id` | Delete   | Authenticated | Delete a listing if it has no order items |

## 4. Orders Module

| Method | Endpoint      | Action   | Role          | Description                                     |
| ------ | ------------- | -------- | ------------- | ----------------------------------------------- |
| POST   | `/orders`     | Add      | Authenticated | Create an order with order items                |
| GET    | `/orders`     | View All | Authenticated | Get seller's orders with filters and pagination |
| GET    | `/orders/:id` | View One | Authenticated | Get order details and items                     |
| PATCH  | `/orders/:id` | Edit     | Authenticated | Update order status, date or total amount       |
| DELETE | `/orders/:id` | Delete   | Authenticated | Delete an order only if it has no items         |

## 5. Expenses Module

| Method | Endpoint        | Action   | Role          | Description                                      |
| ------ | --------------- | -------- | ------------- | ------------------------------------------------ |
| POST   | `/expenses`     | Add      | Authenticated | Record an expense against a SKU                  |
| GET    | `/expenses`     | View All | Authenticated | Get seller's expenses                            |
| GET    | `/expenses/:id` | View One | Authenticated | Get expense details                              |
| PATCH  | `/expenses/:id` | Edit     | Authenticated | Update expense type, amount, description or date |
| DELETE | `/expenses/:id` | Delete   | Authenticated | Delete an expense record                         |

## 6. Inventory Module

| Method | Endpoint               | Action         | Role          | Description                                    |
| ------ | ---------------------- | -------------- | ------------- | ---------------------------------------------- |
| POST   | `/inventory`           | Add            | Authenticated | Create inventory for a SKU                     |
| GET    | `/inventory`           | View All       | Authenticated | Get seller's inventory records                 |
| GET    | `/inventory/low-stock` | View Low Stock | Authenticated | Find inventory at or below its stock threshold |
| GET    | `/inventory/:id`       | View One       | Authenticated | Get inventory details                          |
| PATCH  | `/inventory/:id`       | Edit           | Authenticated | Update stock quantity or low-stock threshold   |
| DELETE | `/inventory/:id`       | Delete         | Authenticated | Delete an inventory record                     |

## 7. Analytics Module

| Method | Endpoint                             | Action                       | Role                 | Description                                                                                |
| ------ | ------------------------------------ | ---------------------------- | -------------------- | ------------------------------------------------------------------------------------------ |
| GET    | `/analytics/overview`                | View Overview                | Authenticated Seller | Get dashboard KPIs: sales, orders, units sold, order statuses, expenses and profitability. |
| GET    | `/analytics/sales-trends`            | View Sales Trends            | Authenticated Seller | Get delivered order records and revenue within the selected period.                        |
| GET    | `/analytics/order-status`            | View Order Status            | Authenticated Seller | Get order counts grouped by status.                                                        |
| GET    | `/analytics/marketplace-performance` | View Marketplace Performance | Authenticated Seller | Get delivered order counts and revenue grouped by marketplace.                             |
| GET    | `/analytics/top-products`            | View Top Products            | Authenticated Seller | Get top-performing products ranked by revenue.                                             |
| GET    | `/analytics/expenses`                | View Expense Analytics       | Authenticated Seller | Get expense totals and record counts grouped by expense type.                              |
| GET    | `/analytics/profit-trends`           | View Profit Trends           | Authenticated Seller | Get daily revenue, product cost, expenses and net profit trends.                           |

### Query Parameters

All analytics endpoints support the `period` query parameter.

| Value   | Description            |
| ------- | ---------------------- |
| `today` | Current day            |
| `7d`    | Last 7 days            |
| `30d`   | Last 30 days (default) |
| `month` | Current month          |
| `year`  | Current year           |
| `all`   | All available records  |

**Example:**

```http
GET /analytics/overview?period=30d
```

### Analytics Notes

- All endpoints require JWT authentication.
- Analytics are scoped to the authenticated seller.
- Revenue is currently calculated from delivered orders.
- Product cost uses the SKU's current cost price.
- Profit trends include revenue, product cost, expenses and net profit.
- Analytics are calculated from imported and manually managed business data.
- Analytics endpoints are read-only; they do not create or modify business records.

**Important:**

- Sales trends currently return individual delivered order records, not aggregated daily totals.
- Order status, marketplace performance and expense analytics currently return grouped Prisma results.
- Response shapes may be refined when the API response contract is finalized.

---

### 8. Report Imports

| Module         | Method | Endpoint                      | Action         | Role                 | Description                                      |
| -------------- | ------ | ----------------------------- | -------------- | -------------------- | ------------------------------------------------ |
| Report Imports | POST   | `/report-imports/upload`      | Upload Report  | Authenticated Seller | Upload and process a CSV or Excel report.        |
| Report Imports | GET    | `/report-imports`             | List Reports   | Authenticated Seller | Get the seller's uploaded reports.               |
| Report Imports | GET    | `/report-imports/:id`         | Get Report     | Authenticated Seller | Get report import details and processing status. |
| Report Imports | GET    | `/report-imports/:id/preview` | Preview Report | Authenticated Seller | Preview parsed report data.                      |
| Report Imports | DELETE | `/report-imports/:id`         | Delete Report  | Authenticated Seller | Delete the report and its stored file.           |

**Upload Details**

- Content-Type: `multipart/form-data`
- Authentication: JWT Bearer Token
- File field: `file` (required)
- Marketplace field: `marketplace` (required: `AMAZON`, `FLIPKART`, `MEESHO`)
- Report type field: `reportType` (optional)
- Supported formats: `.csv`, `.xls`, `.xlsx`
- Maximum file size: 10 MB
- Storage: Local filesystem (`uploads/reports/`)

**Import Status**

- `PENDING` — Waiting for processing.
- `PROCESSING` — File is being processed.
- `COMPLETED` — File was successfully processed and imported.
- `FAILED` — File processing or importing failed.

**Supported Import Operations**

| Report Category | Amazon    | Flipkart  | Meesho    |
| --------------- | --------- | --------- | --------- |
| Order Reports   | Supported | Supported | Supported |
| Expense Reports | Supported | Supported | Supported |

**Import Workflow**

1. Seller uploads a CSV or Excel report.
2. The system validates the file and required columns.
3. Marketplace-specific mappers normalize the report data.
4. Order reports are grouped and imported into Orders.
5. Expense reports are normalized and imported into Expenses.
6. The system records the import result and processing status.

**Current Scope**

- Order importing is implemented.
- Expense importing is implemented.
- Marketplace-specific parsers, validators, and mappers are implemented.
- Product and SKU creation from uploaded reports is not yet implemented.
- Inventory importing and automatic stock synchronization are not yet implemented.
- Profitability and dashboard analytics will be calculated separately using imported business data.

**Important:** Importing orders and expenses does not automatically mean that every report format or every possible marketplace export is supported. Supported column formats depend on the marketplace-specific validators and mappers.

## Access Control

| Role / Access          | Description                                                                    |
| ---------------------- | ------------------------------------------------------------------------------ |
| Public                 | No authentication required                                                     |
| Authenticated          | Requires a valid JWT Bearer token                                              |
| Seller Resource Access | Authenticated sellers can access only resources belonging to their own account |

**Authorization header for protected endpoints:**

`Authorization: Bearer <JWT_TOKEN>`

## Implementation Notes

- Authentication uses JWT.
- Product, SKU, marketplace listing, order, expense and inventory operations are scoped to the authenticated seller.
- No separate Admin, Manager or Staff role system has been implemented.
- Only endpoints implemented in the backend are documented here.
- Planned modules and endpoints are intentionally excluded.
