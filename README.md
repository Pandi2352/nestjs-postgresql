# NestJS + PostgreSQL + Prisma — Learning Project

A hands-on project for learning PostgreSQL through a NestJS REST API with Prisma ORM.

## Tech Stack

- **NestJS** — Node.js backend framework
- **PostgreSQL** — Relational database
- **Prisma** — ORM (Object-Relational Mapping)
- **TypeScript** — Type-safe JavaScript
- **class-validator** — Request validation

## Project Structure

```
src/
├── main.ts                        # App entry point (validation, /api prefix)
├── app.module.ts                  # Root module
├── prisma/
│   ├── prisma.module.ts           # Global database module
│   └── prisma.service.ts          # Prisma client service
├── users/
│   ├── dto/                       # Create & Update validation
│   ├── users.controller.ts        # User endpoints
│   ├── users.service.ts           # User business logic
│   └── users.module.ts
├── posts/
│   ├── dto/                       # Create & Update validation
│   ├── posts.controller.ts        # Post endpoints
│   ├── posts.service.ts           # Post business logic
│   └── posts.module.ts
└── categories/
    ├── dto/                       # Create & Update validation
    ├── categories.controller.ts   # Category endpoints
    ├── categories.service.ts      # Category business logic
    └── categories.module.ts
prisma/
└── schema.prisma                  # Database models & relations
```

## Database Models & Relations

```
┌──────────┐       ┌──────────┐       ┌────────────┐
│   User   │──1:N──│   Post   │──N:M──│  Category  │
└──────────┘       └──────────┘       └────────────┘
```

- **One-to-Many**: User → Posts (one user writes many posts)
- **Many-to-Many**: Posts ↔ Categories (via join table `CategoriesOnPosts`)

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL installed and running ([Setup Guide](./POSTGRESQL-SETUP-GUIDE.md))

### 1. Install dependencies

```bash
npm install
```

### 2. Configure database

Edit `.env` with your PostgreSQL credentials:

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/nestjs_crud?schema=public"
```

### 3. Create database

```bash
psql -U postgres
CREATE DATABASE nestjs_crud;
\q
```

### 4. Run migrations

```bash
npx prisma migrate dev --name init
```

### 5. Start the server

```bash
npm run start:dev
```

App runs at `http://localhost:3000/api`

## API Endpoints

### Users

| Method   | Endpoint          | Description              |
|----------|-------------------|--------------------------|
| `POST`   | `/api/users`      | Create user              |
| `GET`    | `/api/users`      | List users (with posts)  |
| `GET`    | `/api/users/:id`  | Get user (with posts)    |
| `PATCH`  | `/api/users/:id`  | Update user              |
| `DELETE` | `/api/users/:id`  | Delete user              |

### Posts

| Method   | Endpoint                | Description                   |
|----------|-------------------------|-------------------------------|
| `POST`   | `/api/posts`            | Create post (with categories) |
| `GET`    | `/api/posts`            | List posts (with relations)   |
| `GET`    | `/api/posts/:id`        | Get post (full details)       |
| `PATCH`  | `/api/posts/:id`        | Update post                   |
| `DELETE` | `/api/posts/:id`        | Delete post                   |
| `GET`    | `/api/posts/author/:id` | Get posts by author           |

### Categories

| Method   | Endpoint              | Description                |
|----------|-----------------------|----------------------------|
| `POST`   | `/api/categories`     | Create category            |
| `GET`    | `/api/categories`     | List categories (w/ posts) |
| `GET`    | `/api/categories/:id` | Get category (w/ posts)    |
| `PATCH`  | `/api/categories/:id` | Update category            |
| `DELETE` | `/api/categories/:id` | Delete category            |

## Example API Calls

```bash
# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@example.com", "password": "secret123"}'

# Create a category
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{"name": "Tech"}'

# Create a post with categories
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn PostgreSQL", "content": "Relations are powerful", "authorId": 1, "categoryIds": [1]}'

# Get user with their posts
curl http://localhost:3000/api/users/1
```

## Useful Commands

```bash
npm run start:dev        # Start in watch mode
npx prisma studio        # Visual database browser (localhost:5555)
npx prisma migrate dev   # Create & apply migration
npx prisma generate      # Regenerate Prisma client
```

## Learning Guides

| Guide | What you'll learn |
|-------|-------------------|
| [PostgreSQL Setup Guide](./POSTGRESQL-SETUP-GUIDE.md) | Install PostgreSQL on Windows, create database, configure connection |
| [PostgreSQL Learning](./POSTGRESQL-LEARNING.md) | SQL basics, data types, CRUD queries, Prisma-to-SQL mapping |
| [Relations Learning](./RELATIONS-LEARNING.md) | One-to-many, many-to-many, JOINs, foreign keys, cascade delete |

## Learning Path

1. **Level 1** — Basic CRUD with single table (User)
2. **Level 2** — Relations, JOINs, foreign keys (Post + Category)
3. **Level 3** — Authentication, pagination, filtering
4. **Level 4** — Indexing, transactions, aggregations
5. **Level 5** — Seeding, migrations, backups
