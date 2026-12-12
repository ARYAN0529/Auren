# AUREN

A full-stack clothing e-commerce website. Browse products, pick a size, add to cart, save delivery addresses, pay with Razorpay, and track the order.

**Live demo:** https://aurenx-store.vercel.app (Razorpay runs in **test mode**, so no real money moves)

<!-- Add 2-3 screenshots here: home, product page, checkout, order confirmation -->

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS
- **Database and Auth:** Supabase (Postgres, Google OAuth, Row Level Security)
- **Payments:** Razorpay (test mode)
- **Cart state:** Zustand (saved in localStorage)
- **Validation:** Zod
- **Deploy:** Vercel (auto-deploys from GitHub)

## Features

- Product listing with category filters (Men, Women, Sale)
- Product detail page with an image gallery and a size picker (out-of-stock sizes are disabled)
- Cart with size, quantity controls, and a live navbar count
- Google sign-in
- Saved delivery addresses (multiple, with a default, and delete)
- Razorpay checkout (UPI, cards, net banking)
- Order confirmation page with a status tracker
- Stock reduces automatically when an order is paid

## Payment Flow

1. Customer picks an address and clicks Pay.
2. The server reads the cart (**product ids, sizes and quantities only**) and recalculates every price from the database.
3. A `pending` order and its `order_items` (price snapshots) are saved in Supabase.
4. The server creates a Razorpay order using its own calculated amount.
5. The Razorpay popup opens and the customer pays.
6. The server verifies the payment signature (HMAC SHA-256).
7. A single database function marks the order `paid` and reduces stock in one transaction.
8. The customer lands on the order page.

A **webhook** (`payment.captured`) runs the same confirmation as a backup, in case the customer closes the tab after paying.

## Security Decisions

- **Prices are never trusted from the browser.** The total is always recalculated on the server.
- **Signatures are verified** for both the browser callback and the webhook, using constant-time comparison.
- **Idempotent confirmation.** Only `pending` orders can become `paid`, and `razorpay_payment_id` is unique, so duplicate callbacks cannot double-process or reduce stock twice.
- **Row Level Security** on every table. Users can read only their own cart, addresses and orders. Orders can only be written by the server (service role), never from the browser.
- **Secrets stay on the server.** The service role key and Razorpay secret are never exposed to the client (`server-only` import on the admin client).
- **Order snapshots.** Each order stores its own delivery address and item prices, so later edits never change past orders.

## Getting Started

```bash
# 1. install dependencies
npm install

# 2. add environment variables (see below)
cp .env.example .env.local

# 3. start the dev server
npm run dev
```

Open http://localhost:3000.

## Environment Variables

Create `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server only

# Razorpay (test keys start with rzp_test_)
RAZORPAY_KEY_ID=
NEXT_PUBLIC_RAZORPAY_KEY_ID=      # same value as above, the popup needs it
RAZORPAY_KEY_SECRET=              # server only
RAZORPAY_WEBHOOK_SECRET=          # server only, same string as in the Razorpay dashboard
```

## Database Setup

Run the SQL migration in the Supabase SQL Editor. It creates the tables, indexes, RLS policies, the signup trigger, and the `confirm_payment` function.

Tables: `profiles`, `categories`, `products`, `product_variants`, `addresses`, `cart`, `orders`, `order_items`.

Stock is stored per size in `product_variants`, so each size has its own count.

## Testing Payments

Use Razorpay test mode:

- **UPI:** `success@razorpay` (type it in, don't pick an app)
- **Failure case:** `failure@razorpay`
- **Card:** use an Indian test card from Razorpay's docs

## Webhook Setup

In Razorpay (Test Mode): Settings, Webhooks, Add New Webhook.

- URL: `https://<your-domain>/api/razorpay-webhook`
- Event: `payment.captured`
- Secret: same value as `RAZORPAY_WEBHOOK_SECRET`

## Project Structure

```
app/
  actions/
    address.ts            # save, list, delete addresses (Zod validated)
    order.ts              # create order, verify payment (server actions)
  api/razorpay-webhook/
    route.ts              # webhook: signature check, amount check, confirm
  auth/callback/route.ts  # Google OAuth code exchange
  products/               # listing and [id] detail pages
  cart/page.tsx           # cart page
  checkout/page.tsx       # address picker, Razorpay popup
  orders/[id]/page.tsx    # confirmation and status tracker
components/
  Navbar.tsx, AuthButton.tsx, CartCount.tsx
  ProductCard.tsx, ProductGallery.tsx, SizePicker.tsx
lib/
  cartStore.ts            # Zustand cart
  payments.ts             # markOrderPaid (shared by verify and webhook)
  supabase/
    client.ts             # browser client
    server.ts             # server client (reads the login session)
    admin.ts              # service role client (server only)
proxy.ts                  # refreshes the Supabase session on each request
```

## Roadmap

- [x] Product listing and detail pages
- [x] Cart (add, update, remove)
- [x] Google login (Supabase Auth)
- [x] Saved addresses
- [x] Checkout with Razorpay (test mode)
- [x] Signature verification and webhook
- [x] Orders saved in Supabase, stock reduction
- [ ] My Orders list
- [ ] Require login at checkout
- [ ] Edit address and choose default
- [ ] Admin panel (add products, update order status)
- [ ] Cloudinary image and video uploads

## Scripts

| Command         | What it does             |
| --------------- | ------------------------ |
| `npm run dev`   | Start the dev server     |
| `npm run build` | Build for production     |
| `npm run start` | Run the production build |
| `npm run lint`  | Run ESLint               |