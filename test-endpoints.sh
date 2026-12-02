#!/bin/bash

echo "=== Testing Cloudflare Pages Endpoints ==="
echo ""
echo "1. Testing success endpoint (GET):"
curl -s -o /dev/null -w "Status: %{http_code}\n" \
  "https://onehundred-5qd.pages.dev/api/checkout/success?session_id=test_123&payment_id=pay_123&status=completed&email=test@example.com"

echo ""
echo "2. Testing webhook endpoint (POST with fake signature - should fail verification but return 200):"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "webhook-id: msg_test123" \
  -H "webhook-timestamp: $(date +%s)" \
  -H "webhook-signature: v1,fake_signature" \
  -d '{"type":"payment.succeeded","data":{"payment_id":"test_123"}}' \
  "https://onehundred-5qd.pages.dev/api/webhook/dodo"

echo ""
echo "3. Testing checkout endpoint (POST):"
curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"space":"1","name":"Test","url":"test.com","description":"test","icon":"","price":20}' \
  "https://onehundred-5qd.pages.dev/api/checkout" | head -c 200

echo ""
echo ""
echo "=== IMPORTANT: Check Dodo Dashboard ==="
echo "1. Go to: https://test.dodopayments.com/developer/webhooks"
echo "2. Check webhook endpoint URL is: https://onehundred-5qd.pages.dev/api/webhook/dodo"
echo "3. Check events subscribed: payment.succeeded"
echo "4. Try replaying a failed webhook"
echo ""
echo "5. Check the success_url in the checkout session you created"
echo "   It should be: https://onehundred-5qd.pages.dev/api/checkout/success"
