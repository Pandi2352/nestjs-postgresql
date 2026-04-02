# PostgreSQL Setup Guide - Windows

## Step 1: Download PostgreSQL

1. Go to https://www.postgresql.org/download/windows/
2. Click **"Download the installer"** (by EDB)
3. Choose the latest version (PostgreSQL 16+)
4. Select **Windows x86-64**
5. Download and run the installer

## Step 2: Installation

During installation you'll see these screens:

1. **Installation Directory** — Keep default: `C:\Program Files\PostgreSQL\16`
2. **Select Components** — Check all:
   - PostgreSQL Server
   - pgAdmin 4 (GUI tool)
   - Stack Builder (optional)
   - Command Line Tools
3. **Data Directory** — Keep default
4. **Password** — Set a password for the `postgres` superuser
   > **IMPORTANT: Remember this password!** You'll need it for your `.env` file
5. **Port** — Keep default: `5432`
6. **Locale** — Keep default
7. Click **Next** through to install

## Step 3: Verify Installation

Open a terminal (CMD or PowerShell) and run:

```bash
psql --version
```

If it says "not recognized", add PostgreSQL to your PATH:

1. Open **System Environment Variables**
   - Press `Win + R` → type `sysdm.cpl` → Advanced → Environment Variables
2. Under **System variables**, find `Path` → Edit
3. Add: `C:\Program Files\PostgreSQL\16\bin`
4. Click OK, restart your terminal

Now verify again:

```bash
psql --version
# Should show: psql (PostgreSQL) 16.x
```

## Step 4: Create Your Database

Open terminal and connect to PostgreSQL:

```bash
psql -U postgres
```

Enter your password when prompted. Then run:

```sql
-- Create the database for this project
CREATE DATABASE nestjs_crud;

-- Verify it was created
\l

-- Exit psql
\q
```

## Step 5: Update .env File

Open `.env` in this project and set your connection string:

```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/nestjs_crud?schema=public"
```

Replace `YOUR_PASSWORD` with the password you set during installation.

### Connection String Format

```
postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=SCHEMA
```

| Part       | Value       | Description                     |
|------------|-------------|---------------------------------|
| USER       | `postgres`  | Default superuser               |
| PASSWORD   | your password | Set during installation        |
| HOST       | `localhost` | Running on your machine         |
| PORT       | `5432`      | Default PostgreSQL port         |
| DATABASE   | `nestjs_crud` | The database we created       |
| SCHEMA     | `public`    | Default schema                  |

## Step 6: Run Prisma Migration

```bash
npx prisma migrate dev --name init
```

This will:
- Create the `User` table in your database
- Generate the Prisma Client

## Step 7: Start the App

```bash
npm run start:dev
```

Your API is now running at `http://localhost:3000/api`

---

## Useful PostgreSQL Commands

### psql CLI

```bash
psql -U postgres                  # Connect as postgres user
psql -U postgres -d nestjs_crud   # Connect directly to a database
```

### Inside psql

```sql
\l                    -- List all databases
\c nestjs_crud        -- Connect to a database
\dt                   -- List all tables
\d "User"             -- Describe a table (show columns)
\du                   -- List all users/roles
\q                    -- Quit psql
```

---

## pgAdmin 4 (GUI Alternative)

If you prefer a visual tool:

1. Open **pgAdmin 4** from Start Menu
2. Set a master password
3. Expand **Servers → PostgreSQL 16**
4. Enter your postgres password
5. Right-click **Databases → Create → Database**
6. Name it `nestjs_crud` → Save

You can browse tables, run queries, and see data visually here.

---

## Troubleshooting

### "Connection refused" error
- Make sure PostgreSQL service is running
- Open **Services** (Win + R → `services.msc`)
- Find **postgresql-x64-16** → Right-click → Start

### "Password authentication failed"
- Double-check the password in your `.env`
- You can reset it: `psql -U postgres` then `ALTER USER postgres PASSWORD 'newpassword';`

### "Database does not exist"
- Make sure you created it: `CREATE DATABASE nestjs_crud;`

### Port already in use
- Check if another PostgreSQL instance is running
- Or change the port in `.env` and `postgresql.conf`
