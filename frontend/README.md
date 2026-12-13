# AI Seller Intelligence Platform

An AI-powered business intelligence platform for Indian e-commerce sellers on Amazon, Flipkart and Meesho.

Analyze sales, SKU-level profitability, marketplace fees, returns, RTO, expenses and inventory using reliable calculations and AI-assisted insights.

## Architecture

The project uses a separate frontend and backend architecture.

```text
ai-seller-intelligence/
├── app/                  # Next.js App Router
├── components/           # Frontend components
├── lib/                  # Frontend utilities
├── public/               # Static assets
├── backend/              # NestJS API
│   ├── src/
│   ├── test/
│   └── prisma/
├── package.json          # Frontend dependencies
└── README.md
```

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Zustand
- Recharts

### Backend

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis and BullMQ (planned)

### AI

- OpenAI / Gemini
- Data-grounded AI analysis

## Prerequisites

- Node.js
- npm
- PostgreSQL

## Installation

### Frontend

From the repository root:

```bash
npm install
npm run dev
```

Frontend: http://localhost:3000

### Backend

From the backend directory:

```bash
cd backend
npm install
npm run start:dev
```

## Environment Configuration

Configure frontend and backend environment variables independently.

- Never commit `.env` files.
- Maintain `.env.example` files for required variables.
- Store database credentials and API keys securely.

## Core Features

- CSV and Excel report uploads
- SKU-level profitability calculations
- Marketplace fees and expense tracking
- Sales and order analytics
- Returns and RTO analysis
- Inventory monitoring and forecasting
- AI-powered business insights

## Engineering Principles

- Financial calculations must be deterministic and testable.
- AI must analyze verified application data.
- Enforce authentication and seller-level data isolation.
- Validate uploaded files and external inputs.
- Maintain clear frontend/backend boundaries.
- Write reusable, maintainable and tested code.

## Development Roadmap

1. Project infrastructure and database setup
2. Authentication and seller management
3. Report upload and data processing
4. Profitability and sales analytics
5. Inventory and forecasting
6. AI business assistant
7. Marketplace API integrations

## Project Status

Under active development. Initial marketplace data ingestion will use manual CSV and Excel uploads.

## License

Proprietary. All rights reserved.
