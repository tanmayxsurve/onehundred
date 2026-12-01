# onehundred - Limited Digital Showcase Platform

A Next.js application for a 100-space digital grid where each space is sold sequentially with increasing prices. Each claimed space displays the owner's profile with their icon, name, and description.

## Features

- **10×10 Grid**: 100 numbered spaces displayed in a responsive grid
- **Sequential Pricing**: Space #1 = $5, #2 = $10, incrementing by $5 per space
- **One-time Payment**: Each space is paid once, owned for life
- **Rich Profiles**: Display company name, description, website, and logo
- **Hover Cards**: Interactive tooltips showing full profile details
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Cloud Database**: Cloudflare D1 integration for persistent storage
- **No localStorage**: All data stored server-side in D1 database

## Tech Stack

- **Frontend**: Next.js 16 with React, TypeScript, Tailwind CSS
- **Font**: Bricolage Grotesque (Google Fonts)
- **Database**: Cloudflare D1 (SQLite)
- **Hosting**: Cloudflare Pages
- **API**: Next.js API Routes
- **Icons**: Favicon extraction from claimed websites

## Getting Started

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

### File Structure

```
onehundred/
├── app/
│   ├── page.tsx                 # Home page (10×10 grid)
│   ├── claim/page.tsx          # Claim space form
│   ├── checkout/page.tsx       # Payment confirmation
│   ├── how-it-works/page.tsx   # Explanation page
│   ├── terms/page.tsx          # Terms of service
│   ├── privacy/page.tsx        # Privacy policy
│   ├── refunds/page.tsx        # Refund policy
│   ├── api/
│   │   ├── spaces/route.ts     # GET all spaces from D1
│   │   ├── checkout/route.ts   # POST to claim space
│   │   └── preview/route.ts    # GET website preview
│   └── layout.tsx
├── lib/
│   ├── db.ts                   # Database utilities
│   └── spaces.ts               # Space calculations
├── schema.sql                  # D1 database schema
├── wrangler.toml              # Cloudflare configuration
├── CLOUDFLARE_DEPLOYMENT.md   # Deployment guide
└── package.json
```

## Database Schema

```sql
CREATE TABLE spaces (
  id INTEGER PRIMARY KEY,
  number TEXT UNIQUE,
  price INTEGER,
  status TEXT ('available' | 'claimed'),
  owner_name TEXT,
  owner_link TEXT,
  owner_description TEXT,
  owner_icon TEXT,
  claimed_at DATETIME
);
```

## API Endpoints

### GET `/api/spaces`
Fetches all 100 spaces with their current status and owner info

**Response:**
```json
[
  {
    "id": 1,
    "number": "001",
    "price": 5,
    "status": "claimed",
    "owner_name": "Acme Corp",
    "owner_link": "https://acme.example.com",
    "owner_description": "Building the future of work",
    "owner_icon": "https://acme.com/favicon.ico",
    "claimed_at": "2026-12-01T03:30:00Z"
  }
]
```

### POST `/api/checkout`
Claims a space and updates the database

**Request:**
```json
{
  "space": 2,
  "name": "Company Name",
  "url": "https://company.com",
  "description": "Company description",
  "icon": "https://company.com/favicon.ico",
  "price": 10
}
```

**Response:**
```json
{
  "success": true,
  "space": 2,
  "message": "Space claimed successfully"
}
```

### GET `/api/preview?url=example.com`
Fetches website metadata and favicon

**Response:**
```json
{
  "url": "https://example.com",
  "name": "Example",
  "description": "Example website",
  "icon": "https://example.com/favicon.ico"
}
```

## Deployment

### Prerequisites
- Cloudflare account
- Wrangler CLI: `npm install -g wrangler`
- GitHub repository

### Quick Deploy

```bash
# 1. Login to Cloudflare
wrangler login

# 2. Create D1 database
wrangler d1 create onehundred_spaces

# 3. Set up schema
wrangler d1 execute onehundred_spaces --file=schema.sql

# 4. Deploy to Cloudflare Pages
wrangler pages deploy

# Or use GitHub integration in Cloudflare Dashboard
```

See [CLOUDFLARE_DEPLOYMENT.md](CLOUDFLARE_DEPLOYMENT.md) for detailed instructions.

## User Flow

### Claiming a Space

1. **Home** - User sees the 10×10 grid with available and claimed spaces
2. **Claim Page** - User enters their website URL
3. **Preview** - System fetches metadata (name, description, icon)
4. **Review** - User confirms or edits the preview
5. **Checkout** - User reviews price and completes "payment"
6. **Success** - Space is claimed and appears on grid immediately
7. **Home** - Grid updates to show new claimed space

### Pages

- **Home (`/`)**: Main grid display, shows all spaces
- **How it Works (`/how-it-works`)**: 4-step explanation of the platform
- **Claim (`/claim`)**: Form to claim the next available space
- **Checkout (`/checkout`)**: Payment confirmation page
- **Terms (`/terms`)**: Terms of service template
- **Privacy (`/privacy`)**: Privacy policy template
- **Refunds (`/refunds`)**: Refund policy template

## Key Features Explained

### Sequential Spaces
Spaces can only be claimed in order. If space #3 is available, that's the next one that can be claimed. This creates scarcity and urgency.

### Pricing Model
- Space #001: $5
- Space #002: $10
- Space #003: $15
- ...
- Space #100: $500

Each space costs $5 more than the previous one.

### Hover Cards
On desktop, hovering over a claimed space shows:
- Company logo/icon
- Company name
- Company description
- Website URL
- Space number and status

### Responsive Design
- Desktop: Full grid with hover effects and sidebar
- Tablet: Adjusted grid spacing
- Mobile: Single column with simplified tiles

## Color Palette

```css
--paper: #E8ECE6     /* Background */
--cell: #F5F7F3      /* Card background */
--ink: #101A14       /* Text */
--muted: #56645A     /* Secondary text */
--line: #BFC9C1      /* Borders */
--green: #1E7B4D     /* Primary accent */
--green-deep: #145A37 /* Hover state */
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Mobile)

## Performance

- **Static Generation**: Pages pre-rendered at build time
- **Incremental Static Regeneration**: New claims update the grid in real-time
- **Image Optimization**: Cloudflare image optimization
- **Caching**: 24-hour cache on grid data with no-store on API calls for real-time updates

## Development

### Environment Variables

```env
# Local dev (optional)
NEXT_PUBLIC_API_URL=http://localhost:3000

# Cloudflare deployment
DATABASE_ID=your_d1_database_id
```

### Scripts

```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run linter
```

### Adding a New Space Feature

1. Update schema.sql if needed
2. Add API endpoint in `/api/`
3. Update frontend component in `/app/`
4. Test locally with `npm run dev`
5. Deploy with `wrangler pages deploy`

## Troubleshooting

### Spaces not showing
- Check D1 database is initialized: `wrangler d1 list`
- Verify schema: `wrangler d1 execute onehundred_spaces --command="SELECT COUNT(*) FROM spaces;"`
- Check API: Visit `/api/spaces` in browser

### Favicon not loading
- Website must have a valid favicon at `/favicon.ico`
- Or define it in meta tags: `<link rel="icon" href="...">`
- Check CORS - some hosting platforms block favicon requests

### Scroll issues on pages
- Clear browser cache
- Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
- Check that page has `useEffect` to reset overflow

### Payment not saving
- Verify D1 database connection
- Check CloudFlare dashboard for error logs
- Ensure space isn't already claimed

## Future Enhancements

- [ ] Stripe/Dodo Payments integration
- [ ] User accounts and dashboard
- [ ] Admin panel for management
- [ ] Analytics dashboard
- [ ] Email notifications
- [ ] Dark mode
- [ ] Internationalization (i18n)
- [ ] Space transfer/resale

## License

MIT - See LICENSE file

## Support

For questions or issues, create a GitHub issue or contact the team.

## Credits

Built with Next.js, Cloudflare, and ❤️

---

**Live Demo**: https://onehundred.dev (when deployed)
**GitHub**: https://github.com/tanmayxsurve/onehundred
