/**
 * One-time setup script to enable pay_what_you_want on the Dodo product
 * Run this once to configure dynamic pricing
 *
 * Usage: node scripts/setup-dodo-product.js
 */

import DodoPayments from 'dodopayments';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const main = async () => {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY;
  const productId = process.env.DODO_PRODUCT_ID;

  if (!apiKey || !productId) {
    console.error('❌ Error: DODO_PAYMENTS_API_KEY or DODO_PRODUCT_ID not set in .env.local');
    process.exit(1);
  }

  const client = new DodoPayments({
    bearerToken: apiKey,
  });

  try {
    console.log('🔄 Fetching current product configuration...');

    // Retrieve current product
    const product = await client.products.retrieve(productId);
    console.log('✅ Current product:', {
      product_id: product.product_id,
      name: product.metadata?.name || 'onehundred space',
      current_price: product.price.price,
      current_pay_what_you_want: product.price.pay_what_you_want,
    });

    // Update product to enable pay_what_you_want
    console.log('\n🔄 Updating product to enable pay_what_you_want...');

    const updated = await client.products.update(productId, {
      price: {
        pay_what_you_want: true,
        suggested_price: product.price.price, // Keep $5 as suggested minimum
      },
    });

    console.log('✅ Product updated successfully!');
    console.log('✅ Configuration:', {
      product_id: updated.product_id,
      pay_what_you_want: updated.price.pay_what_you_want,
      suggested_price: updated.price.suggested_price,
      minimum_price: updated.price.price,
    });

    console.log('\n✨ Setup complete! Dynamic pricing is now enabled.');
    console.log('Users can now pay different amounts for each space.');

  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
};

main();
