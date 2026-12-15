# Backend API Endpoints

| Module       | Method | Endpoint                     | Role / Access                 |
| ------------ | ------ | ---------------------------- | ----------------------------- |
| Auth         | POST   | `/auth/register`             | Public                        |
| Auth         | POST   | `/auth/login`                | Public                        |
| Auth         | GET    | `/auth/profile`              | Authenticated                 |
| Products     | POST   | `/products`                  | Authenticated — own resources |
| Products     | GET    | `/products`                  | Authenticated — own resources |
| Products     | GET    | `/products/:id`              | Authenticated — own resources |
| Products     | PATCH  | `/products/:id`              | Authenticated — own resources |
| Products     | DELETE | `/products/:id`              | Authenticated — own resources |
| Products     | POST   | `/products/:id/skus`         | Authenticated — own resources |
| Marketplaces | POST   | `/marketplaces/listings`     | Authenticated — own resources |
| Marketplaces | GET    | `/marketplaces/listings`     | Authenticated — own resources |
| Marketplaces | GET    | `/marketplaces/listings/:id` | Authenticated — own resources |
| Marketplaces | PATCH  | `/marketplaces/listings/:id` | Authenticated — own resources |
| Marketplaces | DELETE | `/marketplaces/listings/:id` | Authenticated — own resources |
| Orders       | POST   | `/orders`                    | Authenticated — own resources |
| Orders       | GET    | `/orders`                    | Authenticated — own resources |
| Orders       | GET    | `/orders/:id`                | Authenticated — own resources |
| Orders       | PATCH  | `/orders/:id`                | Authenticated — own resources |
| Orders       | DELETE | `/orders/:id`                | Authenticated — own resources |

| Expenses | POST | `/expenses` | Authenticated — own resources |
| Expenses | GET | `/expenses` | Authenticated — own resources |
| Expenses | GET | `/expenses/:id` | Authenticated — own resources |
| Expenses | PATCH | `/expenses/:id` | Authenticated — own resources |
| Expenses | DELETE | `/expenses/:id` | Authenticated — own resources |

## Access Notes

- **Public:** No JWT required.
- **Authenticated:** Requires a valid JWT Bearer token.
- **Own resources:** Users can access and manage only resources belonging to their account.
- No separate admin or seller role system has been implemented yet.
