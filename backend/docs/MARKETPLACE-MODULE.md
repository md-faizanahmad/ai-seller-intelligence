# AI Seller Intelligence Platform — Frontend Development

We are continuing the development of the **AI Seller Intelligence Platform** in this existing ChatGPT Project.

The backend development is substantially completed. We are now moving to frontend development.

## 1. Project Overview

**GitHub:** https://github.com/md-faizanahmad/ai-seller-intelligence

Monorepo structure:

```text
ai-seller-intelligence/
├── frontend/
├── backend/
├── .gitignore
├── AGENTS.md
└── README.md
```

## 2. Technology Stack

**Frontend**

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Zustand
- Recharts

**Backend**

- NestJS
- TypeScript
- PostgreSQL
- Prisma 7
- JWT Authentication
- class-validator
- Vitest

## 3. Backend Implementation Status

The following backend modules and functionality have been implemented:

| Module         | Implemented functionality                                                                                         |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| Authentication | Registration, login, JWT authentication, user profile                                                             |
| Products       | Product CRUD and SKU management                                                                                   |
| Marketplaces   | Amazon, Flipkart and Meesho listing CRUD                                                                          |
| Orders         | Order CRUD, filtering, pagination and seller ownership                                                            |
| Expenses       | Expense CRUD and seller ownership                                                                                 |
| Inventory      | Inventory management and low-stock tracking                                                                       |
| Report Imports | CSV/Excel parsing, validation, mapping and importing                                                              |
| Analytics      | Dashboard overview, sales trends, order status, marketplace performance, top products, expenses and profit trends |

### Report Import Support

- Amazon order and expense reports
- Flipkart order and expense reports
- Meesho order and expense reports
- CSV and Excel file processing
- Validation and error handling
- Local file storage

### Analytics API

All analytics endpoints are JWT protected and seller scoped.

| Method | Endpoint                             |
| ------ | ------------------------------------ |
| GET    | `/analytics/overview`                |
| GET    | `/analytics/sales-trends`            |
| GET    | `/analytics/order-status`            |
| GET    | `/analytics/marketplace-performance` |
| GET    | `/analytics/top-products`            |
| GET    | `/analytics/expenses`                |
| GET    | `/analytics/profit-trends`           |

Supported periods: `today`, `7d`, `30d`, `month`, `year`, `all`.

### Backend Quality

- Modular NestJS architecture.
- Prisma database integration.
- DTO validation.
- Seller-level data isolation.
- Centralized error handling.
- Vitest test coverage.
- Analytics services separated into maintainable specialized services.
- TypeScript compilation and analytics tests have passed.

**Important business constraint:** The platform initially works with seller-uploaded CSV/Excel reports. Do not assume direct marketplace API integrations or marketplace account connections exist.

## 4. Frontend Development Goals

Build a professional, modern, responsive SaaS application for marketplace sellers.

The frontend should provide a complete experience for managing products, listings, orders, expenses, inventory, report imports and business analytics.

### Main Application Areas

1. Authentication
   - Login
   - Registration
   - Protected routes
   - Session handling

2. Dashboard
   - Total revenue
   - Total orders
   - Units sold
   - Delivered, cancelled, returned and RTO orders
   - Total expenses
   - Net profit
   - Profit margin
   - Revenue and profit charts
   - Marketplace performance
   - Top products

3. Products
   - Product listing
   - Product creation and editing
   - SKU management

4. Marketplace Listings
   - Amazon, Flipkart and Meesho listings
   - Listing creation and editing
   - Listing status management

5. Orders
   - Order listing
   - Search, filters and pagination
   - Order details

6. Expenses
   - Expense listing
   - Expense creation and editing
   - Expense categories

7. Inventory
   - Inventory overview
   - Stock quantity management
   - Low-stock indicators

8. Report Imports
   - CSV/Excel upload
   - Marketplace and report type selection
   - Import status
   - Processing results and errors

## 5. Frontend Engineering Requirements

- Use the existing frontend architecture wherever possible.
- Build reusable, maintainable and strongly typed components.
- Follow Next.js App Router conventions.
- Use TanStack Query for API requests and server-state management.
- Use Zustand only when global client-side state is necessary.
- Use Recharts for analytics visualizations.
- Use shadcn/ui components where appropriate.
- Implement responsive, mobile-first layouts.
- Include loading, error, empty and success states.
- Implement proper form validation.
- Handle JWT authentication securely.
- Follow accessibility and performance best practices.
- Use real backend API responses, not hardcoded mock data.
- Never invent API fields or response structures. Inspect the backend implementation and API contracts before integration.

## 6. Future Scope

Keep future backend enhancements limited for now. Potential additions later:

- Automated marketplace API integrations.
- Advanced analytics and reporting.
- Additional export options.

Do not start these features during the current frontend phase.

## 7. Working Rules

Follow these rules throughout development:

1. First inspect the existing `frontend/` directory and understand its architecture.
2. Do not assume existing file contents. Inspect relevant files before modifying them.
3. Work incrementally, one file or clearly defined task at a time.
4. When I say **NEXT**, provide only the next implementation step.
5. Give the exact file path and complete code or precise modifications.
6. Briefly explain where the code belongs.
7. Avoid unnecessary refactoring and repeated reviews.
8. Do not repeat completed work.
9. Use npm.
10. Use Vitest, not Jest.
11. After each changed file, provide its exact Git commands:
    ```bash
    git add <specific-file>
    git commit -m "type(scope): description"
    ```
12. Never use `git add .` or `git add -A`.
13. Never claim tests or commands passed unless I confirm.
14. Keep explanations concise and practical.

## 8. First Task

Start by inspecting the existing `frontend/` directory.

Identify:

- Next.js version and configuration.
- Existing folder structure.
- Existing routes and layouts.
- Installed dependencies.
- Existing UI components and styling.
- API integration setup.
- Authentication implementation, if present.

Then recommend the immediate next implementation step.

**Do not create a new frontend project or start writing dashboard components before inspecting the existing implementation.**

We are continuing the existing application, not starting from scratch.
