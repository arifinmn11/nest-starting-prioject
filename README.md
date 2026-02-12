# NestJS Enterprise Backend Boilerplate

Enterprise-ready NestJS backend boilerplate with Clean Architecture, RBAC, JWT Authentication, Activity Logging, and comprehensive features for scalable applications.

## 🚀 Features

### Core Features
- ✅ **Clean Architecture** - Modular structure with clear separation of concerns
- ✅ **TypeScript** - Full type safety and modern JavaScript features
- ✅ **NestJS Latest** - Using the latest NestJS framework
- ✅ **Prisma ORM** - Type-safe database access with PostgreSQL
- ✅ **JWT Authentication** - Access + Refresh token with rotation
- ✅ **RBAC** - Role-Based Access Control with permission system
- ✅ **Role Hierarchy** - SUPER_ADMIN > ADMIN > EDITOR > USER
- ✅ **Soft Delete** - Preserve data with soft delete functionality
- ✅ **Audit Trail** - Automatic createdBy/updatedBy tracking
- ✅ **Activity Logging** - Async activity log tracking with BullMQ
- ✅ **API Versioning** - Support for /api/v1, /api/v2, etc.
- ✅ **Swagger Documentation** - Auto-generated API docs with JWT support
- ✅ **Global Response Format** - Consistent API response structure
- ✅ **Error Handling** - Centralized exception handling
- ✅ **Rate Limiting** - Redis-based rate limiting
- ✅ **Queue System** - BullMQ for background jobs
- ✅ **Pino Logger** - High-performance logging
- ✅ **Docker Support** - Full Docker and docker-compose setup
- ✅ **Security** - Helmet, CORS, input validation

## 📁 Project Structure

```
be/
├── prisma/
│   ├── migrations/          # Database migrations
│   ├── schema.prisma        # Database schema
│   └── seed.ts              # Database seeder
├── src/
│   ├── common/              # Shared utilities
│   │   ├── decorators/      # Custom decorators (@Roles, @Permissions, etc.)
│   │   ├── exceptions/      # Custom exceptions
│   │   ├── filters/         # Exception filters
│   │   ├── guards/          # Authentication & authorization guards
│   │   ├── interceptors/    # Request/response interceptors
│   │   └── utils/           # Utility functions
│   ├── config/              # Configuration files
│   │   ├── app.config.ts
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   ├── redis.config.ts
│   │   └── env.validation.ts
│   ├── infrastructure/      # External services
│   │   ├── prisma/          # Prisma service & base repository
│   │   ├── logger/          # Pino logger module
│   │   ├── redis/           # Redis service
│   │   └── queue/           # BullMQ queue processors
│   ├── modules/             # Feature modules
│   │   ├── auth/            # Authentication module
│   │   ├── user/            # User management
│   │   ├── role/            # Role management
│   │   ├── permission/      # Permission management
│   │   ├── post/            # Example post module
│   │   └── activity-log/    # Activity logging
│   ├── app.module.ts
│   └── main.ts
├── .env.example
├── .env
├── docker-compose.yml
├── Dockerfile
└── package.json
```

## 🛠️ Tech Stack

- **Framework**: NestJS
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Cache/Queue**: Redis, BullMQ
- **Authentication**: JWT, Passport
- **Validation**: class-validator, Zod
- **Documentation**: Swagger/OpenAPI
- **Logger**: Pino
- **Security**: Helmet, bcrypt
- **WebSocket**: Socket.IO (ready)

## 🔧 Prerequisites

- Node.js >= 20.x
- PostgreSQL >= 16.x
- Redis >= 7.x (or use Docker Compose)
- npm or yarn

## 🚀 Quick Start

### Option 1: Using Docker (Recommended)

1. **Clone and navigate to project**
```bash
cd /Users/muhammadnurarifin/Kantor/Project/payments/Netzme/Next-CMS/be
```

2. **Start Docker services**
```bash
docker-compose up -d
```

3. **Run migrations and seed**
```bash
docker-compose exec app npm run prisma:migrate
docker-compose exec app npm run prisma:seed
```

4. **Access the application**
- API: http://localhost:3000/api
- Swagger Docs: http://localhost:3000/api/docs

### Option 2: Local Development

1. **Install dependencies**
```bash
npm install
```

2. **Setup environment variables**
```bash
cp .env.example .env
```

Edit `.env` and set your database and Redis URLs.

3. **Start PostgreSQL and Redis**
```bash
# Using Docker for databases only
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:16-alpine
docker run -d -p 6379:6379 redis:7-alpine
```

4. **Generate Prisma client**
```bash
npm run prisma:generate
```

5. **Run migrations**
```bash
npm run prisma:migrate
```

6. **Seed database**
```bash
npm run prisma:seed
```

7. **Start development server**
```bash
npm run start:dev
```

## 📊 Database

### Migrations

```bash
# Create a new migration
npm run prisma:migrate

# Reset database (warning: deletes all data)
npm run db:reset

# View database in Prisma Studio
npm run prisma:studio
```

### Seeding

The seeder creates:
- **Roles**: SUPER_ADMIN, ADMIN, EDITOR, USER (with hierarchy)
- **Permissions**: For users and posts resources
- **Super Admin Account**:
  - Email: `admin@example.com`
  - Password: `Admin123!`

```bash
npm run prisma:seed
```

## 🔐 Authentication

### Register
```bash
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Login
```bash
POST /api/v1/auth/login
{
  "email": "admin@example.com",
  "password": "Admin123!"
}
```

Response:
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG..."
  }
}
```

### Using JWT Token
Add to request headers:
```
Authorization: Bearer <accessToken>
```

### Refresh Token
```bash
POST /api/v1/auth/refresh
{
  "refreshToken": "eyJhbG..."
}
```

## 🎯 RBAC (Role-Based Access Control)

### Role Hierarchy
```
SUPER_ADMIN (level 1000)
    ↓
  ADMIN (level 800)
    ↓
  EDITOR (level 500)
    ↓
   USER (level 100)
```

### Using Guards

```typescript
// Require specific roles
@Roles('ADMIN', 'SUPER_ADMIN')
@Get('admin-only')
adminRoute() { }

// Require specific permissions
@Permissions('users:create')
@Post('users')
createUser() { }

// Public route (skip authentication)
@Public()
@Get('public')
publicRoute() { }
```

## 📝 API Documentation

### Swagger UI
Access interactive API documentation at:
```
http://localhost:3000/api/docs
```

Features:
- All endpoints documented
- Try out API calls directly
- JWT authentication support
- Request/response examples
- Schema definitions

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Short-lived access tokens (15m), long-lived refresh tokens (7d)
- **Token Rotation**: Refresh tokens are rotated on use
- **Helmet**: Security headers
- **CORS**: Configurable allowed origins
- **Input Validation**: class-validator with whitelist
- **Rate Limiting**: Redis-based per user/IP
- **Soft Delete**: Data preservation
- **Activity Logging**: Track all user actions

## 📈 Activity Logging

All major actions are logged asynchronously:
- User registration
- Login/logout
- Create, update, delete operations
- Role assignments

View logs:
```bash
GET /api/v1/activity-logs?page=1&limit=10
```

## 🔄 Queue System

Background job processing using BullMQ:

- **Activity Log Queue**: Async logging
- **Email Queue**: Email sending (placeholder)

Add custom processors in `src/infrastructure/queue/processors/`

## 📦 Production Build

```bash
# Build
npm run build

# Run production
npm run start:prod
```

### Docker Production

```bash
# Build production image
docker build --target production -t nestjs-api:prod .

# Run production container
docker run -p 3000:3000 --env-file .env nestjs-api:prod
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 🛠️ Development

### Code Quality

```bash
# Linting
npm run lint

# Format code
npm run format
```

### Environment Variables

See `.env.example` for all available configuration options.

## 📚 Architecture

### Clean Architecture Layers

1. **Infrastructure Layer**
   - External services (Database, Redis, Logger)
   - Framework-specific implementations

2. **Common Layer**
   - Shared utilities, decorators, guards
   - Cross-cutting concerns

3. **Modules Layer**
   - Feature modules (Auth, User, Role, etc.)
   - Business logic and domain models

### Design Patterns

- **Repository Pattern**: Data access abstraction
- **Service Pattern**: Business logic encapsulation
- **DTO Pattern**: Data validation and transformation
- **Decorator Pattern**: Metadata and behavior extension
- **Strategy Pattern**: Authentication strategies

## 🌐 API Versioning

All routes are versioned:
```
/api/v1/auth/login
/api/v1/users
/api/v1/posts
```

To add v2 endpoints, specify version in controller:
```typescript
@Controller({ path: 'users', version: '2' })
```

## 🐛 Debugging

### View logs in Docker
```bash
docker-compose logs -f app
```

### Access Prisma Studio
```bash
npm run prisma:studio
```

### Redis CLI
```bash
docker-compose exec redis redis-cli
```

## 📄 License

UNLICENSED

## 👥 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 🙏 Support

For issues and questions, please open an issue in the repository.

---

**Built with ❤️ using NestJS**
