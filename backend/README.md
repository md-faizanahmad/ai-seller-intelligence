# AI Seller Intelligence Platform

An AI-powered analytics platform for Indian e-commerce sellers selling on Amazon, Flipkart and Meesho.

The platform helps sellers understand SKU-level profitability, sales performance, returns, RTO, inventory and business trends through reliable financial calculations and AI-assisted insights.

## Project Structure

```text
ai-seller-intelligence/
├── app/                  # Next.js App Router
├── components/           # Shared frontend components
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
- Grounded analysis using verified application data

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL

### Frontend

From the project root:

```bash
npm install
npm run dev
```

Frontend runs at:

http://localhost:3000

### Backend

From the backend directory:

```bash
cd backend
npm install
npm run start:dev
```

## Environment Variables

Configure environment variables separately for frontend and backend.

Never commit `.env` files or credentials.

Use `.env.example` files to document required variables.

## Core Product Capabilities

- CSV and Excel report uploads
- SKU-level profitability analysis
- Marketplace fees and expense calculations
- Sales and order analytics
- Returns and RTO analysis
- Inventory tracking and forecasting
- AI-assisted business insights

## Engineering Principles

- Financial calculations must be deterministic and testable.
- AI insights must be grounded in verified application data.
- Enforce authentication, authorization and seller-level data isolation.
- Validate uploaded files and external inputs.
- Keep frontend and backend responsibilities separate.
- Write maintainable, reusable and well-tested code.

## Development Status

The project is under active development.

Marketplace integrations and automated data synchronization are planned for future phases. Initial data ingestion will use manual CSV and Excel uploads.

## License

Proprietary. All rights reserved.
