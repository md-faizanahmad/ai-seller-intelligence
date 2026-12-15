# API Routes & Testing Guide

**Project:** AI Seller Intelligence Platform  
**Backend:** NestJS  
**Base URL:** `http://localhost:3001`  
**Authentication:** JWT Bearer Token  
**Content-Type:** `application/json`

---

## 1. API Overview

| Module       | Method | Endpoint                                    | Authentication |
| ------------ | ------ | ------------------------------------------- | -------------- |
| Auth         | POST   | `/auth/register`                            | No             |
| Auth         | POST   | `/auth/login`                               | No             |
| Auth         | GET    | `/auth/profile`                             | Yes            |
| Products     | POST   | `/products`                                 | Yes            |
| Products     | GET    | `/products`                                 | Yes            |
| Products     | GET    | `/products/:id`                             | Yes            |
| Products     | PATCH  | `/products/:id`                             | Yes            |
| Products     | DELETE | `/products/:id`                             | Yes            |
| SKUs         | POST   | `/products/:id/skus`                        | Yes            |
| Marketplaces | POST   | `/marketplaces/listings`                    | Yes            |
| Marketplaces | GET    | `/marketplaces/listings`                    | Yes            |
| Marketplaces | GET    | `/marketplaces/listings?marketplace=AMAZON` | Yes            |
| Marketplaces | GET    | `/marketplaces/listings/:id`                | Yes            |
| Marketplaces | PATCH  | `/marketplaces/listings/:id`                | Yes            |
| Marketplaces | DELETE | `/marketplaces/listings/:id`                | Yes            |

**Note:** These endpoints assume no global `/api` prefix is configured in `main.ts`.

---

# 2. Authentication Module

## 2.1 Register User

**POST** `/auth/register`

Authentication: Not required.

Request body:

```json
{
  "name": "Test Seller",
  "email": "seller@example.com",
  "password": "Seller@12345"
}
```

Expected behavior:

- Creates a new user.
- Hashes the password using bcrypt.
- Returns user information and an access token.
- Does not expose the password hash.

Expected status: `201 Created`

## 2.2 Login

**POST** `/auth/login`

Authentication: Not required.

Request body:

```json
{
  "email": "seller@example.com",
  "password": "Seller@12345"
}
```

Expected behavior:

- Validates user credentials.
- Returns an access token.
- Returns sanitized user information.

Expected status: `200 OK`

Save the returned `accessToken` for authenticated requests.

## 2.3 Get Authenticated User Profile

**GET** `/auth/profile`

Headers:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Expected response:

```json
{
  "id": "USER_UUID",
  "email": "seller@example.com"
}
```

Expected status: `200 OK`

---

# 3. Products Module

All product endpoints require JWT authentication.

Common header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

## 3.1 Create Product

**POST** `/products`

Request body:

```json
{
  "name": "Cotton T-Shirt",
  "description": "Premium quality cotton T-shirt"
}
```

Expected status: `201 Created`

Expected behavior:

- Creates a product for the authenticated seller.
- Associates the product with the authenticated user.

Save the returned product `id` as `PRODUCT_ID`.

## 3.2 Get All Products

**GET** `/products`

Expected behavior:

- Returns products belonging to the authenticated seller.
- Includes associated SKUs.

Expected status: `200 OK`

## 3.3 Get Product by ID

**GET** `/products/PRODUCT_ID`

Replace `PRODUCT_ID` with the actual product UUID.

Expected status: `200 OK`

Expected behavior:

- Returns the requested product and its associated SKUs.
- Returns `404 Not Found` if the product does not exist or belongs to another seller.

## 3.4 Update Product

**PATCH** `/products/PRODUCT_ID`

Request body:

```json
{
  "name": "Premium Cotton T-Shirt",
  "description": "Updated product description"
}
```

Expected status: `200 OK`

Expected behavior:

- Updates only supplied fields.
- Verifies product ownership.

## 3.5 Create SKU

**POST** `/products/PRODUCT_ID/skus`

Request body:

```json
{
  "skuCode": "TSHIRT-BLK-M",
  "costPrice": 250.0
}
```

Expected status: `201 Created`

Expected behavior:

- Creates a SKU under the specified product.
- Validates the product belongs to the authenticated seller.
- Stores the cost price as a decimal value.

Save the returned SKU `id` as `SKU_ID`.

Additional test data:

```json
{
  "skuCode": "TSHIRT-BLK-L",
  "costPrice": 275.5
}
```

## 3.6 Delete Product

**DELETE** `/products/PRODUCT_ID`

Expected behavior:

- Deletes the authenticated seller's product.
- Related records may be affected by database cascade constraints.

Expected status: `200 OK` or the status returned by the controller.

**Important:** Test this endpoint last because deleting a product may affect its associated SKUs and marketplace listings. Historical order references may prevent deletion at the database level.

---

# 4. Marketplace Module

All marketplace endpoints require JWT authentication.

Supported marketplace values:

- `AMAZON`
- `FLIPKART`
- `MEESHO`

Supported listing statuses:

- `ACTIVE`
- `INACTIVE`
- `DRAFT`

## 4.1 Create Marketplace Listing

**POST** `/marketplaces/listings`

Request body:

```json
{
  "skuId": "SKU_UUID",
  "marketplace": "AMAZON",
  "sellerSku": "AMZ-TSHIRT-BLK-M",
  "externalListingId": "B0TEST12345",
  "marketplaceProductId": "PRODUCT-AMZ-001",
  "sellingPrice": 599.0,
  "status": "ACTIVE"
}
```

Replace `SKU_UUID` with the actual SKU ID created earlier.

Expected status: `201 Created`

Expected behavior:

- Verifies SKU ownership.
- Creates a marketplace listing.
- Converts selling price to Prisma Decimal.
- Rejects duplicate listings for the same SKU and marketplace.

Save the returned listing `id` as `LISTING_ID`.

### Additional test data

Flipkart:

```json
{
  "skuId": "SKU_UUID",
  "marketplace": "FLIPKART",
  "sellerSku": "FK-TSHIRT-BLK-M",
  "externalListingId": "FK-TEST-001",
  "marketplaceProductId": "FK-PRODUCT-001",
  "sellingPrice": 649.0,
  "status": "ACTIVE"
}
```

Meesho:

```json
{
  "skuId": "SKU_UUID",
  "marketplace": "MEESHO",
  "sellerSku": "MS-TSHIRT-BLK-M",
  "sellingPrice": 549.0,
  "status": "ACTIVE"
}
```

## 4.2 Get All Marketplace Listings

**GET** `/marketplaces/listings`

Expected behavior:

- Returns listings belonging to the authenticated seller.
- Includes associated SKU and product information.
- Sorts listings by creation date, newest first.

Expected status: `200 OK`

## 4.3 Filter Listings by Marketplace

**GET** `/marketplaces/listings?marketplace=AMAZON`

Supported query values:

```text
AMAZON
FLIPKART
MEESHO
```

Expected behavior:

- Returns only listings for the selected marketplace.
- Invalid marketplace values return `400 Bad Request`.

## 4.4 Get Listing by ID

**GET** `/marketplaces/listings/LISTING_ID`

Expected behavior:

- Returns a listing owned by the authenticated seller.
- Includes associated SKU and product details.

Expected status: `200 OK`

## 4.5 Update Marketplace Listing

**PATCH** `/marketplaces/listings/LISTING_ID`

Request body:

```json
{
  "sellingPrice": 699.0,
  "status": "ACTIVE",
  "sellerSku": "AMZ-TSHIRT-BLK-M-UPDATED"
}
```

You can also update individual fields.

Example:

```json
{
  "sellingPrice": 749.0
}
```

Expected behavior:

- Updates only supplied fields.
- Verifies listing ownership.
- Does not allow changing the SKU association.
- Rejects duplicate SKU-marketplace combinations.

Expected status: `200 OK`

## 4.6 Delete Marketplace Listing

**DELETE** `/marketplaces/listings/LISTING_ID`

Expected behavior:

- Verifies listing ownership.
- Checks whether the listing is referenced by historical order items.
- Prevents deletion when historical order references exist.

Expected status:

- `200 OK` when successfully deleted.
- `404 Not Found` when the listing is unavailable to the seller.
- `409 Conflict` when historical order items reference the listing.

For listings with historical orders, update their status to `INACTIVE` instead.

---

# 5. Postman Environment Variables

Create a Postman environment named:

**AI Seller Intelligence - Local**

Add these variables:

| Variable      | Initial Value           |
| ------------- | ----------------------- |
| `baseUrl`     | `http://localhost:3001` |
| `accessToken` | Empty                   |
| `productId`   | Empty                   |
| `skuId`       | Empty                   |
| `listingId`   | Empty                   |

Use these variables in requests:

```text
{{baseUrl}}/auth/register
{{baseUrl}}/products
{{baseUrl}}/marketplaces/listings
```

For authenticated requests, add this header:

```http
Authorization: Bearer {{accessToken}}
```

## Save JWT Token Automatically

In the Postman login request's **Tests** tab, add:

```javascript
const response = pm.response.json();

if (response.accessToken) {
  pm.environment.set('accessToken', response.accessToken);
}
```

## Save Product ID Automatically

In the Create Product request's **Tests** tab:

```javascript
const response = pm.response.json();

if (response.id) {
  pm.environment.set('productId', response.id);
}
```

## Save SKU ID Automatically

In the Create SKU request's **Tests** tab:

```javascript
const response = pm.response.json();

if (response.id) {
  pm.environment.set('skuId', response.id);
}
```

## Save Listing ID Automatically

In the Create Marketplace Listing request's **Tests** tab:

```javascript
const response = pm.response.json();

if (response.id) {
  pm.environment.set('listingId', response.id);
}
```

---

# 6. Recommended Testing Sequence

Follow this sequence to avoid missing dependencies.

1. Register user.
2. Login and save access token.
3. Get authenticated profile.
4. Create product.
5. Get all products.
6. Get product by ID.
7. Update product.
8. Create SKU.
9. Create another SKU if needed.
10. Create Amazon listing.
11. Create Flipkart listing.
12. Create Meesho listing.
13. Get all marketplace listings.
14. Filter listings by marketplace.
15. Get listing by ID.
16. Update listing price.
17. Test invalid marketplace query.
18. Test invalid UUID.
19. Test unauthenticated access.
20. Test cross-user access using a second seller account.
21. Test duplicate SKU-marketplace listing creation.
22. Test listing deletion.
23. Test product deletion last.

---

# 7. Important Error Responses

| Status | Meaning               | Example                                         |
| ------ | --------------------- | ----------------------------------------------- |
| `400`  | Validation failed     | Invalid UUID, invalid enum, invalid price       |
| `401`  | Unauthorized          | Missing or invalid JWT                          |
| `404`  | Resource not found    | Product, SKU, or listing unavailable            |
| `409`  | Conflict              | Duplicate listing or historical order reference |
| `500`  | Internal server error | Unexpected backend error                        |

The exact response body depends on NestJS exception handling.

---

# 8. Security and Business Rules

- Every protected endpoint requires a valid JWT.
- User IDs must come from the authenticated request, not client input.
- Sellers can only access their own products and marketplace listings.
- Passwords must never be returned in API responses.
- SKU ownership must be verified before creating marketplace listings.
- Duplicate SKU-marketplace combinations are prohibited by the current database constraint.
- Historical order references must be preserved.
- Monetary values should use Prisma Decimal rather than floating-point database columns.

---

# 9. Current Implementation Scope

Implemented modules:

- Authentication
- JWT authentication and authorization
- Product CRUD
- SKU creation
- Marketplace listing CRUD
- Seller-level ownership checks
- Request validation
- PostgreSQL and Prisma integration

Not yet documented as implemented:

- Orders module
- Expenses module
- Report imports and CSV/Excel processing
- Profitability calculations
- Analytics and dashboards
- Inventory management
- AI assistant APIs

These will be documented as their modules are implemented and tested.

---

**Documentation status:** Covers the API routes implemented so far. Verify actual response bodies and status codes against the running backend before treating the examples as an API contract.
