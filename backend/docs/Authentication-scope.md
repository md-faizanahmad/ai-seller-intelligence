# Authentication Architecture & Scope

## 1. Overview

The application uses **JWT-based stateless authentication** with `bcryptjs` for password hashing and NestJS Passport for authentication.

The authentication system handles user registration, login, access-token generation, token verification, and protection of API endpoints.

## 2. Authentication Technology Stack

| Technology      | Purpose                                |
| --------------- | -------------------------------------- |
| NestJS          | Authentication module and API handling |
| PostgreSQL      | User data storage                      |
| Prisma ORM      | Database operations                    |
| bcryptjs        | Password hashing and comparison        |
| JWT             | Stateless access-token authentication  |
| Passport        | Authentication middleware              |
| passport-jwt    | JWT extraction and verification        |
| class-validator | Request DTO validation                 |
| Joi             | Environment configuration validation   |

## 3. User Registration

Registration follows this process:

1. User submits name, email, and password.
2. Request data is validated using DTOs and `class-validator`.
3. Backend checks whether the email is already registered.
4. Password is hashed using `bcryptjs`.
5. User record is saved in PostgreSQL through Prisma.
6. Plain-text passwords are never stored in the database.

## 4. User Login

Login follows this process:

1. User submits email and password.
2. Backend finds the user using the submitted email.
3. `bcryptjs` compares the submitted password against the stored password hash.
4. If credentials are valid, the backend generates a JWT access token.
5. The access token is returned to the frontend.

Invalid credentials are rejected.

## 5. JWT Access Token

- JWT is signed using a secret configured through environment variables.
- The token contains authenticated user information, such as the user ID.
- Token expiration is configurable through environment settings.
- The frontend uses the token for subsequent authenticated API requests.

Example request:

```http
GET /auth/profile
Authorization: Bearer <access_token>
```

## 6. JWT Authentication Strategy

NestJS uses Passport with the JWT strategy.

The authentication process:

1. Extract the JWT from the Authorization header.
2. Verify the token signature.
3. Check token expiration.
4. Validate the token payload.
5. Attach the authenticated user payload to the request.
6. Reject invalid or expired tokens.

## 7. Protected API Routes

- Protected endpoints use NestJS authentication guards.
- The guard invokes JWT authentication.
- Only requests containing a valid access token can access protected endpoints.
- The authenticated user ID is used to scope database queries.

Unauthenticated requests are rejected with `401 Unauthorized`.

## 8. Seller-Level Data Isolation

Seller-level ownership is enforced throughout the backend.

- User ID is obtained from the validated JWT payload.
- Backend does not trust a user ID supplied by the frontend.
- Database queries are scoped to the authenticated seller.
- Sellers cannot access or modify another seller's resources.

This ensures data isolation between marketplace sellers.

## 9. DTO Validation and Error Handling

- DTOs validate incoming request data.
- Duplicate email registration is rejected.
- Invalid credentials are rejected.
- Missing, invalid, or expired JWT tokens result in unauthorized responses.
- Invalid request data returns validation errors.

## 10. Environment Configuration

Authentication secrets and configuration are managed through environment variables.

Example:

```env
JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=1d
```

The actual environment variable names and expiration value must match the backend configuration.

Environment validation is handled using Joi.

## 11. Authentication Flow

```text
User
 │
 ├── Register / Login
 │
 ▼
NestJS Auth Controller
 │
 ▼
DTO Validation
 │
 ▼
Auth Service
 │
 ▼
Prisma / PostgreSQL
 │
 ▼
bcryptjs Password Verification
 │
 ▼
JWT Access Token Generation
 │
 ▼
Frontend Receives Token
 │
 ▼
Authenticated API Request
 │
 ▼
JWT Authentication Guard
 │
 ▼
Passport JWT Strategy
 │
 ▼
Token Verification
 │
 ├── Invalid → 401 Unauthorized
 │
 └── Valid
       │
       ▼
   Attach User Payload
       │
       ▼
   Protected Controller
       │
       ▼
   Seller-Scoped Database Query
```

## 12. Implemented Authentication Features

| Feature                             | Status      |
| ----------------------------------- | ----------- |
| User registration                   | Implemented |
| User login                          | Implemented |
| Password hashing using bcryptjs     | Implemented |
| JWT access-token generation         | Implemented |
| JWT authentication strategy         | Implemented |
| Protected API routes                | Implemented |
| DTO validation                      | Implemented |
| Duplicate-email handling            | Implemented |
| Secure environment configuration    | Implemented |
| Authenticated user profile endpoint | Implemented |
| Seller-level data isolation         | Implemented |

## 13. Future Enhancements

Not included in the current authentication implementation:

- Refresh token mechanism.
- Password reset functionality.
- Email verification.
- OAuth and social login.
- Token revocation and session management.

These features can be introduced independently when required.

---

**Module objective:** Provide secure JWT-based authentication, protect backend API endpoints, and ensure that each seller can access only their own application data.
