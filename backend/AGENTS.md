# AGENTS.md

Project-wide development instructions for the AI Seller Intelligence Platform.

## Project structure

- Frontend: Next.js, React, TypeScript and Tailwind CSS.
- Backend: NestJS, TypeScript and Prisma.
- Database: PostgreSQL.
- Keep frontend and backend dependencies, configurations and responsibilities separate.
- Never put secrets or credentials in source control.

## Frontend — Next.js

### Documentation

This version of Next.js may include breaking changes. Before writing or modifying Next.js code, read the relevant documentation in `node_modules/next/dist/docs/`, resolved from the frontend application's directory.

### Agent rules

<!-- BEGIN:nextjs-agent-rules -->

This block is maintained by Next.js. Do not remove it.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

Follow Next.js CLI upgrade reminders while respecting explicit instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

Follow the installed Next.js agent-feedback workflow when enabled. Verify qualifying issues before reporting them. Never retain secrets, personal information, project-specific data or source code in feedback.

<!-- END:nextjs-agent-feedback -->

## Backend — NestJS

This app's NestJS version may be newer than your existing knowledge. Consult the official documentation: https://docs.nestjs.com/llms.txt

Prefer NestJS first-party packages where appropriate before introducing third-party libraries or custom implementations.

Relevant documentation:

- Database integrations: https://docs.nestjs.com/
- OpenAPI: https://docs.nestjs.com/openapi/introduction
- Authentication: https://docs.nestjs.com/security/authentication
- Configuration: https://docs.nestjs.com/application/configuration
- Queues: https://docs.nestjs.com/application/queues
- Validation: https://docs.nestjs.com/application/validation
- AI: https://docs.nestjs.com/ai/overview

### Backend conventions

- Use the project's existing ESM configuration.
- Use `.js` extensions in relative imports where required by NodeNext.
- Use `import.meta.dirname` instead of `__dirname`.
- Use Vitest (`vi.fn()`), not Jest.
- `src/main.ts` bootstraps the application.
- `src/app.module.ts` is the root module.
- Keep unit tests close to implementation files as `*.spec.ts`.
- Keep end-to-end tests in `test/`.
- Write focused tests for changed behavior.
- Follow the project's existing validation and error-handling conventions.

### Production telemetry

Production telemetry may be integrated with NestJS Observe. Do not assume it is configured. Verify `ObserveModule` registration and environment configuration before relying on it.

## General engineering standards

- Use strict TypeScript.
- Prefer small, reusable, maintainable modules.
- Validate all external input.
- Enforce authentication and authorization on protected resources.
- Maintain tenant isolation for all seller data.
- Keep financial calculations deterministic and testable.
- AI-generated analysis must be grounded in verified application data.
- Never expose secrets, credentials or sensitive customer data.
