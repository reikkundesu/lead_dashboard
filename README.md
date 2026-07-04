# Lead Dashboard Setup Instructions

This project uses PostgreSQL locally and does not require Docker. Created in windows environment. 

## Install dependencies and run env script. 
```powershell
npm install
npm run setup:env
```

## Using pgAdmin
1. Install PostgreSQL from the official installer for windows
2. Save your 'postgres' user password.
3. Open pgAdmin.
4. Go to your running server then create a database named `lead_dashboard`. 
5. Update `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/lead_dashboard?schema=public"
```

## Option 2: psql
Run in command prompt/powershell:
```powershell
psql -U postgres -c "CREATE DATABASE lead_dashboard;"
```
## Migrate database and seed data. 
Run in command prompt/powershell:
```powershell
npm run db:migrate
npm run seed
```
#Run the development server. 
1. Run in command prompt/powershell:
```powershell
npm run dev
```
2. Access webpage in browser URL: localhost:3000

