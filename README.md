# onehundred

A limited-slot digital showcase platform where 100 businesses, startups, and creators can claim permanent numbered spaces on a 10×10 grid.

## Concept

- **100 spaces total** - numbered 001 to 100
- **Sequential pricing** - Space #001 is $5, each subsequent space costs $5 more (Space #100 is $500)
- **One-time payment** - Lifetime ownership of your space
- **First-come, first-served** - Spaces are sold in order

## Tech Stack

- **Frontend**: Next.js 15 with TypeScript and Tailwind CSS
- **Database**: Cloudflare D1 (SQL)
- **Payments**: Dodo Payments (coming soon)
- **Deployment**: Vercel (frontend) + Cloudflare Workers (backend)

## Project Structure

```
onehundred/
├── app/
│   ├── page.tsx              # Main dashboard (single page)
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Global styles
│   └── api/
│       └── spaces/
│           └── route.ts      # API endpoint for spaces
├── components/
│   ├── Grid.tsx              # 10×10 grid display
│   └── SpaceCard.tsx         # Individual space tile
├── lib/
│   └── spaces.ts             # Utility functions and types
├── schema.sql                # D1 database schema
└── wrangler.toml             # Cloudflare configuration
```

## Getting Started

### Development

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Database Setup (Cloudflare D1)

1. Install Wrangler CLI:
```bash
npm install -g wrangler
```

2. Login to Cloudflare:
```bash
wrangler login
```

3. Create D1 database:
```bash
wrangler d1 create onehundred_spaces
```

4. Update `wrangler.toml` with your database ID

5. Initialize the database:
```bash
wrangler d1 execute onehundred_spaces --file=./schema.sql
```

6. Query the database:
```bash
wrangler d1 execute onehundred_spaces --command="SELECT * FROM spaces LIMIT 10"
```

### Environment Variables

Create a `.env.local` file:

```env
# Cloudflare D1
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_DATABASE_ID=your_database_id
CLOUDFLARE_D1_TOKEN=your_api_token

# Dodo Payments (coming soon)
DODO_API_KEY=your_dodo_api_key
```

## Current Status

### ✅ MVP Complete
- 10×10 responsive grid display
- Space numbering (001-100)
- Dynamic price calculation
- Claimed/available status
- Owner information display
- Statistics dashboard
- Mobile-friendly design

### 🚧 Coming Soon
- Dodo Payments integration
- Purchase flow
- Space customization (logos, links, descriptions)
- Owner dashboard
- Authentication (optional)

## Space Data Model

```typescript
interface Space {
  id: number;              // 1-100
  number: string;          // "001"-"100"
  price: number;           // $5, $10, $15, ..., $500
  status: 'available' | 'claimed';
  owner_name?: string;
  owner_link?: string;
  owner_description?: string;
  claimed_at?: string;
}
```

## Pricing Formula

```
Price = $5 + (Space Number - 1) × $5

Examples:
- Space #001: $5
- Space #050: $250
- Space #100: $500
```

## Development Notes

- Currently using mock data in `/api/spaces/route.ts`
- Replace mock data with actual Cloudflare D1 queries for production
- Sample claimed spaces (001, 005, 013) included for demonstration

## Deployment

### Vercel (Frontend)

```bash
npm run build
vercel deploy
```

### Cloudflare (Workers + D1)

```bash
wrangler publish
```

## License

MIT

## Contact

For questions or support, contact: [your@email.com]

---

**onehundred** - Limited spaces, unlimited possibilities.
