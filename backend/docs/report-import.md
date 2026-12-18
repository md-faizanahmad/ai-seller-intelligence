# Report Import Module Documentation

## 1. Overview

The Report Import Module allows sellers to upload marketplace reports in CSV and Excel formats.

Supported marketplaces:

- Amazon
- Flipkart
- Meesho

Supported report types:

- Orders
- Expenses

The module parses, validates, normalizes, and imports marketplace report data into PostgreSQL.

It provides report upload, processing results, import history, report preview, and import record deletion.

**Important:** The current implementation uses seller-uploaded files. It does not depend on direct marketplace API integrations.

## 2. Technology Stack

| Technology      | Purpose                     |
| --------------- | --------------------------- |
| NestJS          | API and module architecture |
| TypeScript      | Application development     |
| PostgreSQL      | Persistent data storage     |
| Prisma ORM      | Database operations         |
| Multer          | Multipart file handling     |
| CSV Parser      | CSV file parsing            |
| Excel Parser    | XLS/XLSX file parsing       |
| class-validator | Request validation          |
| JWT / Passport  | API authentication          |

## 3. Supported Marketplaces and Reports

| Marketplace | Orders    | Expenses  |
| ----------- | --------- | --------- |
| Amazon      | Supported | Supported |
| Flipkart    | Supported | Supported |
| Meesho      | Supported | Supported |

Report types are provided through the `reportType` field:

- `ORDERS`
- `EXPENSES`

## 4. Supported File Formats

| Format         | Extension | Supported |
| -------------- | --------- | --------- |
| CSV            | `.csv`    | Yes       |
| Excel 97-2003  | `.xls`    | Yes       |
| Excel Open XML | `.xlsx`   | Yes       |

### Upload Restrictions

| Restriction               | Value                   |
| ------------------------- | ----------------------- |
| Maximum file size         | 10 MB                   |
| Maximum files per request | 1                       |
| Multipart field name      | `file`                  |
| Allowed extensions        | `.csv`, `.xls`, `.xlsx` |

The controller validates both file extensions and MIME types.

Unsupported formats and missing files are rejected.

## 5. Database Architecture

The module uses the Prisma `ReportImport` model.

```prisma
model ReportImport {
  id            String       @id @default(uuid()) @db.Uuid
  userId        String       @db.Uuid
  marketplace   Marketplace
  reportType    String?
  fileName      String
  storageKey    String?
  status        ImportStatus @default(PENDING)
  totalRows     Int?
  processedRows Int?
  errorMessage  String?
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt
}
```

### Field Description

| Field           | Description                         |
| --------------- | ----------------------------------- |
| `id`            | Unique import identifier            |
| `userId`        | Authenticated seller identifier     |
| `marketplace`   | Amazon, Flipkart or Meesho          |
| `reportType`    | Orders or expenses                  |
| `fileName`      | Original uploaded filename          |
| `storageKey`    | Stored file reference               |
| `status`        | Import processing status            |
| `totalRows`     | Total parsed report rows            |
| `processedRows` | Successfully imported records count |
| `errorMessage`  | Processing failure message          |
| `createdAt`     | Import creation timestamp           |
| `updatedAt`     | Last update timestamp               |

## 6. Import Status Lifecycle

The import status is managed through the `ImportStatus` Prisma enum.

```text
PENDING
   |
   v
PROCESSING
   |
   +----------> COMPLETED
   |
   +----------> FAILED
```

- `PENDING`: Initial database default.
- `PROCESSING`: Report processing has started.
- `COMPLETED`: Report processing and importing succeeded.
- `FAILED`: Report processing failed.

The current upload service creates the import record directly with `PROCESSING` status.

Processing is synchronous within the upload request. The service updates the record to `COMPLETED` or `FAILED` before the request finishes.

## 7. Module Folder Structure

```text
src/report-imports/
├── dto/
│   └── create-report-import.dto.ts
├── parsers/
│   ├── csv.parser.ts
│   └── excel.parser.ts
├── validators/
│   ├── report.validator.ts
│   ├── amazon-orders.validator.ts
│   ├── flipkart-orders.validator.ts
│   ├── meesho-orders.validator.ts
│   ├── amazon-expenses.validator.ts
│   ├── flipkart-expenses.validator.ts
│   └── meesho-expenses.validator.ts
├── mappers/
│   ├── amazon.mapper.ts
│   ├── flipkart.mapper.ts
│   ├── meesho.mapper.ts
│   ├── order-group.mapper.ts
│   ├── amazon-expense.mapper.ts
│   ├── flipkart-expense.mapper.ts
│   ├── meesho-expense.mapper.ts
│   └── expense-group.mapper.ts
├── services/
│   ├── order-import.service.ts
│   └── expense-import.service.ts
├── storage/
│   └── file-storage.service.ts
├── report-imports.controller.ts
├── report-imports.service.ts
└── report-imports.module.ts
```

## 8. API Endpoints

All endpoints require JWT authentication.

Base endpoint:

```text
/report-imports
```

| Method | Endpoint                      | Description                             |
| ------ | ----------------------------- | --------------------------------------- |
| POST   | `/report-imports/upload`      | Upload and process a marketplace report |
| GET    | `/report-imports`             | Retrieve seller import history          |
| GET    | `/report-imports/:id`         | Retrieve individual import details      |
| GET    | `/report-imports/:id/preview` | Retrieve report preview                 |
| DELETE | `/report-imports/:id`         | Delete import record and stored file    |

### 8.1 Upload Report

**Endpoint:**

```http
POST /report-imports/upload
```

Content type:

```text
multipart/form-data
```

Request fields:

| Field       | Type   | Required        | Description                |
| ----------- | ------ | --------------- | -------------------------- |
| file        | File   | Yes             | CSV, XLS or XLSX report    |
| marketplace | String | Yes             | AMAZON, FLIPKART or MEESHO |
| reportType  | String | Optional in DTO | ORDERS or EXPENSES         |

Although `reportType` is optional in DTO validation, the service requires a supported report type for processing.

Example request:

```typescript
const formData = new FormData();

formData.append('file', file);
formData.append('marketplace', 'AMAZON');
formData.append('reportType', 'ORDERS');
```

Example Axios request:

```typescript
const response = await api.post('/report-imports/upload', formData);
```

Do not manually set the multipart `Content-Type` header when using Axios with FormData. Allow the browser and Axios to generate the boundary.

### Successful Response

The upload service returns:

```json
{
  "message": "Amazon orders processed successfully.",
  "data": {
    "id": "report-import-uuid",
    "marketplace": "AMAZON",
    "reportType": "ORDERS",
    "fileName": "amazon-orders.csv",
    "status": "COMPLETED",
    "totalRows": 100,
    "processedRows": 95,
    "createdAt": "2026-12-18T10:00:00.000Z"
  },
  "headers": ["order-id", "sku", "quantity"],
  "preview": [["ORDER-001", "SKU-001", "2"]],
  "importResult": {
    "importedOrders": 95,
    "skippedOrders": 0,
    "duplicateOrders": []
  }
}
```

The values are illustrative. The `importResult` structure depends on the marketplace and report type.

Possible order import fields:

- `importedOrders`
- `skippedOrders`
- `duplicateOrders`

Possible expense import fields:

- `importedExpenses`
- `skippedExpenses`
- `unmatchedSkus`

The service can also return `importedItems` from an import operation.

### 8.2 Retrieve All Report Imports

**Endpoint:**

```http
GET /report-imports
```

Returns report imports belonging to the authenticated seller.

Response fields:

```typescript
interface ReportImport {
  id: string;
  marketplace: 'AMAZON' | 'FLIPKART' | 'MEESHO';
  reportType: string | null;
  fileName: string;
  status: string;
  totalRows: number | null;
  processedRows: number | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}
```

Results are sorted by creation date in descending order.

### 8.3 Retrieve Single Report Import

**Endpoint:**

```http
GET /report-imports/:id
```

Retrieves an individual report import belonging to the authenticated seller.

The `id` must be a valid UUID.

Returns `404 Not Found` when the import does not exist or does not belong to the seller.

### 8.4 Retrieve Report Preview

**Endpoint:**

```http
GET /report-imports/:id/preview
```

Returns the first 10 parsed rows of the uploaded report.

Example response:

```json
{
  "reportImportId": "report-import-uuid",
  "status": "COMPLETED",
  "totalRows": 100,
  "previewRows": [["ORDER-001", "SKU-001", "2"]]
}
```

The preview is generated by reading the stored original file and parsing it again.

### 8.5 Delete Report Import

**Endpoint:**

```http
DELETE /report-imports/:id
```

Deletes:

1. The report import database record.
2. The corresponding stored report file, when a storage key exists.

Example response:

```json
{
  "message": "Report import deleted successfully."
}
```

**Important:** Deleting an import record does not reverse or delete the orders and expenses previously imported from that report.

## 9. Report Processing Workflow

```text
Seller Uploads Report
        |
        v
JWT Authentication
        |
        v
File Validation
        |
        v
File Storage
        |
        v
Create ReportImport Record
        |
        v
Set Status: PROCESSING
        |
        v
Parse CSV / Excel
        |
        v
Validate Report Headers
        |
        v
Marketplace-Specific Validation
        |
        v
Marketplace-Specific Mapping
        |
        v
Group Orders / Expenses
        |
        v
Import Service
        |
        +-------------------+
        |                   |
        v                   v
   Order Import       Expense Import
        |                   |
        +---------+---------+
                  |
                  v
          Update Import Record
                  |
          +-------+-------+
          |               |
          v               v
      COMPLETED         FAILED
```

## 10. Marketplace Processing

### Order Reports

| Marketplace | Validator               | Mapper         |
| ----------- | ----------------------- | -------------- |
| Amazon      | AmazonOrdersValidator   | AmazonMapper   |
| Flipkart    | FlipkartOrdersValidator | FlipkartMapper |
| Meesho      | MeeshoOrdersValidator   | MeeshoMapper   |

The order processing flow:

1. Validate report headers.
2. Validate marketplace-specific columns.
3. Normalize report rows.
4. Group rows into orders.
5. Import orders through `OrderImportService`.
6. Update import processing status.

### Expense Reports

| Marketplace | Validator                 | Mapper                |
| ----------- | ------------------------- | --------------------- |
| Amazon      | AmazonExpensesValidator   | AmazonExpenseMapper   |
| Flipkart    | FlipkartExpensesValidator | FlipkartExpenseMapper |
| Meesho      | MeeshoExpensesValidator   | MeeshoExpenseMapper   |

The expense processing flow:

1. Validate report headers.
2. Validate marketplace-specific columns.
3. Normalize expense rows.
4. Group expenses.
5. Import expenses through `ExpenseImportService`.
6. Update import processing status.

## 11. Error Handling

| Scenario                                   | HTTP Status |
| ------------------------------------------ | ----------: |
| Report uploaded and processed              |         201 |
| Missing file                               |         400 |
| Unsupported file type                      |         400 |
| Invalid report headers                     |         400 |
| Unsupported marketplace/report combination |         400 |
| Invalid import UUID                        |         400 |
| Report import not found                    |         404 |
| Stored report file not found               |         404 |
| Unable to create import record             |         500 |
| Missing or invalid JWT                     |         401 |

A processing failure updates the import record to `FAILED` and stores the error message.

## 12. Security Requirements

- JWT authentication on all report-import endpoints.
- Derive seller ID from the validated JWT payload.
- Never accept `userId` from request bodies.
- Scope report import queries to the authenticated seller.
- Validate uploaded file extensions and MIME types.
- Enforce the 10 MB file size limit.
- Store uploaded files through `FileStorageService`.
- Validate marketplace and report types.
- Do not expose internal storage keys to frontend clients.

## 13. Frontend Integration

The frontend should provide:

- Marketplace selection.
- Report type selection.
- CSV/Excel file upload.
- File validation.
- Upload progress.
- Import success and failure feedback.
- Import history.
- Import status indicators.
- Report preview.
- Import deletion.

After a successful upload, refresh relevant dashboard analytics queries.

The frontend should use the Analytics Module to display processed business data rather than calculate dashboard metrics from report preview rows.

## 14. Dashboard Integration

After successful report processing, the frontend can retrieve updated information from:

| Analytics Endpoint                       | Purpose                  |
| ---------------------------------------- | ------------------------ |
| `GET /analytics/overview`                | Dashboard KPIs           |
| `GET /analytics/sales-trends`            | Revenue trends           |
| `GET /analytics/order-status`            | Order distribution       |
| `GET /analytics/marketplace-performance` | Marketplace comparison   |
| `GET /analytics/top-products`            | Best-performing products |
| `GET /analytics/expenses`                | Expense breakdown        |
| `GET /analytics/profit-trends`           | Profitability trends     |

## 15. Business Rules and Limitations

1. Each report import belongs to one authenticated seller.
2. Supported marketplaces are Amazon, Flipkart and Meesho.
3. Only CSV, XLS and XLSX files are supported.
4. Maximum upload size is 10 MB.
5. One file is processed per upload request.
6. Report processing is synchronous.
7. The import status is updated before the upload request completes.
8. Report preview returns at most 10 rows.
9. Deleting an import record does not reverse imported business records.
10. Dashboard analytics use imported orders and expenses stored in the database.

## 16. Future Enhancements

Not included in the current implementation:

- Background report processing and job queues.
- Larger file uploads.
- Additional marketplace report formats.
- Bulk report uploads.
- Reversing imported records when deleting an import.
- Automated marketplace API integrations.

These features can be introduced when actual requirements justify them.

---

**Module objective:** Provide a reliable seller-facing report import system that validates marketplace reports, imports order and expense records, tracks processing results, and supplies structured business data for dashboard analytics.
