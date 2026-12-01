# Cloudflare D1 Setup Guide

## Prerequisites
- Cloudflare account
- Wrangler CLI installed (`npm install -D wrangler`)
- Already installed in this project ✓

## Step-by-Step Setup

### 1. Authenticate with Cloudflare
```bash
npx wrangler login
```
This opens your browser to authenticate and authorize Wrangler.

### 2. Create D1 Database
```bash
npx wrangler d1 create onehundred_spaces
```

This will output something like:
```
🌍 Mapping routes for account xxxxxxx...
💾 Creating D1 database onehundred_spaces...
✅ Successfully created DB at xxxxxxx
```

**Save the database ID** - you'll need it for the next step.

### 3. Update wrangler.toml
Replace `YOUR_DATABASE_ID` in `wrangler.toml` with the actual ID:

```toml
[[d1_databases]]
binding = "DB"
database_name = "onehundred_spaces"
database_id = "YOUR_DATABASE_ID"
```

### 4. Initialize Database Schema
```bash
npx wrangler d1 execute onehundred_spaces --file=./schema.sql
```

This creates the `spaces` table and populates it with 100 spaces.

### 5. Verify Database
```bash
npx wrangler d1 execute onehundred_spaces --command="SELECT COUNT(*) as total FROM spaces"
```

Should return: `total: 100`

## Local Development

To use D1 locally, you need to run Wrangler alongside Next.js:

```bash
# Terminal 1: Start Wrangler (D1 local server)
npx wrangler dev --local

# Terminal 2: Start Next.js dev server
npm run dev
```

## Integration with Next.js

### For Vercel Deployment:
Next.js API routes can query D1 via:

```typescript
const db = getRequestContext().env.DB;
const result = await db.prepare('SELECT * FROM spaces ORDER BY id').all();
```

### Current Status:
- ✅ Schema ready (`schema.sql`)
- ✅ Wrangler configured (`wrangler.toml`)
- ⏳ Database binding pending (complete steps 1-4 above)
- ⏳ API routes ready to connect (marked with TODO comments)

## Next Steps
1. Run `npx wrangler login`
2. Run `npx wrangler d1 create onehundred_spaces`
3. Update `wrangler.toml` with the database ID
4. Run `npx wrangler d1 execute onehundred_spaces --file=./schema.sql`
5. Update API routes to remove TODO comments and use real D1 binding

## Useful Commands

```bash
# View all databases
npx wrangler d1 list

# Query database
npx wrangler d1 execute onehundred_spaces --command="SELECT * FROM spaces LIMIT 5"

# View database schema
npx wrangler d1 execute onehundred_spaces --command="PRAGMA table_info(spaces)"

# Insert sample data
npx wrangler d1 execute onehundred_spaces --command="UPDATE spaces SET status='claimed', owner_name='Test' WHERE id=1"
```
