export function getStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'onehundred',
    description: '100 permanent spaces for your brand. Sequential pricing from $5 to $500. One-time ownership.',
    url: 'https://one100.space',
    image: 'https://one100.space/og-image.png',
    sameAs: [
      'https://twitter.com/onehundred',
      // Add other social media URLs
    ],
    potentialAction: {
      '@type': 'BuyAction',
      target: 'https://one100.space/claim',
      name: 'Claim a space',
    },
  };
}

export function getProductSchema(spaceNumber: number, price: number) {
  const pad = (n: number) => String(n).padStart(3, '0');
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `Space ${pad(spaceNumber)} - onehundred`,
    description: `A permanent digital showcase space on onehundred. Limited to 100 total spaces with sequential pricing. Space #${pad(spaceNumber)} costs $${price}.`,
    image: 'https://one100.space/og-image.png',
    brand: {
      '@type': 'Brand',
      name: 'onehundred',
    },
    offers: {
      '@type': 'Offer',
      url: `https://one100.space/claim`,
      priceCurrency: 'USD',
      price: price.toString(),
      availability: 'https://schema.org/InStock',
      priceValidUntil: '2099-12-31',
    },
  };
}

export function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'onehundred',
    url: 'https://one100.space',
    logo: 'https://one100.space/logo.svg',
    description: '100 permanent spaces for your brand. Sequential pricing from $5 to $500. One-time ownership.',
    foundingDate: '2024',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      email: 'support@one100.space', // Update with actual email
    },
  };
}
