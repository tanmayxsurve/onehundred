/**
 * Debug script to test webhook signature verification locally
 * Run with: node debug-webhook.mjs
 */

import { Webhook } from 'svix';

console.log('=== Webhook Debug Tool ===\n');

// Check if DODO_WEBHOOK_SECRET is set
const secret = process.env.DODO_WEBHOOK_SECRET;

if (!secret) {
  console.error('❌ DODO_WEBHOOK_SECRET is not set in environment');
  console.log('\nTo test, run:');
  console.log('  DODO_WEBHOOK_SECRET="whsec_..." node debug-webhook.mjs');
  process.exit(1);
}

console.log('✓ DODO_WEBHOOK_SECRET is set');
console.log(`  Length: ${secret.length} characters`);
console.log(`  Starts with: ${secret.substring(0, 10)}...`);
console.log(`  Format looks correct: ${secret.startsWith('whsec_') ? '✓ YES' : '✗ NO (should start with whsec_)'}`);

// Test webhook creation
try {
  const wh = new Webhook(secret);
  console.log('\n✓ Webhook instance created successfully');

  // Create a test payload
  const testPayload = JSON.stringify({
    type: 'payment.succeeded',
    data: {
      payment_id: 'test_123',
      customer: { email: 'test@example.com' },
      session_id: 'sess_123',
      metadata: { space: '1', name: 'Test User' }
    }
  });

  console.log('\n✓ Test payload created');
  console.log('  Event type: payment.succeeded');

  // Try to verify with dummy headers (this should fail, but tells us HOW it fails)
  try {
    wh.verify(testPayload, {
      'webhook-id': 'msg_test',
      'webhook-timestamp': Math.floor(Date.now() / 1000).toString(),
      'webhook-signature': 'v1,dummy_signature'
    });
    console.log('\n✗ Verification succeeded with dummy signature (unexpected!)');
  } catch (verifyErr) {
    console.log('\n✓ Verification correctly rejected dummy signature');
    console.log(`  Error type: ${verifyErr.constructor.name}`);
    console.log(`  Error message: ${verifyErr.message}`);
  }

  console.log('\n=== Next Steps ===');
  console.log('1. Copy the "Signing secret" from Dodo dashboard (starts with whsec_)');
  console.log('2. Set it as DODO_WEBHOOK_SECRET environment variable in Cloudflare Pages');
  console.log('3. Go to: https://dash.cloudflare.com > Pages > onehundred > Settings > Environment variables');
  console.log('4. Add: DODO_WEBHOOK_SECRET = whsec_...');
  console.log('5. Redeploy or trigger a new webhook test');

} catch (err) {
  console.error('\n❌ Failed to create Webhook instance');
  console.error(`  Error: ${err.message}`);
  console.error('\nThis usually means:');
  console.error('  - Secret format is invalid (must start with whsec_)');
  console.error('  - Secret is not base64 encoded properly');
  console.error('  - Secret was copied incorrectly (spaces, newlines, etc.)');
}

console.log('\n=== Webhook Endpoint ===');
console.log('Your webhook URL: https://onehundred.dev/api/webhook/dodo');
console.log('\nIn Dodo dashboard, make sure:');
console.log('  - URL is correct');
console.log('  - Events are subscribed (payment.succeeded, etc.)');
console.log('  - Endpoint is enabled');
