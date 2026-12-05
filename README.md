# AUREN

A clothing e-commerce website built with Next.js. Browse products, pick a size, add to cart, and check out.

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS
- **Database and Auth:** Supabase (Postgres, Google OAuth)
- **Images:** Cloudinary
- **Cart state:** Zustand (saved in localStorage)
- **Payments:** Razorpay (planned)
- **Deploy:** Vercel

## Features

- Product listing with category filters (Men, Women, New Arrivals)
- Product detail page with an image gallery and size picker
- Add to cart with size, quantity controls, and a live navbar count
- Cart page with order summary and free-shipping rule
- Google sign-in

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
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
```

Add the Razorpay keys when payments are built.

## Project Structure

```
app/
  products/
    page.tsx          # product listing
    [id]/page.tsx     # product detail (server component, fetches from Supabase)
  cart/page.tsx       # cart page (client component, reads the cart store)
components/
  Navbar.tsx          # top navigation
  CartCount.tsx       # "Cart (n)" link, reads the cart store
  ProductGallery.tsx  # thumbnails + main image
  SizePicker.tsx      # size buttons + Add to cart
  AuthButton.tsx      # login / logout
lib/
  cartStore.ts        # Zustand cart (add, remove, update qty)
  supabase/server.ts  # Supabase server client
```

## Database

Two main tables:

- `products`: `id`, `name`, `description`, `price`, `discount_price`, `images` (array of Cloudinary URLs)
- `product_variants`: `id`, `product_id`, `size`, `stock`

The first URL in `images` is the main photo.

## Cart: How It Works

- The cart lives in a Zustand store and is saved in localStorage (`auren-cart`).
- A cart line is identified by `productId + size`, so the same item in two sizes is two lines.
- Prices in the cart are for display only. At checkout, prices must be re-read from Supabase on the server.

## Shipping Rules

Set in `app/cart/page.tsx`:

- Free shipping on orders of ₹ 499 and above
- ₹99 shipping below that

## Roadmap

- [x] Product listing and detail pages
- [x] Cart (add, update, remove)
- [ ] Checkout page
- [ ] Razorpay payments
- [ ] Orders saved in Supabase
- [ ] Admin panel (add products, upload images)

## Scripts

| Command         | What it does           |
| --------------- | ---------------------- |
| `npm run dev`   | Start the dev server   |
| `npm run build` | Build for production   |
| `npm run start` | Run the production build |
| `npm run lint`  | Run ESLint             |