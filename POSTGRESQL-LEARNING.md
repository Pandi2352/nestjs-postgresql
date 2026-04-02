# Learning PostgreSQL — Hands-On Guide

This guide teaches you PostgreSQL concepts using this NestJS + Prisma project. Start the app first, then follow along.

---

## 1. Core Concepts

### What is PostgreSQL?
- An open-source **relational database** (RDBMS)
- Stores data in **tables** with **rows** and **columns**
- Uses **SQL** (Structured Query Language) to manage data
- Supports advanced features: JSON, full-text search, transactions, indexing

### Key Terminology

| Term        | Meaning                                      | Example in this project     |
|-------------|----------------------------------------------|-----------------------------|
| Database    | Container for all your data                  | `nestjs_crud`               |
| Table       | A structured collection of rows              | `User`                      |
| Row         | A single record                              | One user                    |
| Column      | A field in a table                           | `name`, `email`, `password` |
| Primary Key | Unique identifier for each row               | `id`                        |
| Schema      | Namespace for organizing tables              | `public` (default)          |
| Index       | Speed up lookups on a column                 | Auto-created on `email` (unique) |

---

## 2. Data Types

PostgreSQL has many data types. Here's what we use in the `User` table:

```sql
-- See this by running: \d "User" in psql
id        INTEGER        -- Whole numbers (auto-incremented)
email     VARCHAR        -- Variable-length text
name      VARCHAR        -- Variable-length text
password  VARCHAR        -- Variable-length text
isActive  BOOLEAN        -- true / false
createdAt TIMESTAMP(3)   -- Date + time with millisecond precision
updatedAt TIMESTAMP(3)   -- Auto-updated on changes
```

### Common PostgreSQL Data Types

| Type         | Description                  | Example              |
|--------------|------------------------------|----------------------|
| `INTEGER`    | Whole number                 | `42`                 |
| `SERIAL`     | Auto-incrementing integer    | `1, 2, 3...`        |
| `VARCHAR(n)` | Text up to n characters      | `'hello'`            |
| `TEXT`        | Unlimited text              | Long descriptions    |
| `BOOLEAN`    | true/false                  | `true`               |
| `TIMESTAMP`  | Date and time               | `2026-04-02 10:30:00`|
| `DECIMAL`    | Precise decimal number      | `19.99`              |
| `JSON/JSONB` | JSON data (JSONB is faster) | `{"key": "value"}`   |
| `UUID`       | Universally unique ID       | `a1b2c3d4-...`       |

---

## 3. SQL Basics — Practice with This Project

Connect to your database first:

```bash
psql -U postgres -d nestjs_crud
```

### CREATE — Insert Data

```sql
-- Insert a user
INSERT INTO "User" (name, email, password, "isActive", "createdAt", "updatedAt")
VALUES ('John Doe', 'john@example.com', 'secret123', true, NOW(), NOW());

-- Insert multiple users
INSERT INTO "User" (name, email, password, "isActive", "createdAt", "updatedAt")
VALUES
  ('Alice', 'alice@example.com', 'pass123', true, NOW(), NOW()),
  ('Bob', 'bob@example.com', 'pass456', true, NOW(), NOW());
```

### READ — Query Data

```sql
-- Get all users
SELECT * FROM "User";

-- Get specific columns
SELECT id, name, email FROM "User";

-- Filter with WHERE
SELECT * FROM "User" WHERE "isActive" = true;
SELECT * FROM "User" WHERE name = 'John Doe';

-- Pattern matching with LIKE
SELECT * FROM "User" WHERE email LIKE '%example.com';

-- Order results
SELECT * FROM "User" ORDER BY "createdAt" DESC;

-- Limit results
SELECT * FROM "User" LIMIT 5;

-- Count rows
SELECT COUNT(*) FROM "User";
```

### UPDATE — Modify Data

```sql
-- Update a user's name
UPDATE "User" SET name = 'John Smith' WHERE id = 1;

-- Deactivate a user
UPDATE "User" SET "isActive" = false WHERE id = 2;

-- Update multiple columns
UPDATE "User" SET name = 'Jane', email = 'jane@example.com' WHERE id = 1;
```

### DELETE — Remove Data

```sql
-- Delete a specific user
DELETE FROM "User" WHERE id = 3;

-- Delete all inactive users
DELETE FROM "User" WHERE "isActive" = false;

-- Delete ALL rows (careful!)
DELETE FROM "User";
```

---

## 4. How Prisma Maps to SQL

Every Prisma operation generates SQL. Here's the mapping:

| Prisma Code                           | Generated SQL                          |
|---------------------------------------|----------------------------------------|
| `prisma.user.create({data: {...}})`   | `INSERT INTO "User" (...) VALUES (...)` |
| `prisma.user.findMany()`             | `SELECT * FROM "User"`                 |
| `prisma.user.findUnique({where:{id:1}})` | `SELECT * FROM "User" WHERE id = 1` |
| `prisma.user.update({where, data})`  | `UPDATE "User" SET ... WHERE id = ...` |
| `prisma.user.delete({where:{id:1}})` | `DELETE FROM "User" WHERE id = 1`      |

### See the actual SQL Prisma generates

Add this to your `prisma.service.ts` temporarily:

```typescript
async onModuleInit() {
  await this.$connect();
  this.$on('query' as any, (e: any) => {
    console.log('Query: ' + e.query);
    console.log('Params: ' + e.params);
  });
}
```

---

## 5. Test the CRUD API

Start the server: `npm run start:dev`

### Create a User

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "password": "secret123"}'
```

### Get All Users

```bash
curl http://localhost:3000/api/users
```

### Get One User

```bash
curl http://localhost:3000/api/users/1
```

### Update a User

```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "John Smith"}'
```

### Delete a User

```bash
curl -X DELETE http://localhost:3000/api/users/1
```

### After each API call, check the database:

```sql
SELECT * FROM "User";
```

---

## 6. Constraints & Indexes

### What we have in the User table:

```sql
-- Primary Key: ensures each user has a unique id
id SERIAL PRIMARY KEY

-- Unique Constraint: no duplicate emails
email VARCHAR UNIQUE

-- Default Value: new users are active by default
"isActive" BOOLEAN DEFAULT true
```

### Try breaking a constraint:

```sql
-- This will FAIL (duplicate email)
INSERT INTO "User" (name, email, password, "isActive", "createdAt", "updatedAt")
VALUES ('Duplicate', 'john@example.com', 'pass', true, NOW(), NOW());
-- ERROR: duplicate key value violates unique constraint
```

---

## 7. Prisma Migrations

Migrations are version-controlled changes to your database schema.

### Create a migration

```bash
npx prisma migrate dev --name describe_your_change
```

### What happens:
1. Prisma compares your `schema.prisma` with the current database
2. Generates a SQL migration file in `prisma/migrations/`
3. Applies it to the database
4. Regenerates the Prisma Client

### Example: Add a `phone` column

1. Edit `prisma/schema.prisma`:
   ```prisma
   model User {
     id        Int      @id @default(autoincrement())
     email     String   @unique
     name      String
     password  String
     phone     String?              // <-- NEW (? means optional)
     isActive  Boolean  @default(true)
     createdAt DateTime @default(now())
     updatedAt DateTime @updatedAt
   }
   ```

2. Run migration:
   ```bash
   npx prisma migrate dev --name add_phone_field
   ```

3. Check the generated SQL in `prisma/migrations/` folder

### Other useful Prisma commands

```bash
npx prisma studio          # Open visual database browser at localhost:5555
npx prisma db pull          # Pull existing database schema into schema.prisma
npx prisma db push          # Push schema changes without creating a migration
npx prisma migrate reset    # Reset database (delete all data + re-run migrations)
```

---

## 8. Advanced PostgreSQL Concepts to Explore Next

### Relations (Foreign Keys)
```prisma
// Add to schema.prisma later
model Post {
  id       Int    @id @default(autoincrement())
  title    String
  content  String
  author   User   @relation(fields: [authorId], references: [id])
  authorId Int
}

model User {
  // ... existing fields
  posts Post[]
}
```

```sql
-- SQL equivalent
CREATE TABLE "Post" (
  id SERIAL PRIMARY KEY,
  title VARCHAR NOT NULL,
  content VARCHAR NOT NULL,
  "authorId" INTEGER REFERENCES "User"(id)
);
```

### Joins
```sql
-- Get users with their posts
SELECT u.name, p.title
FROM "User" u
JOIN "Post" p ON u.id = p."authorId";
```

### Transactions
```sql
-- All or nothing — both succeed or both fail
BEGIN;
  UPDATE "User" SET name = 'Updated' WHERE id = 1;
  DELETE FROM "Post" WHERE "authorId" = 1;
COMMIT;
```

### Aggregations
```sql
SELECT COUNT(*) FROM "User";                    -- Total users
SELECT COUNT(*) FROM "User" WHERE "isActive" = true;  -- Active users
SELECT MIN("createdAt") FROM "User";            -- Oldest user
SELECT MAX("createdAt") FROM "User";            -- Newest user
```

---

## 9. Learning Path

1. **Now** — Set up PostgreSQL, run this project, test CRUD via API + psql
2. **Week 1** — Practice SQL queries (SELECT, WHERE, ORDER BY, LIMIT)
3. **Week 2** — Add a `Post` model with relations, learn JOINs
4. **Week 3** — Learn transactions, indexes, and query performance
5. **Week 4** — Explore JSON columns, full-text search, and views
6. **Ongoing** — Build more features in this project to practice

---

## 10. Helpful Resources

- **PostgreSQL Docs**: https://www.postgresql.org/docs/current/
- **Prisma Docs**: https://www.prisma.io/docs
- **SQL Practice**: https://pgexercises.com/
- **Prisma Studio**: Run `npx prisma studio` to visually browse your data
