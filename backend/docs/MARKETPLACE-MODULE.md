# Marketplace Module

## 1. Overview

The Marketplace Module manages marketplace-specific product listings for sellers using:

- Amazon
- Flipkart
- Meesho

It connects internal products and SKUs to their corresponding marketplace listings.

The module provides listing management independently of marketplace APIs. Sellers can initially create and manage listings manually.

## 2. Objectives

- Manage listings across multiple marketplaces.
- Connect marketplace listings to internal SKUs.
- Store marketplace-specific seller SKU identifiers.
- Track listing prices and statuses.
- Support listing creation, retrieval, updates, and deletion.
- Enforce seller-level data isolation.
- Provide a foundation for future marketplace report imports and integrations.

## 3. Supported Marketplaces

| Marketplace | Enum Value |
| ----------- | ---------- |
| Amazon      | `AMAZON`   |
| Flipkart    | `FLIPKART` |
| Meesho      | `MEESHO`   |

These values are defined in the Prisma `Marketplace` enum.

## 4. Database Architecture

### MarketplaceListing Model

The existing Prisma model:

```prisma
model MarketplaceListing {
  id                   String        @id @default(uuid()) @db.Uuid
  skuId                String        @db.Uuid
  marketplace          Marketplace
  sellerSku            String
  externalListingId    String?
  marketplaceProductId String?
  sellingPrice         Decimal       @db.Decimal(12, 2)
  status               ListingStatus @default(ACTIVE)
  createdAt            DateTime      @default(now())
  updatedAt            DateTime      @updatedAt

  sku                  SKU           @relation(fields: [skuId], references: [id], onDelete: Cascade)
  orderItems           OrderItem[]

  @@unique([skuId, marketplace])
  @@index([marketplace, sellerSku])
  @@index([externalListingId])
}
```

### Field Description

| Field                  | Description                              |
| ---------------------- | ---------------------------------------- |
| `id`                   | Unique listing identifier                |
| `skuId`                | Internal SKU reference                   |
| `marketplace`          | Amazon, Flipkart, or Meesho              |
| `sellerSku`            | Seller SKU identifier on the marketplace |
| `externalListingId`    | Marketplace-specific listing identifier  |
| `marketplaceProductId` | Marketplace product identifier           |
| `sellingPrice`         | Current marketplace selling price        |
| `status`               | Listing status                           |
| `createdAt`            | Creation timestamp                       |
| `updatedAt`            | Last update timestamp                    |

### Listing Status

```prisma
enum ListingStatus {
  ACTIVE
  INACTIVE
  DRAFT
}
```

## 5. Database Relationships

```text
User
 └── Product
      └── SKU
           ├── MarketplaceListing
           │    └── OrderItem
           │
           └── Expense
```

Relationship rules:

- One user can own multiple products.
- One product can contain multiple SKUs.
- One SKU can have multiple marketplace listings.
- Each SKU can have at most one listing per marketplace under the current unique constraint.
- One marketplace listing can be referenced by multiple order items.

## 6. Module Folder Structure

```text
src/marketplaces/
├── dto/
│   ├── create-listing.dto.ts
│   └── update-listing.dto.ts
├── marketplaces.controller.ts
├── marketplaces.service.ts
└── marketplaces.module.ts
```

## 7. API Endpoints

All endpoints require JWT authentication.

Base URL:

```text
/api/marketplaces
```

The global API prefix must be configured separately if this prefix is adopted. Without a global prefix, the routes below use `/marketplaces`.

| Method | Endpoint                     | Description                   |
| ------ | ---------------------------- | ----------------------------- |
| POST   | `/marketplaces/listings`     | Create marketplace listing    |
| GET    | `/marketplaces/listings`     | Retrieve seller listings      |
| GET    | `/marketplaces/listings/:id` | Retrieve listing details      |
| PATCH  | `/marketplaces/listings/:id` | Update listing                |
| DELETE | `/marketplaces/listings/:id` | Delete listing when permitted |

### POST /marketplaces/listings

Create a marketplace listing.

Request:

```json
{
  "skuId": "SKU_UUID",
  "marketplace": "AMAZON",
  "sellerSku": "HEADPHONE-BLK-AMZ",
  "externalListingId": "AMZ-LISTING-001",
  "marketplaceProductId": "B0EXAMPLE",
  "sellingPrice": 1299.0
}
```

The listing status defaults to `ACTIVE` when omitted.

### GET /marketplaces/listings

Retrieve listings belonging to the authenticated seller.

Future query parameters:

- `marketplace`
- `status`
- `skuId`
- `page`
- `limit`
- `search`

### GET /marketplaces/listings/:id

Retrieve one listing after verifying seller ownership.

### PATCH /marketplaces/listings/:id

Update supported listing fields.

Example:

```json
{
  "sellerSku": "HEADPHONE-BLK-AMZ-UPDATED",
  "sellingPrice": 1399.0,
  "status": "ACTIVE"
}
```

### DELETE /marketplaces/listings/:id

Delete a listing only when its existing order references permit deletion.

Prefer changing its status to `INACTIVE` when historical order records depend on it.

## 8. DTO Validation

### CreateListingDto

Required:

- `skuId`: Valid UUID.
- `marketplace`: Valid Marketplace enum.
- `sellerSku`: Non-empty string.
- `sellingPrice`: Positive monetary value.

Optional:

- `externalListingId`
- `marketplaceProductId`
- `status`

### UpdateListingDto

All supported update fields are optional.

Validation must preserve the original DTO constraints.

## 9. Business Logic

### Listing Creation

1. Receive authenticated seller ID.
2. Validate the request DTO.
3. Verify that the referenced SKU exists.
4. Verify that the SKU belongs to the authenticated seller through its parent product.
5. Check whether the SKU already has a listing on the selected marketplace.
6. Create the listing.
7. Return the created listing.

### Listing Retrieval

All listing queries must be scoped through:

```text
MarketplaceListing
  → SKU
    → Product
      → userId
```

A seller must never retrieve another seller's listings.

### Listing Updates

1. Find the listing using its ID and seller ownership.
2. Validate the update request.
3. Update only permitted fields.
4. Return the updated listing.

### Listing Deletion

Before deleting a listing, account for its related historical order items.

Do not delete historical listing records if doing so would break order references.

## 10. Security Requirements

- JWT authentication on every listing endpoint.
- Derive seller ID from the validated JWT payload.
- Never accept `userId` from request bodies.
- Verify SKU ownership before creating a listing.
- Verify listing ownership before retrieving or modifying it.
- Validate UUIDs and enum values.
- Never expose credentials or private marketplace tokens.
- Use database constraints to enforce uniqueness.

## 11. Error Handling

| Scenario                             | HTTP Status |
| ------------------------------------ | ----------: |
| Listing created                      |         201 |
| Listing retrieved                    |         200 |
| Listing updated                      |         200 |
| Listing not found                    |         404 |
| SKU not found or not owned by seller |         404 |
| Duplicate SKU-marketplace listing    |         409 |
| Invalid request data                 |         400 |
| Missing or invalid JWT               |         401 |
| Related order items prevent deletion |         409 |

## 12. Financial Data Rules

- Use PostgreSQL `Decimal(12,2)` for selling prices.
- Convert validated input to Prisma `Decimal`.
- Avoid JavaScript floating-point arithmetic for financial calculations.
- Store selling prices independently for each marketplace listing.
- Never overwrite the internal SKU cost price with marketplace selling prices.

## 13. Future Enhancements

Not included in the initial implementation:

- Amazon SP-API integration.
- Flipkart Seller API integration.
- Meesho integrations where supported.
- Automated listing synchronization.
- Marketplace-specific fee structures.
- Listing performance analytics.
- Bulk listing import.
- Marketplace report normalization.

These features will be implemented independently without coupling the initial CRUD functionality to external marketplace APIs.

## 14. Implementation Sequence

| Step | Task                                    | Status  |
| ---- | --------------------------------------- | ------- |
| 1    | Create Marketplace Module documentation | Planned |
| 2    | Create CreateListingDto                 | Pending |
| 3    | Create UpdateListingDto                 | Pending |
| 4    | Implement MarketplacesService           | Pending |
| 5    | Implement listing creation              | Pending |
| 6    | Implement listing retrieval             | Pending |
| 7    | Implement listing updates               | Pending |
| 8    | Implement listing deletion safeguards   | Pending |
| 9    | Implement MarketplacesController        | Pending |
| 10   | Implement MarketplacesModule            | Pending |
| 11   | Register module in AppModule            | Pending |
| 12   | Test APIs using Postman                 | Pending |

## 15. Git Convention

Commit every changed file separately.

Example:

```bash
git add backend/docs/MARKETPLACE-MODULE.md
git commit -m "docs(backend): document marketplace module architecture"
```

---

**Module objective:** Establish a reliable relationship between internal seller SKUs and marketplace-specific listings, providing the foundation for accurate multi-marketplace sales, fee, and profitability analysis.
