# IsUnique Validator - Usage Guide

## Overview

The `@IsUnique()` decorator is a reusable custom validator that checks if a value is unique in the database. It works with any Prisma model and column.

## Basic Usage

### In Create DTOs

```typescript
import { IsUnique } from '../../../common/validators';

export class CreatePostDto {
  @IsUnique({ tableName: 'post', column: 'title' }, {
    message: 'Post title must be unique',
  })
  title: string;
}
```

### In Update DTOs

For update operations, you should exclude the current record from the uniqueness check:

```typescript
import { IsUnique } from '../../../common/validators';

export class UpdatePostDto {
  // Hidden property to pass the ID
  id?: string;

  @IsUnique({ 
    tableName: 'post', 
    column: 'title',
    excludeField: 'id' // Exclude current record
  }, {
    message: 'Post title must be unique',
  })
  title?: string;
}
```

## Options

### IsUniqueOptions

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `tableName` | string | ✅ | The Prisma model name (lowercase, e.g., 'post', 'user') |
| `column` | string | ✅ | The column name to check for uniqueness |
| `excludeField` | string | ❌ | Field name to exclude from check (for updates) |

### ValidationOptions

Standard class-validator options:

```typescript
@IsUnique({ tableName: 'post', column: 'title' }, {
  message: 'Custom error message',
  groups: ['create'],
  always: true,
})
```

## Examples

### User Email Uniqueness

```typescript
export class CreateUserDto {
  @IsUnique({ tableName: 'user', column: 'email' }, {
    message: 'Email already exists',
  })
  email: string;
}
```

### Role Name Uniqueness

```typescript
export class CreateRoleDto {
  @IsUnique({ tableName: 'role', column: 'name' }, {
    message: 'Role name already exists',
  })
  name: string;
}
```

### Multiple Unique Fields

```typescript
export class CreateUserDto {
  @IsUnique({ tableName: 'user', column: 'email' })
  email: string;

  @IsUnique({ tableName: 'user', column: 'username' })
  username: string;
}
```

## How It Works

1. **Async Validation**: The validator performs an async database query
2. **Soft Delete Support**: Automatically filters out soft-deleted records (`deletedAt: null`)
3. **Dynamic Table Access**: Uses Prisma's dynamic model access
4. **Update Support**: Can exclude current record when `excludeField` is provided

## Important Notes

- ⚠️ The validator only checks non-deleted records (where `deletedAt` is `null`)
- ⚠️ Table names must match Prisma model names (usually lowercase singular)
- ⚠️ The validator is registered globally in `app.module.ts`
- ⚠️ Empty values are allowed (use `@IsNotEmpty()` separately if required)

## Setup

The validator requires two things to work:

### 1. Global Provider Registration

The validator is registered globally in `app.module.ts`:

```typescript
providers: [
  // ... other providers
  IsUniqueConstraint,
]
```

### 2. Enable Dependency Injection for Class-Validator

In `main.ts`, we configure class-validator to use NestJS's DI container:

```typescript
import { useContainer } from 'class-validator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable DI for class-validator custom validators
  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  
  // ... rest of bootstrap
}
```

This allows the `IsUniqueConstraint` to inject `PrismaService` and access the database.

No additional setup is needed to use it in your DTOs!
