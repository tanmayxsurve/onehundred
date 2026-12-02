# QUICK VISUAL GUIDE - Add Environment Variables (NOT Secrets)

## 🎯 ONE-MINUTE SUMMARY

### The Problem You're Solving
Your payment flow needs to read configuration at runtime:
```typescript
// Your code needs to access these:
process.env.NEXT_PUBLIC_SITE_URL      // ← Must be readable
process.env.DODO_SECRET_KEY           // ← Must be readable
process.env.DODO_PRODUCT_ID           // ← Must be readable
process.env.DODO_WEBHOOK_SECRET       // ← Must be readable
```

### The Two Options in Cloudflare Dashboard

```
┌─────────────────────────────────────────────────────────┐
│ Option 1: Environment variables (PLAIN TEXT)            │
│                                                          │
│ ✅ Your code CAN read with: process.env.NAME            │
│ ✅ Values are visible in dashboard                      │
│ ✅ Accessible to your Next.js application              │
│ ✅ THIS IS WHAT YOU NEED!                              │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ Option 2: Encrypted variables (SECRETS)                │
│                                                          │
│ ❌ Your code CANNOT read with: process.env.NAME        │
│ ❌ Values are encrypted (hidden)                        │
│ ❌ Not accessible to Next.js                           │
│ ❌ BREAKS YOUR PAYMENT FLOW!                           │
└─────────────────────────────────────────────────────────┘
```

---

## 📸 STEP-BY-STEP SCREENSHOTS

### STEP 1: Go to Settings Page

**URL:** `https://dash.cloudflare.com/3b8284ff535dd1a112652590f9097826/pages/view/onehundred/settings/environment-variables`

You'll see a page like this:

```
┌────────────────────────────────────────────────────────────────┐
│ onehundred / Settings                                          │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│ 🔼 SCROLL DOWN to find: "Environment variables"               │
│                                                                 │
│ [Various settings...]                                          │
│                                                                 │
│ 👇 YOU ARE HERE: Look for this section                         │
│                                                                 │
│ ┌──────────────────────────────────────────────────────────┐  │
│ │ ✓ Environment variables (PLAIN TEXT - TOP SECTION)       │  │
│ │                                                           │  │
│ │ Production environment variables are accessible to your  │  │
│ │ functions and Pages Functions.                           │  │
│ │                                                           │  │
│ │ [Add variable] button                                    │  │
│ └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│ ┌──────────────────────────────────────────────────────────┐  │
│ │ 🔒 Encrypted variables (secrets) (BOTTOM SECTION)       │  │
│ │                                                           │  │
│ │ Encrypted variables can only be used with Workers       │  │
│ │ Bindings. They are not accessible via process.env.      │  │
│ │                                                           │  │
│ │ [Add encrypted variable] button                          │  │
│ └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

### STEP 2: Click "Add variable" (NOT "Add encrypted variable")

**Click the [Add variable] button in the TOP section:**

```
┌──────────────────────────────────────────────────────────┐
│ ✓ Environment variables (PLAIN TEXT)                    │
│                                                          │
│ ┌────────────────────────────────────────────────────┐  │
│ │                                                    │  │
│ │ [Add variable] ← CLICK THIS ONE!                 │  │
│ │                                                    │  │
│ └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

### STEP 3: Fill Out the Form

A dialog will appear:

```
┌─────────────────────────────────────────────────────────┐
│ Add environment variable                                 │
│                                                          │
│ Environment:                                             │
│ ┌────────────────────────────────────────────────────┐  │
│ │ Production ▼                                       │  │ ← Select Production
│ └────────────────────────────────────────────────────┘  │
│                                                          │
│ Variable name:                                           │
│ ┌────────────────────────────────────────────────────┐  │
│ │ NEXT_PUBLIC_SITE_URL                               │  │ ← Enter name
│ └────────────────────────────────────────────────────┘  │
│                                                          │
│ Value:                                                   │
│ ┌────────────────────────────────────────────────────┐  │
│ │ https://onehundred-5qd.pages.dev                   │  │ ← Enter value
│ └────────────────────────────────────────────────────┘  │
│                                                          │
│ Type:                                                    │
│ ⦿ Plain text   ○ Secret                                │ ← KEEP "Plain text"!
│                                                          │
│               [Cancel]      [Add variable]              │
└─────────────────────────────────────────────────────────┘
```

**CRITICAL:** The "Plain text" radio button should be selected (⦿)

### STEP 4: Verify It Appears in Top Section

After clicking "Add variable", scroll up to see it listed:

```
┌──────────────────────────────────────────────────────┐
│ ✓ Environment variables                              │
│                                                      │
│ Production                                           │
│ ┌──────────────────────────────────────────────────┐│
│ │ NEXT_PUBLIC_SITE_URL   https://onehun...  ✓     ││ ← Visible!
│ │                        (partially shown)         ││
│ │                                                   ││
│ │ [Add variable]                                    ││
│ └──────────────────────────────────────────────────┘│
│                                                      │
└──────────────────────────────────────────────────────┘
```

**✅ Values are PARTIALLY VISIBLE** = Correct (Environment Variable)

**❌ Values are ALL DOTS (•••••)** = Wrong (Secret)

---

## 📋 THE 4 VARIABLES TO ADD

Repeat the above process 4 times:

### Variable 1️⃣
```
Environment:  Production
Name:         NEXT_PUBLIC_SITE_URL
Value:        https://onehundred-5qd.pages.dev
Type:         ⦿ Plain text
```

### Variable 2️⃣
```
Environment:  Production
Name:         DODO_SECRET_KEY
Value:        dodo_test_XpmeSrTMQaIRZ57m.AjOPS5VNJnZDhwgjfKRN8liYXHKj8yNkyPbEWyYKyMKEWOmD
Type:         ⦿ Plain text
```

### Variable 3️⃣
```
Environment:  Production
Name:         DODO_PRODUCT_ID
Value:        pdt_0Nt8tetkgCrKjGLtPBKDY
Type:         ⦿ Plain text
```

### Variable 4️⃣
```
Environment:  Production
Name:         DODO_WEBHOOK_SECRET
Value:        whsec_SmjF53+cUW1fjhJPwURABwcH8yhS9buN
Type:         ⦿ Plain text
```

---

## ✅ AFTER ALL 4 ARE ADDED

You should see them all listed in the **Environment variables** section:

```
┌────────────────────────────────────────────────────────┐
│ ✓ Environment variables                                │
│                                                        │
│ Production                                             │
│ ┌──────────────────────────────────────────────────┐ │
│ │ NEXT_PUBLIC_SITE_URL       https://onehun...  ✓ │ │
│ │ DODO_SECRET_KEY            dodo_test_Xpme... ✓ │ │
│ │ DODO_PRODUCT_ID            pdt_0Nt8tetkgC... ✓ │ │
│ │ DODO_WEBHOOK_SECRET        whsec_SmjF53+c... ✓ │ │
│ │                                                   │ │
│ │ [Add variable]                                   │ │
│ └──────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

**✅ All 4 visible in TOP section = CORRECT!**

---

## ⏱️ WAIT FOR DEPLOYMENT

After saving:

1. Cloudflare automatically redeploys your site
2. **Wait 2-3 minutes** for deployment to complete
3. Watch the deployment progress on the "Deployments" tab

---

## 🧪 TEST IT WORKS

After deployment completes:

```bash
# Test 1: Check if variables are accessible
curl https://onehundred-5qd.pages.dev/api/spaces -s | jq '.spaces[0]'

# Should return space data (not an error about missing config)
```

**✅ If you see space data:** Environment variables are working!  
**❌ If you see error "not configured":** Variables aren't set correctly

---

## 🎮 FULL PAYMENT TEST

1. Go to: `https://onehundred-5qd.pages.dev/claim`
2. Enter a website: `yoursite.com`
3. Click "BUILD MY PROFILE"
4. Check terms, click "CLAIM SPACE 001 · PAY $5"
5. Use test card: `4242 4242 4242 4242` (expiry: 12/30, CVC: 123)
6. **Expect:** Immediate redirect to home page (HTTP 302)
7. Wait 3-5 seconds, refresh page
8. **Expect:** Space #001 shows your company info

---

## 🚨 TROUBLESHOOTING

### "Still getting 'not configured' error"

**Cause:** Variables set as Secrets instead of Environment Variables

**Fix:**
1. Go back to dashboard
2. Delete from "Encrypted variables (secrets)" section
3. Re-add to "Environment variables" section with "Plain text" type

### "Deployment still processing"

**Cause:** Cloudflare still deploying

**Fix:** Wait 2-3 minutes, then test again

### "Values not showing"

**Cause:** Scroll up - you might be looking at the wrong section

**Fix:** Make sure you can see the top "Environment variables" section

---

## 📝 WHY THIS MATTERS

**Your Code:**
```typescript
// app/api/checkout/route.ts
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const dodoKey = process.env.DODO_SECRET_KEY;

// If variables are ENVIRONMENT VARIABLES: ✅ Works
// If variables are SECRETS: ❌ undefined (doesn't work)
```

**Cloudflare Pages Architecture:**
- Next.js apps deployed to Pages need to read env vars with `process.env`
- Secrets (encrypted) are only for Workers, not for Next.js
- Environment Variables (plain text) are what Next.js expects

**Simple rule:**
> **In Cloudflare Pages, if you want your Next.js code to read it, it MUST be in "Environment variables", NOT "Encrypted variables".**

---

## ✅ CHECKLIST BEFORE TESTING

- [ ] Opened: https://dash.cloudflare.com/.../settings/environment-variables
- [ ] All 4 variables in TOP section ("Environment variables")
- [ ] Type is "Plain text" for all 4
- [ ] Values are partially visible (not all dots)
- [ ] Deployment completed (2-3 minutes passed)
- [ ] Can see variables in the dashboard
- [ ] `curl /api/spaces` returns data
- [ ] Payment test redirects immediately
- [ ] Space shows as claimed after refresh

**Once all ✓, your payment flow is complete!** 🚀
