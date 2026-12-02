/**
 * Test webhook signature verification locally
 * This simulates what happens when Dodo sends a webhook
 */

import { Webhook } from 'svix';

const SECRET = 'whsec_SmjF53+cUW1fjhJPwURABwcH8yhS9buN';

console.log('=== Testing Webhook Signature Verification ===\n');

// Test 1: Can we create a Webhook instance?
console.log('Test 1: Creating Webhook instance...');
try {
  const wh = new Webhook(SECRET);
  console.log('✅ Webhook instance created successfully\n');
} catch (err) {
  console.error('❌ Failed to create Webhook instance:', err.message);
  process.exit(1);
}

// Test 2: Simulate a real webhook payload
console.log('Test 2: Simulating real webhook payload...');

const mockPayload = JSON.stringify({
  type: 'payment.succeeded',
  data: {
    payment_id: 'pay_test_123',
    session_id: 'sess_test_123',
    customer: {
      email: 'test@example.com'
    },
    metadata: {
      space: '1',
      name: 'Test Company',
      url: 'test.com',
      description: 'Test description'
    },
    settlement_amount: 20
  }
});

// Generate valid signature using svix
const wh = new Webhook(SECRET);
const timestamp = Math.floor(Date.now() / 1000);
const msgId = 'msg_test_' + Date.now();

// Svix uses this exact format for signing
const toSign = `${msgId}.${timestamp}.${mockPayload}`;
const signature = await generateSignature(SECRET, toSign);

console.log('Generated test webhook:');
console.log('  Timestamp:', timestamp);
console.log('  Message ID:', msgId);
console.log('  Signature:', signature.substring(0, 20) + '...');
console.log('  Payload length:', mockPayload.length, 'bytes\n');

// Test 3: Verify the signature
console.log('Test 3: Verifying signature...');
try {
  const verified = wh.verify(mockPayload, {
    'webhook-id': msgId,
    'webhook-timestamp': timestamp.toString(),
    'webhook-signature': signature
  });
  console.log('✅ Signature verified successfully');
  console.log('  Event type:', verified.type);
  console.log('  Space ID:', verified.data.metadata.space);
  console.log('  Customer:', verified.data.customer.email);
  console.log('\n');
} catch (err) {
  console.error('❌ Signature verification failed:', err.message);
  process.exit(1);
}

// Test 4: Test with wrong secret
console.log('Test 4: Testing with wrong secret (should fail)...');
const wrongWh = new Webhook('whsec_wrong_secret_12345678901234567890');
try {
  wrongWh.verify(mockPayload, {
    'webhook-id': msgId,
    'webhook-timestamp': timestamp.toString(),
    'webhook-signature': signature
  });
  console.error('❌ Verification succeeded with wrong secret (unexpected!)');
} catch (err) {
  console.log('✅ Correctly rejected wrong secret\n');
}

console.log('=== All Tests Passed ===\n');
console.log('The webhook secret format is correct and verification works.');
console.log('If webhooks are still failing in production, the issue is:');
console.log('  1. Environment variable not reaching the Cloudflare Function');
console.log('  2. Dodo is sending different headers/payload format');
console.log('  3. Deployment has not picked up the new secrets yet');

// Helper to generate signature (simplified)
async function generateSignature(secret, data) {
  const secretBytes = base64Decode(secret.replace('whsec_', ''));
  const encoder = new TextEncoder();
  const dataBytes = encoder.encode(data);

  const key = await crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', key, dataBytes);
  const signatureB64 = base64Encode(new Uint8Array(signature));

  return `v1,${signatureB64}`;
}

function base64Decode(str) {
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64Encode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
