# Environment Variables vs Secrets in Cloudflare Pages

## 🔴 CRITICAL DIFFERENCE

### Environment Variables (What You NEED)
- **Accessible to your code** via `process.env.VARIABLE_NAME`
- Visible in the Cloudflare dashboard
- Can be read by your Next.js application at runtime
- **This is what your payment flow needs!**

### Secrets (What You DON'T WANT)
- **NOT accessible to your code** via `process.env`
- Encrypted and hidden in the dashboard
- Only accessible through Workers Bindings (not available in Next.js on Pages)
- **Will cause your payment flow to fail!**

---

## ❌ WHY SECRETS DON'T WORK

When you set variables as **Secrets**, your code cannot read them:

```typescript
// In your code (app/api/checkout/route.ts):
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

// If set as SECRET:
console.log(siteUrl); // ❌ undefined

// If set as ENVIRONMENT VARIABLE:
console.log(siteUrl); // ✅ "https://onehundred-5qd.pages.dev"
```

**What happens when variables are Secrets:**
1. ❌ `process.env.NEXT_PUBLIC_SITE_URL` returns `undefined`
2. ❌ Checkout endpoint fails: "Site URL not configured"
3. ❌ Webhook handler fails: "DODO_WEBHOOK_SECRET not configured"
4. ❌ Payment flow completely broken

---

## ✅ HOW TO ADD AS ENVIRONMENT VARIABLES (CORRECT WAY)

### Step 1: Open Cloudflare Dashboard
```
https://dash.cloudflare.com/3b8284ff535dd1a112652590f9097826/pages/view/onehundred/settings/environment-variables
```

### Step 2: Locate the CORRECT Section

You'll see the page divided into sections. Look for:

```
┌─────────────────────────────────────────────────────────┐
│ Environment variables                                    │
│                                                          │
│ ┌──────────────────────────────────────────────────┐   │
│ │ Variable name          Value           Actions   │   │
│ │ ─────────────────────────────────────────────── │   │
│ │ [Add variable button]                            │   │
│ └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ Encrypted variables (secrets)                            │  ← ⚠️ DON'T USE THIS!
│                                                          │
│ These are encrypted and not accessible via process.env  │
└─────────────────────────────────────────────────────────┘
```

### Step 3: Click "Add variable" in the TOP SECTION

**NOT the "Add encrypted variable" button!**

### Step 4: For Each Variable

When the dialog appears, you'll see:

```
┌────────────────────────────────────────────────────┐
│ Add environment variable                            │
│                                                     │
│ Environment: [Production ▼]                        │
│                                                     │
│ Variable name:                                      │
│ ┌────────────────────────────────────────────────┐ │
│ │ NEXT_PUBLIC_SITE_URL                           │ │
│ └────────────────────────────────────────────────┘ │
│                                                     │
│ Value:                                              │
│ ┌────────────────────────────────────────────────┐ │
│ │ https://onehundred-5qd.pages.dev               │ │
│ └────────────────────────────────────────────────┘ │
│                                                     │
│ Type: ⦿ Plain text   ○ Secret                     │  ← ⚠️ KEEP AS "Plain text"!
│                                                     │
│           [Cancel]              [Add variable]      │
└────────────────────────────────────────────────────┘
```

**IMPORTANT:** Make sure "Plain text" radio button is selected, NOT "Secret"!

### Step 5: Repeat for All 4 Variables

Add these one by one:

#### Variable 1
```
Environment: Production
Variable name: NEXT_PUBLIC_SITE_URL
Value: https://onehundred-5qd.pages.dev
Type: ⦿ Plain text
```

#### Variable 2
```
Environment: Production
Variable name: DODO_SECRET_KEY
Value: dodo_test_XpmeSrTMQaIRZ57m.AjOPS5VNJnZDhwgjfKRN8liYXHKj8yNkyPbEWyYKyMKEWOmD
Type: ⦿ Plain text
```

#### Variable 3
```
Environment: Production
Variable name: DODO_PRODUCT_ID
Value: pdt_0Nt8tetkgCrKjGLtPBKDY
Type: ⦿ Plain text
```

#### Variable 4
```
Environment: Production
Variable name: DODO_WEBHOOK_SECRET
Value: whsec_SmjF53+cUW1fjhJPwURABwcH8yhS9buN
Type: ⦿ Plain text
```

### Step 6: Verify They're Added Correctly

After adding all 4, you should see them listed like this:

```
┌───────────────────────────────────────────────────────────────┐
│ Environment variables                                          │
│                                                                │
│ Production                                                     │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ NEXT_PUBLIC_SITE_URL       https://onehund...  [Edit] [X]│ │
│ │ DODO_SECRET_KEY            dodo_test_Xpme...  [Edit] [X]│ │
│ │ DODO_PRODUCT_ID            pdt_0Nt8tetkgC...  [Edit] [X]│ │
│ │ DODO_WEBHOOK_SECRET        whsec_SmjF53+c...  [Edit] [X]│ │
│ └──────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────┘
```

**✅ Values are partially visible** - This means they're set as Environment Variables (correct!)

**❌ If you see:** "Encrypted variables (secrets)" section with your variables - **DELETE THEM** and add them again as Environment Variables!

---

## 🤔 "But aren't these secrets?"

You might think: "These contain API keys and secrets, shouldn't they be encrypted?"

### The Answer: No, for Cloudflare Pages!

**Here's why:**

1. **Cloudflare Pages ≠ Cloudflare Workers**
   - Workers use a different system (Service Bindings)
   - Pages runs Next.js, which expects `process.env.*`

2. **Environment Variables ARE still secure:**
   - Only accessible to your deployed application
   - Not visible to website visitors
   - Transmitted over HTTPS
   - Only visible to people with Cloudflare dashboard access

3. **"Secrets" in Cloudflare Pages means:**
   - Encrypted in the dashboard (you can't see the value)
   - **NOT available to Next.js via `process.env`**
   - Only works with Workers Bindings API
   - Your Next.js app can't access them!

---

## 🔍 HOW TO VERIFY THEY'RE SET CORRECTLY

### Method 1: Check in Dashboard

After adding, the variables should appear in the **Environment variables** section (top section), NOT in the **Encrypted variables (secrets)** section.

### Method 2: Test API Endpoint

After deployment completes (2-3 minutes), run this:

```bash
curl https://onehundred-5qd.pages.dev/api/spaces -s | head -50
```

**✅ If Environment Variables are set correctly:**
```json
{
  "spaces": [
    {"id": 1, "status": "available", "price": 5},
    {"id": 2, "status": "available", "price": 10},
    ...
  ]
}
```

**❌ If set as Secrets (wrong):**
```json
{
  "error": "NEXT_PUBLIC_SITE_URL not configured"
}
```

### Method 3: Check Logs During Payment

After setting variables, test a payment and watch logs:

```bash
npx wrangler pages deployment tail --format pretty 2>&1 | grep "Site URL"
```

**✅ Should see:**
```
[Checkout] Site URL: https://onehundred-5qd.pages.dev
```

**❌ If wrong:**
```
[Checkout] ❌ NEXT_PUBLIC_SITE_URL not configured
```

---

## 📸 VISUAL GUIDE - What You Should See

### ✅ CORRECT - Environment Variables Section

```
┌────────────────────────────────────────────────────────┐
│ ✓ Environment variables                                 │
│                                                         │
│   These are accessible via process.env in your code    │
│                                                         │
│   Production                                            │
│   ┌──────────────────────────────────────────────────┐ │
│   │ ⦿ NEXT_PUBLIC_SITE_URL    https://...  [Edit][X]│ │
│   │ ⦿ DODO_SECRET_KEY         dodo_test... [Edit][X]│ │
│   │ ⦿ DODO_PRODUCT_ID         pdt_...      [Edit][X]│ │
│   │ ⦿ DODO_WEBHOOK_SECRET     whsec_...    [Edit][X]│ │
│   └──────────────────────────────────────────────────┘ │
│                                                         │
│   [Add variable]                                        │
└────────────────────────────────────────────────────────┘
```

### ❌ WRONG - Encrypted Variables (Secrets) Section

```
┌────────────────────────────────────────────────────────┐
│ ✗ Encrypted variables (secrets)                        │
│                                                         │
│   These are encrypted and NOT accessible via           │
│   process.env - use Workers Bindings instead          │
│                                                         │
│   Production                                            │
│   ┌──────────────────────────────────────────────────┐ │
│   │ 🔒 NEXT_PUBLIC_SITE_URL    •••••••••   [Edit][X]│ │ ← ❌ DON'T USE!
│   │ 🔒 DODO_SECRET_KEY         •••••••••   [Edit][X]│ │
│   └──────────────────────────────────────────────────┘ │
│                                                         │
│   [Add encrypted variable]                              │
└────────────────────────────────────────────────────────┘
```

---

## 🚨 COMMON MISTAKES TO AVOID

### Mistake 1: Using "Add encrypted variable" button
**Solution:** Use "Add variable" button in the top section

### Mistake 2: Selecting "Secret" type when adding
**Solution:** Keep "Plain text" radio button selected

### Mistake 3: Adding to Preview/Development environment only
**Solution:** Select "Production" environment (or "All environments")

### Mistake 4: Not waiting for deployment
**Solution:** After saving, wait 2-3 minutes for auto-deployment to complete

---

## 🎯 QUICK CHECKLIST

Before testing payment flow, verify:

- [ ] Opened: Settings → Environment variables page
- [ ] Used: "Add variable" (NOT "Add encrypted variable")
- [ ] Set Type: "Plain text" (NOT "Secret")
- [ ] Environment: "Production" selected
- [ ] Added all 4 variables in the top section
- [ ] Values are partially visible (not all dots/bullets)
- [ ] Clicked "Save" button
- [ ] Waited 2-3 minutes for deployment
- [ ] Tested: `curl https://onehundred-5qd.pages.dev/api/spaces` returns data

---

## 💡 TL;DR - Why Plain Text Environment Variables?

**Simple answer:**
- **Environment Variables (Plain text)** → Your Next.js code CAN read them → ✅ Works
- **Secrets (Encrypted)** → Your Next.js code CANNOT read them → ❌ Fails

**Your payment flow needs to read these values at runtime, so they MUST be set as Environment Variables, not Secrets!**

---

## 🔗 Direct Link to Settings

**Click this link to go directly to the environment variables page:**
```
https://dash.cloudflare.com/3b8284ff535dd1a112652590f9097826/pages/view/onehundred/settings/environment-variables
```

**Once there:**
1. Scroll to "Environment variables" section (top)
2. Click "Add variable"
3. Add each of the 4 variables as "Plain text"
4. Save and wait 2-3 minutes

**That's it! Your payment flow will work!** 🚀
