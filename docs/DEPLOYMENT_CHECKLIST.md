# Cloudflare Deployment Checklist

Follow these steps to deploy onehundred to Cloudflare Pages with D1 database.

## ✅ Pre-Deployment Checklist

- [x] Code pushed to GitHub
- [x] localStorage removed from all code
- [x] D1 database integration implemented
- [x] Edge runtime configured for API routes
- [x] Documentation complete

## 📦 Step 1: Install Wrangler CLI

```bash
npm install -g wrangler

# Verify installation
wrangler --version
```

## 🔐 Step 2: Login to Cloudflare

```bash
wrangler login
```

This opens your browser to authenticate with Cloudflare.

## 🗄️ Step 3: Create D1 Database

```bash
# Create the database
wrangler d1 create onehundred_spaces
```

**Expected output:**
```
✅ Successfully created DB 'onehundred_spaces'

[[d1_databases]]
binding = "DB"
database_name = "onehundred_spaces"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**IMPORTANT**: Copy the `database_id` from the output!

## 📝 Step 4: Update wrangler.toml

Replace the database_id in `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "onehundred_spaces"
database_id = "YOUR_DATABASE_ID_FROM_STEP_3"
```

## 🏗️ Step 5: Initialize Database Schema

```bash
# Execute the schema file to create tables and insert 100 spaces
wrangler d1 execute onehundred_spaces --file=./schema.sql

# Verify the data was inserted
wrangler d1 execute onehundred_spaces --command="SELECT COUNT(*) FROM spaces;"
```

**Expected output:** `100`

```bash
# Check first 5 spaces
wrangler d1 execute onehundred_spaces --command="SELECT id, number, price, status FROM spaces LIMIT 5;"
```

**Expected output:**
```
id | number | price | status
1  | 001    | 5     | available
2  | 002    | 10    | available
3  | 003    | 15    | available
4  | 004    | 20    | available
5  | 005    | 25    | available
```

## 🚀 Step 6: Deploy to Cloudflare Pages

### Option A: GitHub Integration (Recommended)

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages
2. Click "Create a project"
3. Connect to Git → Select your GitHub repository: `tanmayxsurve/onehundred`
4. Configure build settings:
   - **Project name**: `onehundred`
   - **Production branch**: `main`
   - **Framework preset**: `Next.js`
   - **Build command**: `npm run build`
   - **Build output directory**: `.next`

5. Click "Save and Deploy"

6. After deployment, go to **Settings** → **Functions** → **D1 Database Bindings**
7. Click "Add binding"
   - **Variable name**: `DB`
   - **D1 database**: Select `onehundred_spaces`
8. Click "Save"

9. Redeploy the project to pick up the binding

### Option B: CLI Deployment

```bash
# Build the project
npm run build

# Deploy to Cloudflare Pages
npx wrangler pages deploy .next --project-name=onehundred --commit-dirty=true
```

## 🧪 Step 7: Test Your Deployment

After deployment completes, you'll get a URL like: `https://onehundred.pages.dev`

### Test Checklist:

1. **Home Page**
   - [ ] Grid displays 100 spaces
   - [ ] Spaces load from D1 database
   - [ ] Hover over claimed spaces shows tooltip
   - [ ] Price card shows "1 of 100 claimed" and "$5"

2. **API Endpoints**
   - [ ] Visit `https://your-site.pages.dev/api/spaces`
   - [ ] Should return JSON with 100 spaces
   - [ ] Check claimed spaces have owner data

3. **Claim Flow**
   - [ ] Click "Claim space 001"
   - [ ] Enter a real website URL (e.g., `github.com`)
   - [ ] Preview loads correctly
   - [ ] Click "Claim Space"
   - [ ] Go through checkout
   - [ ] Redirects back to home
   - [ ] Space appears as claimed on grid!

4. **Navigation**
   - [ ] "How it works" page loads and scrolls
   - [ ] All footer links work
   - [ ] Mobile responsive design works

## 🔍 Step 8: Verify Database

Check that the claim was saved to D1:

```bash
wrangler d1 execute onehundred_spaces --command="SELECT * FROM spaces WHERE status='claimed';"
```

You should see your claimed space with owner information!

## 🔧 Troubleshooting

### "Database not configured" error

**Problem**: API routes can't access D1 database

**Solution**:
1. Go to Cloudflare Dashboard → Pages → Your Project
2. Settings → Functions → D1 Database Bindings
3. Add binding: Variable name = `DB`, Database = `onehundred_spaces`
4. Redeploy

### Spaces not loading

**Problem**: API returns empty or errors

**Solution**:
```bash
# Check if database has data
wrangler d1 execute onehundred_spaces --command="SELECT COUNT(*) FROM spaces;"

# If 0, re-run schema
wrangler d1 execute onehundred_spaces --file=./schema.sql
```

### Build fails on Cloudflare

**Problem**: Next.js build errors

**Solution**:
1. Check build logs in Cloudflare Dashboard
2. Ensure all dependencies are in `package.json`
3. Try building locally: `npm run build`
4. Check Next.js version is compatible with Cloudflare

### Cannot claim spaces

**Problem**: POST to `/api/checkout` fails

**Solution**:
1. Check browser console for errors
2. Check Cloudflare Functions logs
3. Verify D1 binding is set up correctly
4. Test API directly: `curl -X POST https://your-site.pages.dev/api/checkout -d '{"space":1,...}'`

## 📊 Monitoring

### View Logs
```bash
# Real-time logs
wrangler pages deployment tail

# View in Dashboard
# Cloudflare Dashboard → Pages → Your Project → Functions → Logs
```

### Database Queries

```bash
# Check claimed spaces
wrangler d1 execute onehundred_spaces --command="SELECT COUNT(*) FROM spaces WHERE status='claimed';"

# View recent claims
wrangler d1 execute onehundred_spaces --command="SELECT * FROM spaces WHERE status='claimed' ORDER BY claimed_at DESC LIMIT 10;"

# Check specific space
wrangler d1 execute onehundred_spaces --command="SELECT * FROM spaces WHERE id=1;"
```

## 🎯 Next Steps

After successful deployment:

1. **Custom Domain**
   - Settings → Custom domains
   - Add your domain: `onehundred.dev`
   - Follow DNS setup instructions

2. **Analytics**
   - Enable Web Analytics in Cloudflare Dashboard
   - View traffic, performance, and usage

3. **Payment Integration**
   - Integrate Stripe or Dodo Payments
   - Update `/api/checkout` with real payment flow
   - Add webhook handlers for payment confirmation

4. **Environment Variables**
   - Settings → Environment variables
   - Add any API keys (Stripe, etc.)

5. **Optimization**
   - Enable Image Optimization
   - Configure caching rules
   - Set up error tracking (Sentry, etc.)

## 💰 Cost Estimate

- **Cloudflare Pages**: Free (unlimited requests on free plan)
- **D1 Database**: Free tier includes:
  - 5 GB storage
  - 1 million reads/day
  - 100k writes/day
- **Cloudflare Workers**: Free tier includes:
  - 100k requests/day

**Expected cost for typical usage: $0/month** (stays within free tiers)

## 📚 Resources

- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [D1 Database Docs](https://developers.cloudflare.com/d1/)
- [Next.js on Cloudflare](https://developers.cloudflare.com/pages/framework-guides/nextjs/)
- [Wrangler CLI Docs](https://developers.cloudflare.com/workers/wrangler/)

## ✅ Deployment Complete!

Your onehundred platform is now live on Cloudflare with:
- ✅ 100 spaces in D1 database
- ✅ Real-time claim processing
- ✅ No localStorage - all server-side
- ✅ Global CDN distribution
- ✅ Automatic HTTPS
- ✅ Zero-cost hosting (free tier)

**Share your live URL**: `https://onehundred.pages.dev` 🎉
