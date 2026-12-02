# Environment Variables Setup - Manual Guide

## ⚠️ IMPORTANT

Cloudflare Pages environment variables **cannot be reliably set via CLI**. They must be set through the Cloudflare Dashboard.

However, I've prepared everything you need. Follow these steps:

---

## 🔧 STEP 1: Manual Setup in Dashboard

### Go to Cloudflare Dashboard
- **URL:** https://dash.cloudflare.com
- **Navigate to:** Workers & Pages → Pages → onehundred → Settings

### Add These 4 Environment Variables

**CRITICAL:** Click on "Environment variables" section (NOT "Secrets")

#### Variable 1: NEXT_PUBLIC_SITE_URL
```
Name:  NEXT_PUBLIC_SITE_URL
Value: https://onehundred-5qd.pages.dev
Type:  Plain text
```

#### Variable 2: DODO_SECRET_KEY
```
Name:  DODO_SECRET_KEY
Value: dodo_test_XpmeSrTMQaIRZ57m.AjOPS5VNJnZDhwgjfKRN8liYXHKj8yNkyPbEWyYKyMKEWOmD
Type:  Plain text
```

#### Variable 3: DODO_PRODUCT_ID
```
Name:  DODO_PRODUCT_ID
Value: pdt_0Nt8tetkgCrKjGLtPBKDY
Type:  Plain text
```

#### Variable 4: DODO_WEBHOOK_SECRET
```
Name:  DODO_WEBHOOK_SECRET
Value: whsec_SmjF53+cUW1fjhJPwURABwcH8yhS9buN
Type:  Plain text
```

### Click Save
- Cloudflare will automatically redeploy your Pages project
- Wait 2-3 minutes for the deployment to complete

---

## ✅ STEP 2: Verify Setup

After variables are saved, run this verification:

```bash
cd /home/tanmay/Projects/onehundred

# Redeploy to ensure env vars are picked up
npm run pages:build
npx wrangler pages deploy .vercel/output/static
```

---

## 🧪 STEP 3: Test Payment Flow

1. **Visit:** https://onehundred-5qd.pages.dev/claim
2. **Enter a website:** e.g., `yourcompany.com`
3. **Click "BUILD MY PROFILE"**
4. **Review and check terms**
5. **Click "CLAIM SPACE 001 · PAY $5"**
6. **Use test card:** `4242 4242 4242 4242`
   - Expiry: `12/30`
   - CVC: `123`
7. **Expected Results:**
   - ✅ Immediately redirects to home page (HTTP 302)
   - ✅ Wait 3-5 seconds
   - ✅ Refresh the page
   - ✅ Space #001 shows your company info

---

## 📋 Checklist

After setting environment variables, verify:

- [ ] NEXT_PUBLIC_SITE_URL = https://onehundred-5qd.pages.dev
- [ ] DODO_SECRET_KEY = starts with `dodo_test_`
- [ ] DODO_PRODUCT_ID = starts with `pdt_`
- [ ] DODO_WEBHOOK_SECRET = starts with `whsec_`
- [ ] All 4 variables set as "Environment variables" (NOT Secrets)
- [ ] Cloudflare deployed successfully (2-3 minutes)
- [ ] Payment test redirects immediately to home page
- [ ] Space shows as claimed after refresh

---

## 🔍 If Environment Variables Are Still Missing

Run this command to check if variables are accessible:

```bash
curl https://onehundred-5qd.pages.dev/api/spaces -s | jq '.spaces[0]' | head -20
```

**Expected:** Should return spaces data (means env vars are accessible)

**If error "NEXT_PUBLIC_SITE_URL not configured":** Environment variables not yet saved

---

## 💡 Account Information

Your Cloudflare Account:
- **Email:** survextanmay@gmail.com
- **Account ID:** 3b8284ff535dd1a112652590f9097826
- **Project:** onehundred
- **Domain:** onehundred-5qd.pages.dev

---

## 🚀 Direct Cloudflare Dashboard Links

**Pages Project Settings:**
```
https://dash.cloudflare.com/3b8284ff535dd1a112652590f9097826/pages/view/onehundred/settings/environment-variables
```

**Copy and paste this into your browser** (or modify if the path structure changed)

---

## ❓ Questions?

If environment variables aren't working after setup:

1. **Check they're in the right place:**
   - Pages Settings → Environment variables section (NOT Secrets)
   
2. **Verify deployment:**
   - Pages → onehundred → Deployments
   - Latest deployment should be recent

3. **Clear browser cache:**
   - Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R on Mac)

4. **Check logs:**
   ```bash
   npx wrangler pages deployment tail
   ```

---

**Once you've set these environment variables in the dashboard, the payment flow will work end-to-end!**
