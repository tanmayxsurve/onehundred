# 🔴 CRITICAL: Fix Webhook Endpoint URL

## ⚠️ THE PROBLEM

**94 webhook deliveries have FAILED** because the endpoint URL is wrong:

```
Current (WRONG):  https://onehundred.dev/api/webhook/dodo
Correct (RIGHT):  https://b62214b6.onehundred-5qd.pages.dev/api/webhook/dodo
```

The old domain `onehundred.dev` doesn't have the payment flow implementation. All webhooks are being sent to a dead endpoint.

---

## ✅ STEP-BY-STEP FIX

### Step 1: Go to Dodo Dashboard
```
https://dashboard.dodopayments.com/developer/webhooks
```

### Step 2: Find Your Webhook Endpoint
Look for endpoint ID: `ep_3MsBXW186eRE7p9hhRrDuTHaZ2Z`

You should see:
```
Endpoints
ep_3MsBXW186eRE7p9hhRrDuTHaZ2Z
https://onehundred.dev/api/webhook/dodo
Enabled
Payments
```

### Step 3: Edit the Endpoint
Click on the endpoint name or look for an "Edit" button

### Step 4: Update the URL
**Replace:**
```
https://onehundred.dev/api/webhook/dodo
```

**With:**
```
https://b62214b6.onehundred-5qd.pages.dev/api/webhook/dodo
```

### Step 5: Save Changes
Click "Save" or "Update"

---

## 🔄 RECOVERING FAILED WEBHOOKS

After updating the URL, Dodo will automatically retry failed webhooks.

**Manual Recovery (Optional):**

In the Dodo dashboard under "Message attempts", you'll see all 94 failed deliveries:
- Click on each failed message
- Click "Resend" to manually retry
- Or wait for Dodo's automatic retry (usually 24-48 hours)

---

## ✅ WHAT HAPPENS AFTER FIX

Once the endpoint URL is corrected:

1. **New payments** → Webhooks sent to correct URL ✅
2. **Failed webhooks** → Automatically retried by Dodo ✅
3. **Our endpoint** → Verifies signature with Dodo SDK ✅
4. **Database** → Updates space status to "claimed" ✅
5. **Grid** → Shows newly claimed spaces ✅

---

## 📋 VERIFY IT'S WORKING

After updating the webhook endpoint:

### In Dodo Dashboard:
- Go to: Webhooks → Logs
- Filter for `payment.succeeded` events
- Status should show: "Delivered" (not "Failed")

### On Your App:
- Make a test payment
- Watch logs: `npx wrangler pages deployment tail`
- Should see:
  ```
  [Webhook] ✅ Signature verified successfully
  [Webhook] Event type: payment.succeeded
  [Webhook] ✅ Space XXX claimed successfully
  ```

### Test Payment:
1. Visit: https://b62214b6.onehundred-5qd.pages.dev/claim
2. Enter website and claim space
3. Use test card: 4242 4242 4242 4242
4. Expected: Redirect to grid + space shows as claimed

---

## 🚀 ENDPOINT CONFIGURATION

**Current Setup:**

```
Endpoint ID:        ep_3MsBXW186eRE7p9hhRrDuTHaZ2Z
NEW URL:            https://b62214b6.onehundred-5qd.pages.dev/api/webhook/dodo
Enabled:            Yes
Events Subscribed:  payment.succeeded (+ others)
Verification:       Dodo SDK with crypto signatures ✅
```

---

## 🔒 SECURITY NOTE

The webhook endpoint:
- ✅ Verifies signatures cryptographically
- ✅ Only processes `payment.succeeded` events
- ✅ Validates all required fields
- ✅ Updates database securely
- ✅ Not vulnerable to fake webhooks

---

## ⏱️ TIMELINE

- **Before fix:** All 94 webhooks failed (wrong URL)
- **After fix:** Webhooks automatically retried
- **Recovery time:** Minutes to hours (Dodo's retry schedule)
- **New payments:** Instant processing after fix

---

## 📞 SUPPORT

If webhooks still don't work after updating the URL:

1. Check the URL is exactly: `https://b62214b6.onehundred-5qd.pages.dev/api/webhook/dodo`
2. Verify endpoint is "Enabled" in Dodo dashboard
3. Try manual "Resend" on a failed message
4. Check Dodo logs for error details
5. Watch our app logs: `npx wrangler pages deployment tail`

---

## ✅ QUICK CHECKLIST

- [ ] Opened: https://dashboard.dodopayments.com/developer/webhooks
- [ ] Found endpoint: ep_3MsBXW186eRE7p9hhRrDuTHaZ2Z
- [ ] Updated URL to: https://b62214b6.onehundred-5qd.pages.dev/api/webhook/dodo
- [ ] Clicked "Save"
- [ ] Verified endpoint shows new URL
- [ ] Made test payment to verify
- [ ] Checked logs for successful webhook delivery

**Once all ✓, your payment flow is fully operational!**
