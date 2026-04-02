# Level 2: Learning Relations in PostgreSQL

Relations are how tables connect to each other. This is the **most important concept** in relational databases.

---

## What We Built

```
┌──────────┐       ┌──────────┐       ┌────────────┐
│   User   │──1:N──│   Post   │──N:M──│  Category  │
└──────────┘       └──────────┘       └────────────┘
  One user           A post can         A category
  has many           belong to          can have
  posts              many categories    many posts
```

### 3 Types of Relations

| Type        | Example                          | SQL Concept   |
|-------------|----------------------------------|---------------|
| One-to-Many | 1 User → many Posts              | Foreign Key   |
| Many-to-One | Many Posts → 1 User              | Foreign Key   |
| Many-to-Many| Posts ↔ Categories               | Join Table    |

---

## 1. One-to-Many (User → Posts)

**Concept**: One user can write many posts. Each post belongs to exactly one user.

### How it works in the database

```sql
-- The "Post" table has a column "authorId" that points to "User".id
-- This is called a FOREIGN KEY

CREATE TABLE "Post" (
  id SERIAL PRIMARY KEY,
  title VARCHAR NOT NULL,
  content VARCHAR NOT NULL,
  published BOOLEAN DEFAULT false,
  "authorId" INTEGER NOT NULL,

  -- This line creates the relationship:
  FOREIGN KEY ("authorId") REFERENCES "User"(id)
);
```

### In Prisma schema

```prisma
model User {
  id    Int    @id @default(autoincrement())
  posts Post[] // ← This side has the array (one-to-MANY)
}

model Post {
  id       Int  @id @default(autoincrement())
  author   User @relation(fields: [authorId], references: [id])
  authorId Int  // ← This is the foreign key column
}
```

### Key rule: The foreign key goes on the "many" side
- User (one) ← no foreign key here
- Post (many) ← `authorId` foreign key here

### Practice SQL

```sql
-- Connect to your database
psql -U postgres -d nestjs_crud

-- Insert a user
INSERT INTO "User" (name, email, password, "isActive", "createdAt", "updatedAt")
VALUES ('Alice', 'alice@example.com', 'pass123', true, NOW(), NOW());

-- Insert posts for that user (authorId = 1)
INSERT INTO "Post" (title, content, published, "authorId", "createdAt", "updatedAt")
VALUES
  ('First Post', 'Hello World!', true, 1, NOW(), NOW()),
  ('Second Post', 'Learning SQL', false, 1, NOW(), NOW());

-- Get all posts by Alice
SELECT * FROM "Post" WHERE "authorId" = 1;

-- Get user with their post count
SELECT u.name, COUNT(p.id) as post_count
FROM "User" u
LEFT JOIN "Post" p ON u.id = p."authorId"
GROUP BY u.name;
```

### Test via API

```bash
# 1. Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@example.com", "password": "pass123"}'

# 2. Create a post for that user (authorId = 1)
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title": "My First Post", "content": "Hello World!", "authorId": 1}'

# 3. Get the user — now includes their posts!
curl http://localhost:3000/api/users/1

# 4. Get all posts — includes author info
curl http://localhost:3000/api/posts
```

---

## 2. Many-to-Many (Posts ↔ Categories)

**Concept**: A post can have many categories (e.g., "Tech" + "Tutorial"). A category can have many posts.

### The problem
You can't put a foreign key on either side — both sides have "many". Solution: **a join table**.

### How it works in the database

```sql
-- The join table connects Post and Category
CREATE TABLE "CategoriesOnPosts" (
  "postId"     INTEGER REFERENCES "Post"(id),
  "categoryId" INTEGER REFERENCES "Category"(id),
  "assignedAt" TIMESTAMP DEFAULT NOW(),

  PRIMARY KEY ("postId", "categoryId")  -- Composite key: each pair is unique
);
```

```
Post Table          Join Table              Category Table
┌────┬──────────┐   ┌────────┬────────────┐   ┌────┬──────────┐
│ id │ title    │   │ postId │ categoryId │   │ id │ name     │
├────┼──────────┤   ├────────┼────────────┤   ├────┼──────────┤
│ 1  │ Post A   │───│ 1      │ 1          │───│ 1  │ Tech     │
│ 2  │ Post B   │   │ 1      │ 2          │   │ 2  │ Tutorial │
│    │          │   │ 2      │ 1          │   │    │          │
└────┴──────────┘   └────────┴────────────┘   └────┴──────────┘

Post A → Tech, Tutorial (two categories)
Post B → Tech (one category)
Tech   → Post A, Post B (two posts)
```

### In Prisma schema

```prisma
model Post {
  categories CategoriesOnPosts[]
}

model Category {
  posts CategoriesOnPosts[]
}

// Explicit join table
model CategoriesOnPosts {
  post       Post     @relation(fields: [postId], references: [id])
  postId     Int
  category   Category @relation(fields: [categoryId], references: [id])
  categoryId Int

  @@id([postId, categoryId])  // Composite primary key
}
```

### Practice SQL

```sql
-- Create categories
INSERT INTO "Category" (name, "createdAt") VALUES ('Tech', NOW());
INSERT INTO "Category" (name, "createdAt") VALUES ('Tutorial', NOW());
INSERT INTO "Category" (name, "createdAt") VALUES ('News', NOW());

-- Assign categories to a post (post 1 gets Tech + Tutorial)
INSERT INTO "CategoriesOnPosts" ("postId", "categoryId", "assignedAt")
VALUES (1, 1, NOW()), (1, 2, NOW());

-- Get all categories for post 1
SELECT c.name
FROM "Category" c
JOIN "CategoriesOnPosts" cp ON c.id = cp."categoryId"
WHERE cp."postId" = 1;

-- Get all posts in the "Tech" category
SELECT p.title
FROM "Post" p
JOIN "CategoriesOnPosts" cp ON p.id = cp."postId"
JOIN "Category" c ON c.id = cp."categoryId"
WHERE c.name = 'Tech';
```

### Test via API

```bash
# 1. Create categories
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{"name": "Tech"}'

curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{"name": "Tutorial"}'

# 2. Create a post WITH categories (categoryIds = [1, 2])
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn PostgreSQL", "content": "Relations are cool", "authorId": 1, "categoryIds": [1, 2]}'

# 3. Get the post — includes categories
curl http://localhost:3000/api/posts/1

# 4. Get a category — includes all its posts
curl http://localhost:3000/api/categories/1

# 5. Update post categories (replace with just Tech)
curl -X PATCH http://localhost:3000/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{"categoryIds": [1]}'
```

---

## 3. JOINs Explained

JOINs combine rows from two or more tables based on a related column.

### Types of JOINs

```sql
-- INNER JOIN: Only rows that match in BOTH tables
-- "Show me users who have written posts"
SELECT u.name, p.title
FROM "User" u
INNER JOIN "Post" p ON u.id = p."authorId";

-- LEFT JOIN: ALL rows from left table + matching from right
-- "Show me ALL users, even those with no posts"
SELECT u.name, p.title
FROM "User" u
LEFT JOIN "Post" p ON u.id = p."authorId";

-- RIGHT JOIN: ALL rows from right table + matching from left
-- (Rarely used — just swap the tables and use LEFT JOIN)

-- FULL JOIN: ALL rows from both tables
SELECT u.name, p.title
FROM "User" u
FULL JOIN "Post" p ON u.id = p."authorId";
```

### Visual explanation

```
User Table:          Post Table:
┌────┬───────┐       ┌────┬────────┬──────────┐
│ id │ name  │       │ id │ title  │ authorId │
├────┼───────┤       ├────┼────────┼──────────┤
│ 1  │ Alice │       │ 1  │ Post A │ 1        │
│ 2  │ Bob   │       │ 2  │ Post B │ 1        │
│ 3  │ Carol │       │ 3  │ Post C │ 2        │
└────┴───────┘       └────┴────────┴──────────┘

INNER JOIN result:        LEFT JOIN result:
┌───────┬────────┐        ┌───────┬────────┐
│ name  │ title  │        │ name  │ title  │
├───────┼────────┤        ├───────┼────────┤
│ Alice │ Post A │        │ Alice │ Post A │
│ Alice │ Post B │        │ Alice │ Post B │
│ Bob   │ Post C │        │ Bob   │ Post C │
└───────┴────────┘        │ Carol │ NULL   │  ← Carol has no posts
                          └───────┴────────┘
```

### Practice these JOINs

```sql
-- 1. Get all posts with author name
SELECT p.title, u.name as author
FROM "Post" p
JOIN "User" u ON p."authorId" = u.id;

-- 2. Get all users with their post count (including users with 0 posts)
SELECT u.name, COUNT(p.id) as total_posts
FROM "User" u
LEFT JOIN "Post" p ON u.id = p."authorId"
GROUP BY u.id, u.name;

-- 3. Get posts with their categories (3-table JOIN)
SELECT p.title, c.name as category
FROM "Post" p
JOIN "CategoriesOnPosts" cp ON p.id = cp."postId"
JOIN "Category" c ON cp."categoryId" = c.id;

-- 4. Full report: user → posts → categories
SELECT u.name as author, p.title, c.name as category
FROM "User" u
JOIN "Post" p ON u.id = p."authorId"
JOIN "CategoriesOnPosts" cp ON p.id = cp."postId"
JOIN "Category" c ON cp."categoryId" = c.id
ORDER BY u.name, p.title;
```

---

## 4. Cascade Delete

**What happens when you delete a user who has posts?**

Without cascade: ERROR — can't delete user because posts reference them.
With cascade: Deleting the user also deletes their posts.

```sql
-- This will FAIL if user has posts (foreign key constraint)
DELETE FROM "User" WHERE id = 1;
-- ERROR: update or delete violates foreign key constraint

-- You must delete posts first, then the user
DELETE FROM "Post" WHERE "authorId" = 1;
DELETE FROM "User" WHERE id = 1;
```

In our schema, `CategoriesOnPosts` has `onDelete: Cascade` — so deleting a post automatically removes its category connections.

---

## 5. How Prisma Handles Relations vs Raw SQL

| What you want                    | Prisma                                           | Raw SQL                                    |
|----------------------------------|--------------------------------------------------|--------------------------------------------|
| Get user with posts              | `findUnique({ include: { posts: true } })`       | `SELECT ... JOIN`                          |
| Create post for user             | `create({ data: { authorId: 1 } })`              | `INSERT INTO "Post" ... VALUES (..., 1)`   |
| Get posts in a category          | `findMany({ where: { categories: { some } } })`  | `SELECT ... JOIN ... JOIN ... WHERE`       |
| Connect existing category        | `{ category: { connect: { id: 1 } } }`           | `INSERT INTO "CategoriesOnPosts" ...`      |

Prisma simplifies the SQL, but understanding the SQL helps you debug and optimize.

---

## 6. All API Endpoints

### Users
| Method   | Endpoint              | Description                     |
|----------|-----------------------|---------------------------------|
| `POST`   | `/api/users`          | Create user                     |
| `GET`    | `/api/users`          | List users (with their posts)   |
| `GET`    | `/api/users/:id`      | Get user (with posts)           |
| `PATCH`  | `/api/users/:id`      | Update user                     |
| `DELETE` | `/api/users/:id`      | Delete user                     |

### Posts
| Method   | Endpoint                   | Description                     |
|----------|----------------------------|---------------------------------|
| `POST`   | `/api/posts`               | Create post (with categories)   |
| `GET`    | `/api/posts`               | List posts (with author + cats) |
| `GET`    | `/api/posts/:id`           | Get post (full details)         |
| `PATCH`  | `/api/posts/:id`           | Update post (change categories) |
| `DELETE` | `/api/posts/:id`           | Delete post                     |
| `GET`    | `/api/posts/author/:id`    | Get all posts by an author      |

### Categories
| Method   | Endpoint              | Description                     |
|----------|-----------------------|---------------------------------|
| `POST`   | `/api/categories`     | Create category                 |
| `GET`    | `/api/categories`     | List categories (with posts)    |
| `GET`    | `/api/categories/:id` | Get category (with posts)       |
| `PATCH`  | `/api/categories/:id` | Update category                 |
| `DELETE` | `/api/categories/:id` | Delete category                 |

---

## 7. Practice Exercises

Try these to test your understanding:

1. **Create 3 users, 5 posts, and 3 categories** via the API
2. **Assign categories** to posts when creating them
3. **Write a SQL query** that shows: which category has the most posts?
   ```sql
   SELECT c.name, COUNT(cp."postId") as post_count
   FROM "Category" c
   LEFT JOIN "CategoriesOnPosts" cp ON c.id = cp."categoryId"
   GROUP BY c.id, c.name
   ORDER BY post_count DESC;
   ```
4. **Write a SQL query** that shows: which user has written the most published posts?
   ```sql
   SELECT u.name, COUNT(p.id) as published_count
   FROM "User" u
   LEFT JOIN "Post" p ON u.id = p."authorId" AND p.published = true
   GROUP BY u.id, u.name
   ORDER BY published_count DESC;
   ```
5. **Try deleting a user** who has posts — observe the error, then delete posts first

---

## Next: Level 3

Once you're comfortable with relations and JOINs, move on to:
- **Authentication** — hash passwords, JWT tokens
- **Pagination** — `skip` / `take` for large datasets
- **Filtering** — query params like `?published=true&author=1`
