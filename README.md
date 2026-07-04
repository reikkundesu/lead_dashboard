# The Stack
* Frontend: React + TypeScript + Tailwind CSS
* Backend: Node.js + Express + TypeScript
* Database: PostgreSQL
* ORM: Prisma
* Validation: Zod
* Testing: Vitest + Supertest
* Package Manager: npm

I also used AI as an assistant for the development. 

# Lead Dashboard Setup Instructions

This project uses PostgreSQL locally and does not require Docker. Created in windows environment. 

## Install dependencies and run env script. 
```powershell
npm install
npm run setup:env
```

## Create the database.
### Option #1: Using pgAdmin
1. Install PostgreSQL from the official installer for windows
2. Save your 'postgres' user password.
3. Open pgAdmin.
4. Go to your running server then create a database named `lead_dashboard`. 
5. Update `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/lead_dashboard?schema=public"
```
### Option #2: Using psql command
Run command in project root:
```powershell
psql -U postgres -c "CREATE DATABASE lead_dashboard;"
```

## Migrate database and seed data. 
Run command in project root:
```powershell
npm run db:migrate
npm run seed
```
## Run the development server. 
1. Run command project root:
```powershell
npm run dev
```
2. Access webpage in browser URL: `localhost:3000`


# Common Connection Problems

### Password authentication failed

Edit `backend/.env` and make sure the password in `DATABASE_URL` matches your PostgreSQL password.

### Port 5432 already in use

PostgreSQL may already be running, which is usually okay. If another app is using port 5432, change your PostgreSQL port and update the `DATABASE_URL`.

### Database does not exist

Create it first:

```powershell
psql -U postgres -c "CREATE DATABASE lead_dashboard;"
```
