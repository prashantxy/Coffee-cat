# Daily Nourish by Srivats

An animated product site and online store for **Srivats Wellness & Lifestyle**. It sells one product, Daily Nourish (a nuts, seeds and cereal powder mix), in 250g and 500g jars.

| | |
|---|---|
| Client | Srivats Wellness & Lifestyle, made by Vatsalya Super Foods Private Limited, Agra |
| Preview | https://coffee-cat-eosin.vercel.app |
| Status (27 December 2026) | Built, not launched. See [Before launch](#before-launch) |

The repo is called Coffee-cat because the design began with a coffee theme. It was later redone around the client's product, a pulses and nuts blend.

## What I built

**Landing page**, in scroll order:

| Section | File | What happens |
|---|---|---|
| Hero | `components/Hero.tsx` | 3D jar turns while gram, almonds and seeds circle it, then rain down on scroll |
| Marquee, Manifesto | `components/Marquee.tsx`, `Manifesto.tsx` | Moving text band and brand story |
| Why cards | `components/WhyCards.tsx` | Pinned stack of six cards |
| From gram to jar | `components/GrindStory.tsx` | Pinned 3D story: grains fall into a mortar, are ground, and fill the jar |
| Ingredients, Rituals, Nutrition | `components/*.tsx` | The blend, ways to use it, nutrition receipt |
| Shop | `components/ShopCta.tsx` | Size, price, quantity and add to cart |

**Store**

- Cart drawer, sign up, log in, password reset, checkout with coupons, Razorpay payment
- Order confirmation, order history and delivery tracking for customers
- Admin area at `/admin` for orders, prices, stock and coupons
- Emails for order confirmation, new-order alerts, shipping and the contact form

## Tech

| Part | Used |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS 4. Colours are tokens in `app/globals.css`, taken from the jar label |
| Motion | GSAP ScrollTrigger, Lenis smooth scroll |
| 3D | three.js |
| Database and login | Supabase (Postgres, Row Level Security, Auth) |
| Payments | Razorpay |
| Email | Resend |
| Cart and validation | zustand (saved in the browser), zod |

This Next.js version differs from older ones. Read `AGENTS.md` before changing framework code.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # http://localhost:3000
```

Without Supabase settings the landing page still works, and the shop section shows "Order by email".

| Command | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm test` | Unit tests for coupons, totals, validation, signatures, emails and redirects |

### Settings

`.env.example` lists every variable. Never commit real values.

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Full site address. Sign-up and password emails need it |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Safe in the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Bypasses all database rules |
| `RAZORPAY_KEY_ID`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same value in both |
| `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | **Server only** |
| `RESEND_API_KEY`, `EMAIL_FROM` | `EMAIL_FROM` must be on a domain verified in Resend |
| `ADMIN_EMAIL` | Gets new-order alerts and contact messages |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional footer link |

### Database

1. Open the Supabase SQL Editor, paste all of `supabase/schema.sql` and run it. It is safe to run again, and it upgrades a database made with the client's first schema.
2. Supabase may warn about a table called `smoothies`. That is a false alarm caused by the words "blend into smoothies". Choose **Run without RLS**: the script turns on Row Level Security itself.
3. Sign up on the site, then make that account an admin:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'YOUR_EMAIL');
   ```

4. Enter stock at `/admin/products`. Stock starts at 0, which shows as "Sold out".

## How it works

### Buying

1. `BuyBox` puts a size in the cart. Prices in the browser are for display only.
2. `/checkout` requires login. `POST /api/payment/create-order` reads prices and stock again from the database, applies the coupon, creates the Razorpay order and saves ours as `pending`.
3. Razorpay takes the payment in its own window. Card details never reach this server.
4. `POST /api/payment/verify` checks Razorpay's signature. `POST /api/payment/webhook` does the same job if the customer closes the page early.
5. Both call the database function `complete_order_payment`. It locks the order, marks it paid, lowers stock and counts the coupon in one transaction, so an order is only processed once.
6. If an order is oversold or a coupon goes past its limit, the order is flagged for the admin, because the customer has already paid.

### 3D scenes

- `lib/three/stage.ts`: renderer, lights and loop. It draws only while on screen.
- `lib/three/models.ts`: jar, mortar, pestle and grains, all made in code. The jar's proportions were measured from the product photo.
- `lib/three/hero-scene.ts` and `grind-scene.ts`: GSAP changes a small state object on scroll, and the scene reads it on each frame.
- `components/Scene3D.tsx`: loads a scene when needed, with a jar photo as the hero's fallback.
- Visitors who prefer reduced motion get still versions.
- Phones get still artwork and never download the 3D code (`LITE` in `lib/gsap.ts`).

### Security

- Login runs on the server, with HttpOnly session cookies that scripts cannot read. Supabase hashes the passwords.
- No session is kept in server memory, so it can run on many servers.
- Row Level Security is on for every table. Customers can read only their own orders and cannot write to them.
- Admin checks happen on the server for every admin page and request.
- Input validation, body size limits, and rate limits stored in the database.
- Payment and webhook signatures are compared in constant time.

## Where to change things

| To change | Go to |
|---|---|
| Price, MRP, stock, on or off sale | `/admin/products` |
| Backup prices shown when the database is unreachable | `LIST_PRICES` in `lib/store-config.ts` |
| Coupons | `/admin/coupons` |
| Delivery charge, free delivery limit, support contact | `lib/store-config.ts` |
| Refund and delivery times on the policy pages | `POLICY` in `lib/store-config.ts` |
| Policy wording | `app/(shop)/refunds`, `shipping`, `terms`, `privacy` |
| Colours | `app/globals.css` |
| Email wording | `lib/email/templates.ts` |
| Tables and database rules | `supabase/schema.sql`, then run it again |
| Photos, label and logo | `public/assets` |

### Images

The client supplied the 250g and 500g jar photos and the vector logo.

- `jar-250.webp`, `jar-500.webp`: jars with the background removed
- `jar-label.webp`: wraps round the 3D jar. The front is unrolled from the 500g photo. **The back is my own layout**, because the photos do not show it. Replace it if the client sends the flat label artwork.
- `label-dadi.webp`: label illustration for the "Dadi's recipe" card
- `logo.svg` is the original. `logo-mark.svg` and `logo-wordmark.svg` are parts of it for the header

## Folders

```
app/            landing page, (shop) pages, api routes, auth links
components/     landing sections, plus shop/, auth/ and admin/
lib/            pricing, checkout, payments, email/, supabase/, three/
store/cart.ts   cart
supabase/       schema.sql
tests/          unit tests
proxy.ts        refreshes the login session
```

## Testing done

- Unit tests, SQL tests on a new and an upgraded database, and a full browser journey from cart to delivery tracking, on desktop and phone sizes.
- Load test on a laptop with 50 requests at a time and no errors.
- Razorpay, Resend and Supabase Auth were **stand-ins** in those tests. A real payment, a real email and a real phone still need testing.

Only the unit tests are in this repo.

## Before launch

- [ ] Add all the settings above in Vercel, with the live web address. The preview has no Supabase settings yet
- [ ] Enter stock and create the admin account
- [ ] Decide the 5% offer. The site advertises it, but no coupon exists
- [ ] Set the delivery charge, now ₹0 as a placeholder
- [ ] Have the client confirm the policy pages, and the numbers in `POLICY` in `lib/store-config.ts`
- [ ] Razorpay: business approval, live keys, and a webhook to `/api/payment/webhook` for `payment.captured`, `payment.failed` and `refund.processed`
- [ ] Resend: verify the domain and set `EMAIL_FROM`
- [ ] Supabase Auth: set the live site and redirect URLs, and use Resend for sign-up emails
- [ ] Place and refund one real order from a phone
