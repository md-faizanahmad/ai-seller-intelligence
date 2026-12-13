# AGENTS.md

## Project Overview

AI Seller Intelligence Platform for Indian e-commerce sellers using Amazon, Flipkart and Meesho.

The repository contains two separate applications:

- Frontend: Next.js, React and TypeScript.
- Backend: NestJS, Prisma and PostgreSQL.

## General Engineering Standards

- Use strict TypeScript.
- Write reusable, maintainable and accessible code.
- Follow existing project conventions.
- Validate external inputs.
- Never expose secrets or credentials.
- Maintain seller-level data isolation.
- Keep financial calculations deterministic and testable.
- AI-generated insights must use verified application data.
- Add focused tests for changed behavior.

## Frontend — Next.js

### Documentation

This Next.js version may contain breaking changes. Before modifying Next.js code, read the relevant documentation in `node_modules/next/dist/docs/`, resolved from the frontend application directory.

<!-- BEGIN:nextjs-agent-rules -->

Preserve the Next.js-generated agent instructions in this section.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

Follow Next.js CLI upgrade reminders while respecting explicit user decisions to decline upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

Follow the installed Next.js agent-feedback workflow when enabled. Verify qualifying issues before reporting them. Never retain source code, secrets, personal information or project-specific data in feedback.

<!-- END:nextjs-agent-feedback -->

## Backend — NestJS

Backend-specific instructions are maintained in `backend/AGENTS.md`.

## Repository Structure

```text
ai-seller-intelligence/
├── app/
├── components/
├── lib/
├── public/
├── backend/
│   ├── src/
│   ├── test/
│   ├── prisma/
│   └── AGENTS.md
├── package.json
└── AGENTS.md
```
