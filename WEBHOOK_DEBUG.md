# Webhook Debugging Guide

## Current Status (2026-12-02)

All webhooks are failing with signature verification errors. This guide will help diagnose and fix the issue.

## Changes Made

1. ✅ Removed duplicate Next.js webhook handler
2. ✅ Enhanced webhook error logging
3. ✅ Fixed payment redirect flow to go directly to Dodo Payments
4. ✅ Updated success redirect to show grid page after payment

## What to Check Next

### 1. Verify Environment Variable in Cloudflare Pages

The webhook secret **must** be set in Cloudflare Pages:

```bash
# Option A: Using Wrangler CLI
wrangler pages secret put DODO_WEBHOOK_SECRET --project-name onehundred
# Then paste: whsec_SmjF53+cUW1fjhJPwURABwcH8yhS9buN
```

**Option B: Via Dashboard**
1. Go to: https://dash.cloudflare.com
2. Navigate: Pages → onehundred → Settings → Environment variables
3. Add variable:
   - Name: `DODO_WEBHOOK_SECRET`
   - Value: `whsec_SmjF53+cUW1fjhJPwURABwcH8yhS9buN`
   - Environment: Production (and Preview if testing)
4. Click "Save and deploy"

### 2. Check Cloudflare Logs

After the next deployment, trigger a test webhook and check logs:

```bash
# If you have wrangler installed:
wrangler pages deployment tail --project-name onehundred

# Or view logs in Cloudflare dashboard:
# Pages → onehundred → Deployments → [latest] → Functions
```

Look for these log messages:
- `[Dodo Webhook] Received webhook request via Pages Function` - confirms function is called
- `[Dodo Webhook] DODO_WEBHOOK_SECRET not configured` - means env var is missing
- `[Dodo Webhook] Signature verification failed` - signature mismatch (see detailed logs)
- `[Dodo Webhook] Signature verified successfully` - webhook working! 🎉

### 3. Test the Payment Flow

Once deployed:

1. Go to: https://onehundred.dev
2. Click "Claim a Space"
3. Fill in the form
4. Click "Continue to Checkout"
5. Click "Pay $X" - should redirect to Dodo Payments
6. Complete test payment on Dodo
7. Should redirect back to grid page
8. Check if space is marked as claimed

### 4. Replay Failed Webhooks

After fixing the environment variable:

1. Go to Dodo Dashboard: https://test.dodopayments.com (or live)
2. Navigate: Developer → Webhooks → Your endpoint
3. Click on a failed webhook
4. Click "Resend" or "Replay"
5. It should now succeed

## Common Issues

### Issue 1: Signature Verification Fails

**Symptoms:** Fast response times (30-60ms), all webhooks fail

**Causes:**
- Environment variable not set in Cloudflare Pages
- Wrong secret format (doesn't start with `whsec_`)
- Spaces/newlines in the secret
- Using test secret in production or vice versa

**Fix:**
1. Double-check the secret in Dodo dashboard
2. Copy it exactly (no extra spaces)
3. Set it in Cloudflare Pages environment variables
4. Redeploy or wait for auto-deploy from GitHub

### Issue 2: Database Not Available

**Symptoms:** Logs show "Database not configured"

**Causes:**
- D1 binding not configured in wrangler.toml
- Wrong database name or ID

**Fix:** Check wrangler.toml has correct D1 binding (already configured)

### Issue 3: Missing Metadata

**Symptoms:** Webhook succeeds but space not claimed

**Causes:**
- Metadata not passed correctly in checkout
- Space ID format mismatch

**Fix:** Check checkout API passes metadata correctly (already implemented)

## Webhook Endpoint Details

- **URL:** `https://onehundred.dev/api/webhook/dodo`
- **Method:** POST
- **Handler:** `/functions/api/webhook/dodo.ts` (Cloudflare Pages Function)
- **Events:** `payment.succeeded`, `payment.completed`, `refund.succeeded`, `refund.completed`

## Expected Flow

1. User completes payment on Dodo Payments
2. Dodo sends webhook to your endpoint
3. Webhook verifies signature using DODO_WEBHOOK_SECRET
4. Webhook updates space in D1 database
5. User redirected to grid page
6. Space shows as claimed with their info

## Next Steps

1. Set DODO_WEBHOOK_SECRET in Cloudflare Pages
2. Wait for deployment to complete (auto-deploys from GitHub)
3. Replay a failed webhook from Dodo dashboard
4. Check Cloudflare logs for detailed error messages
5. If still failing, share the logs for further debugging

## Test Locally

To test webhook signature verification locally:

```bash
cd /home/tanmay/Projects/onehundred
DODO_WEBHOOK_SECRET="whsec_SmjF53+cUW1fjhJPwURABwcH8yhS9buN" node debug-webhook.mjs
```

This will verify the secret format is correct.
