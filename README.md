# BMT Backend Service

A NestJS-based backend service integrated with AWS Cognito authentication.

## Description

This is a backend service built using NestJS framework that implements user authentication using AWS Cognito. The service provides APIs for user management, authentication, and authorization.

## Features

- AWS Cognito integration for authentication
- User management functionality
- Role-based access control
- PostgreSQL database integration
- RESTful API endpoints
- Swagger API documentation

## Tech Stack

- NestJS
- TypeScript
- PostgreSQL (via TypeORM)
- AWS Cognito
- Passport.js
- JWT authentication

## Installation

```bash
# Clone the repository
git clone https://github.com/rmbricks/BMT-BE.git

# Install dependencies
npm install
```

## Configuration

Create a `.env` file in the root directory based on the provided `env.example`:

```bash
# Copy example environment variables
cp env.example .env
```

Update the `.env` file with your own configuration:
- PostgreSQL database credentials
- AWS Cognito user pool settings
- JWT settings

## Running the application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## API Endpoints

### Authentication

- `POST /auth/signup`: Register a new user
- `POST /auth/confirm-signup`: Confirm user registration
- `POST /auth/resend-confirmation-code`: Resend confirmation code
- `POST /auth/login`: User login
- `POST /auth/refresh-token`: Refresh access token
- `GET /auth/me`: Get current user information
- `POST /auth/complete-new-password`: Complete new password setup
- `POST /auth/forgot-password`: Initiate forgot password process
- `POST /auth/confirm-forgot-password`: Confirm new password
- `POST /auth/logout`: User logout
- `POST /auth/logout-all`: Logout from all devices

### Users

- `POST /users/invite`: Invite a new user

## API Documentation (Swagger)

The API documentation is automatically generated using Swagger. Once the application is running, you can access the Swagger UI at:

```
http://localhost:3000/api/docs
```

### Features

- Interactive API documentation
- Try out API endpoints directly from the browser
- Models and schemas for request/response bodies
- Authorization support for secured endpoints

### Updating API Documentation

All API endpoints are automatically documented using decorators from the `@nestjs/swagger` package:

1. Controller decorators: `@ApiTags`, `@ApiOperation`, `@ApiResponse`
2. DTO decorators: `@ApiProperty`

When adding new DTOs or endpoints, use these decorators to ensure proper documentation.

You can also use the helper script to add Swagger decorators to all DTOs:

```bash
# Update Swagger decorators in all DTOs
npm run swagger:update
```

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## License

[UNLICENSED]