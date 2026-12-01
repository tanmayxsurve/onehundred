# Cloudflare Deployment Guide for onehundred

This guide explains how to deploy the onehundred platform to Cloudflare Pages with D1 database integration.

## Prerequisites

- Cloudflare account
- Wrangler CLI installed (`npm install -g wrangler`)
- GitHub repository set up

## Step 1: Initialize Cloudflare D1 Database

```bash
# Login to Cloudflare
wrangler login

# Create a new D1 database
wrangler d1 create onehundred_spaces

# This will output a database_id - add it to wrangler.toml
```

## Step 2: Create Database Schema

```bash
# Execute the schema to create tables
wrangler d1 execute onehundred_spaces --file=schema.sql

# Verify tables were created
wrangler d1 execute onehundred_spaces --command="SELECT COUNT(*) FROM spaces;"
```

## Step 3: Update wrangler.toml

The file already includes D1 binding:

```toml
[[d1_databases]]
binding = "DB"
database_name = "onehundred_spaces"
database_id = "YOUR_DATABASE_ID"
```

## Step 4: Deploy to Cloudflare Pages

### Option A: Using GitHub Integration (Recommended)

1. Go to Cloudflare Dashboard → Pages
2. Connect your GitHub repository
3. Configure build settings:
   - **Framework preset**: Next.js
   - **Build command**: `npm run build`
   - **Build output directory**: `.next`

4. Add environment variables in Cloudflare Dashboard:
   - `DATABASE_ID`: Your D1 database ID

5. Deploy automatically on git push

### Option B: Manual Deployment with Wrangler

```bash
# Build the Next.js app
npm run build

# Deploy to Cloudflare
wrangler deploy
```

## Step 5: Verify Database Connection

After deployment:

1. Visit your Cloudflare Pages URL
2. Click "How it works" → check scroll works
3. Go to claim page and test the full flow
4. Payment should save to D1 database

Check database:
```bash
wrangler d1 execute onehundred_spaces --command="SELECT * FROM spaces WHERE status='claimed';"
```

## Environment Variables

Add these to your Cloudflare Pages project settings:

```
DATABASE_ID=your_d1_database_id
NODE_ENV=production
```

## API Endpoints

### GET /api/spaces
Returns all spaces from D1 database

**Response:**
```json
[
  {
    "id": 1,
    "number": "001",
    "price": 5,
    "status": "claimed",
    "owner_name": "Acme Corp",
    "owner_link": "https://acme.example.com",
    "owner_description": "Building the future of work",
    "owner_icon": "https://...",
    "claimed_at": "2026-12-01T03:30:00.000Z"
  }
]
```

### POST /api/checkout
Claims a space and updates the database

**Request:**
```json
{
  "space": 2,
  "name": "My Company",
  "url": "https://mycompany.com",
  "description": "My company description",
  "icon": "https://mycompany.com/favicon.ico",
  "price": 10
}
```

**Response:**
```json
{
  "success": true,
  "space": 2,
  "message": "Space claimed successfully"
}
```

## Troubleshooting

### Database not connecting
- Check `DATABASE_ID` in wrangler.toml
- Verify D1 database exists: `wrangler d1 list`
- Check Cloudflare account has D1 enabled

### Pages deployment fails
- Check build logs in Cloudflare Dashboard
- Ensure all dependencies are in package.json
- Verify environment variables are set

### Spaces not showing
- Check database has data: `wrangler d1 execute onehundred_spaces --command="SELECT COUNT(*) FROM spaces;"`
- Verify API is returning data: Visit `/api/spaces` in browser

## Scaling

For production:
1. Set up monitoring in Cloudflare Analytics
2. Enable caching on static assets
3. Set up error tracking with Sentry or similar
4. Regular database backups

## Costs

- Cloudflare Pages: Free tier includes 500 deployments/month
- D1 Database: Free tier includes up to 1M requests/day
- Expected monthly cost: $0 (free tier covers typical usage)
