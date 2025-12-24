# Swagger Documentation Guide

## Overview

This guide provides instructions on how to document your APIs using Swagger in our NestJS application. Proper documentation makes it easier for other developers to understand and use your APIs.

## Setup

Swagger has already been set up in the project. The configuration is in `main.ts`. The Swagger UI is accessible at `/api/docs` when the application is running.

## Documenting Controllers

### API Tags

Group related endpoints under a tag using `@ApiTags`:

```typescript
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  // ...
}
```

### API Operations

Document each endpoint with `@ApiOperation`:

```typescript
@Post('invite')
@ApiOperation({ summary: 'Invite a new user' })
async inviteUser(@Body() dto: InviteUserDto) {
  // ...
}
```

### API Responses

Document responses with `@ApiResponse`:

```typescript
@Post('invite')
@ApiResponse({ status: 201, description: 'User has been successfully invited.' })
@ApiResponse({ status: 400, description: 'Bad request.' })
async inviteUser(@Body() dto: InviteUserDto) {
  // ...
}
```

### Authentication

For protected endpoints, add `@ApiBearerAuth()`:

```typescript
@UseGuards(CognitoAuthGuard)
@Get('me')
@ApiBearerAuth()
async getProfile() {
  // ...
}
```

## Documenting DTOs

Use `@ApiProperty` to document DTO properties:

```typescript
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: 'The email of the user',
    example: 'user@example.com'
  })
  email: string;
  
  @ApiProperty({
    description: 'The role of the user',
    example: 'user',
    enum: ['admin', 'user', 'owner']
  })
  role: string;
}
```

### Optional Properties

For optional properties:

```typescript
@ApiProperty({
  description: 'Optional description',
  required: false
})
description?: string;
```

### Enums

For enum values:

```typescript
@ApiProperty({
  enum: ['admin', 'user', 'owner'],
  description: 'User role'
})
role: string;
```

### Arrays

For array properties:

```typescript
@ApiProperty({
  type: [String],
  description: 'List of permissions'
})
permissions: string[];
```

## Helper Script

A helper script is available to automatically add Swagger decorators to DTOs:

```bash
npm run swagger:update
```

## Best Practices

1. Document all controllers and DTOs
2. Provide meaningful descriptions and examples
3. Document all possible responses, including errors
4. Keep the documentation up-to-date as the API evolves
5. Use proper types and formats
6. Include authentication requirements

## Additional Resources

- [NestJS Swagger Documentation](https://docs.nestjs.com/openapi/introduction)
- [OpenAPI Specification](https://swagger.io/specification/)
