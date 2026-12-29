# South Quality Cane Furniture — E-Commerce Platform

A production-ready e-commerce platform for South Quality Cane Furniture, a handcrafted cane and bamboo furniture manufacturer in Tamil Nadu, India.

**Location:** NH 32, Thulasenthira Puram, Near Sirkazhi / Mayiladuthurai, Tamil Nadu  
**WhatsApp:** +91 97511 41124

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + Custom design tokens |
| Database | MySQL via Prisma ORM |
| Auth | Auth.js v5 (NextAuth) |
| UI Components | Radix UI + shadcn/ui |
| State | React Hook Form, TanStack Query |
| Payments | Razorpay (configurable), COD, Manual |
| Images | Next.js Image + local/cloud storage |

---

## Quick Start

### Prerequisites
- Node.js 20+
- MySQL 8+
- npm or yarn

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your actual values
```

Required variables:
```
DATABASE_URL="mysql://user:password@localhost:3306/south_quality_cane"
AUTH_SECRET="your-32-char-secret"
AUTH_URL="http://localhost:3000"
```

### 3. Set up the database

```bash
# Generate Prisma client
npm run db:generate

# Create all tables
npm run db:migrate
# When prompted: enter a migration name like "init"

# Seed initial data (categories, payment settings, etc.)
ADMIN_EMAIL="admin@yourdomain.com" ADMIN_PASSWORD="YourStrongPassword123!" npm run db:seed
```

### 4. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Admin panel: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Project Structure

```
├── app/
│   ├── (store)/          # Customer-facing store
│   │   ├── page.tsx      # Homepage
│   │   ├── products/     # Product listing + detail
│   │   ├── categories/   # Category pages
│   │   ├── cart/         # Shopping cart
│   │   ├── checkout/     # Checkout flow
│   │   ├── account/      # Customer account
│   │   └── track-order/  # Order tracking
│   ├── admin/            # Admin dashboard
│   ├── auth/             # Login/register
│   └── api/              # API routes
├── components/
│   ├── store/            # Store-specific components
│   ├── admin/            # Admin components
│   ├── auth/             # Auth forms
│   └── shared/           # Shared (WhatsApp float, etc.)
├── lib/
│   ├── auth.ts           # Auth.js config
│   ├── db.ts             # Prisma client
│   ├── payments/         # Payment abstractions
│   ├── shipping/         # Shipping logic
│   └── ...
├── prisma/
│   ├── schema.prisma     # Complete database schema
│   └── seed.ts           # Seed script
├── types/                # TypeScript types
├── docs/                 # Project documentation
└── .env.example          # Environment variables template
```

---

## Admin Panel

Access at `/admin` after logging in with an admin account.

| Section | URL |
|---------|-----|
| Dashboard | /admin |
| Products | /admin/products |
| Inventory | /admin/inventory |
| Orders | /admin/orders |
| Customers | /admin/customers |
| Payments | /admin/payments |
| Promotions | /admin/promotions |
| Shipments | /admin/shipments |
| Analytics | /admin/analytics |
| Content | /admin/content |
| Settings | /admin/settings |

### Admin Roles

| Role | Access |
|------|--------|
| SUPER_ADMIN | Full access |
| OWNER | All except system roles |
| MANAGER | Products, orders, customers, inventory |
| ORDER_STAFF | Orders and shipments |
| CONTENT_MANAGER | Products, banners, content |
| SUPPORT_STAFF | Customers, order support |

---

## Payment Methods

The admin can enable/disable each payment method independently:

- Google Pay
- PhonePe  
- Net Banking
- Cash on Delivery (COD)
- Bank Transfer
- Razorpay (online gateway — requires account setup)

---

## Delivery

Configured via admin settings. Default zones cover:
- Tamil Nadu
- Puducherry
- Kerala
- Karnataka
- Andhra Pradesh
- Telangana
- Maharashtra

---

## Key Features

- **Handcrafted brand identity** — Premium design system with Forest Green + Warm Ivory + Cane Brown palette
- **Complete product management** — Variants, measurements, specifications, gallery images
- **Flexible payment system** — Admin-controlled per-method toggle, offline mode support
- **Order tracking** — Internal tracking timeline + optional courier API integration
- **Coupon engine** — Percentage, fixed, free shipping, minimum cart, usage limits
- **Admin dashboard** — Live KPIs from actual database records
- **WhatsApp integration** — Product enquiry and catalog request flows
- **Role-based access** — 6 admin roles with granular permissions
- **Responsive design** — Mobile-first, works on all screen sizes

---

## Development Roadmap

See [docs/IMPLEMENTATION_PROGRESS.md](docs/IMPLEMENTATION_PROGRESS.md) for detailed phase-by-phase progress.

**Current phase:** Phase 1 (Foundation) ✅ → Phase 2 (Storefront UI) 🔄

---

## Production Deployment

### Database
```bash
# Apply migrations to production database
npm run db:migrate -- --skip-generate
# or
npx prisma migrate deploy
```

### Environment
Ensure all required environment variables are set in production.  
Never commit `.env` to version control.

### Image Storage
Configure Cloudinary or AWS S3 for production image storage.  
Update `next.config.ts` with your CDN hostname.

### Payment Gateway
1. Create Razorpay account
2. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to environment
3. Enable Razorpay in Admin → Settings → Payments

---

## Important Notes

1. **Cost price** is never exposed to customers — only admin-visible
2. **Order snapshots** are immutable — product edits don't affect past orders
3. **Payment verification** always happens server-side
4. **Never** mark an order paid based on client-side confirmation
5. **Delivery times** are estimates, not guarantees

---

## Support & Contact

Business enquiries: WhatsApp +91 97511 41124  
Technical issues: See project documentation in `/docs`

---

*Built for South Quality Cane Furniture — a handcrafted furniture manufacturer in Tamil Nadu, India.*
