# AUREN

A clothing store I built to learn full-stack development. You can browse products, pick a size, add to cart, save an address, pay with Razorpay and see your order status.

Live: https://aurenx-store.vercel.app

Payments run in Razorpay test mode, so no real money is charged.

## Stack

- Next.js (App Router) and TypeScript
- Tailwind CSS
- Supabase for the database and Google login
- Razorpay for payments
- Cloudinary for product photos and videos
- Zustand for the cart, Zod for validation
- Hosted on Vercel

## What it does

- Product list with category filters
- Product page with a size picker (sold out sizes are disabled)
- Cart that remembers items in the browser
- Google login
- Saved addresses, with a default one
- Checkout with UPI, cards and net banking
- Order page with a status tracker
- Stock goes down when an order is paid
- Admin panel for orders and products, with photo and video upload

## How payment works

1. The browser sends only product ids, sizes and quantities. Never prices.
2. The server looks up the real prices in the database and works out the total.
3. It saves a pending order, then creates the Razorpay order with that total.
4. After payment, the server checks Razorpay's signature.
5. One database function marks the order paid and lowers the stock, together in a single transaction.

There is also a webhook that does the same thing. It covers the case where someone pays and closes the tab before step 4 runs. Both paths are safe to run twice, because only a pending order can become paid.

## Security choices

- Prices are always calculated on the server
- Row Level Security on every table, so users only see their own cart, addresses and orders
- Orders can only be written by the server, not by the browser
- The service role key and Razorpay secret never reach the browser
- Admin pages and admin actions check the user's role on the server
- Photo uploads are signed by the server and only admins can get a signature
- Each order keeps its own copy of the address and prices, so later edits don't change old orders

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000

## Environment variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

RAZORPAY_KEY_ID=
NEXT_PUBLIC_RAZORPAY_KEY_ID=      # same value as RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## Database

The full schema is in `supabase/migrations/001_schema.sql`. Run it in the Supabase SQL Editor on a new project. It is meant for setting up a fresh database, so don't push it to one that already has the tables.

To make yourself an admin after logging in once:

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

Then open `/admin`.

## Testing payments

In Razorpay test mode, choose UPI and type `success@razorpay`. Use `failure@razorpay` to test a failed payment.

For the webhook, add `https://your-domain/api/razorpay-webhook` in the Razorpay dashboard, select the `payment.captured` event, and use the same secret as `RAZORPAY_WEBHOOK_SECRET`.

## Folder layout

```
app/
  actions/        server actions (addresses, orders, admin)
  admin/          dashboard, orders, products
  api/            razorpay webhook, cloudinary signing
  auth/callback/  Google login redirect
  cart, checkout, orders/[id], products/
components/       Navbar, ProductCard, SizePicker, admin forms
lib/              cart store, payments, supabase clients, admin check
proxy.ts          keeps the login session fresh
```

## Still to do

- My Orders page for customers
- Make checkout require login
- Edit an address and pick the default
- Refunds and restoring stock when an order is cancelled
- Real Razorpay keys (needs KYC)

## Planned for later

- Email notifications with Resend (order confirmation, status updates)
- Shipping with Shiprocket (create shipments, track deliveries)