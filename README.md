# Patel iPhone Care Kavali

A complete, production-ready Mobile Shop Management website — storefront + admin
dashboard — built with **HTML5, CSS3, vanilla JavaScript, Node.js/Express**, and
**Supabase** (Postgres + Storage + Realtime) as the database.

---

## ✨ Features

- Apple-inspired storefront: hero banner, live search, 7 product categories,
  product grid, product detail page with image zoom
- **Buy Now** popup: pick quantity + selling price → stock is reduced and the
  sale is saved to `sales` automatically, with a thank-you confirmation
- Admin login (password protected), dashboard with live stats (total products,
  total stock, today's sales, total sales)
- Full product management: upload (with image), edit, update, delete
- Sales history with search + date filter
- Toast notifications, page loader, skeleton loading states, image zoom, dark
  mode, low-stock / out-of-stock badges, WhatsApp + Call floating buttons,
  Google Maps embed
- Fully responsive: mobile, tablet, laptop, desktop

---

## 🗂 Project Structure

```
patel-iphone-care/
├── frontend/
│   ├── index.html            Home page (hero, search, categories)
│   ├── categories.html       All categories
│   ├── products.html         Product grid + filters + Buy Now
│   ├── product-details.html  Single product page
│   ├── admin.html            Dashboard + product management
│   ├── login.html            Admin login
│   ├── sales.html            Sales history
│   ├── css/style.css         Full design system & responsive styles
│   ├── js/                   config.js, api.js, main.js, products.js,
│   │                         product-details.js, admin.js, login.js, sales.js
│   └── images/placeholder.svg
├── backend/
│   ├── server.js             Express app entry point
│   ├── config/supabase.js    Supabase client (service role)
│   ├── middleware/auth.js    Admin token issue/verify
│   ├── routes/
│   │   ├── products.js       CRUD + search + image upload
│   │   ├── sales.js          Create sale (stock↓) + history
│   │   └── admin.js          Login/logout + dashboard stats
│   ├── package.json
│   └── .env.example
├── supabase/
│   └── schema.sql            Tables, RLS policies, storage bucket, realtime
└── README.md
```

---

## 🚀 Getting Started

### 1. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** → paste the contents of `supabase/schema.sql` → **Run**.
   This creates the `products`, `sales`, and `admin` tables, enables Row Level
   Security with read-only public policies, turns on Realtime for `products`
   and `sales`, and creates a public `product-images` Storage bucket.
3. Go to **Project Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY`
   - `anon public` key → `SUPABASE_ANON_KEY` (kept for completeness; the
     backend only needs the service role key)

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in your Supabase values:

```
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_PASSWORD=iphone care
ADMIN_TOKEN_SECRET=change-this-to-a-long-random-string
```

> ⚠️ Never commit `.env` or expose the service role key in frontend code —
> it bypasses Row Level Security.

### 3. Install & run

```bash
cd backend
npm install
npm start          # or: npm run dev (auto-restart with nodemon)
```

The server starts on **http://localhost:5000** and also serves the entire
`frontend/` folder as static files — so opening `http://localhost:5000` in
your browser gives you the whole site with zero extra configuration.

(If you prefer to serve the frontend separately — e.g. with VS Code's Live
Server on port 5500 — just make sure the port is included in `CORS_ORIGIN`
in your `.env`.)

### 4. Log in as admin

Go to **Admin Login** in the nav, or `http://localhost:5000/login.html`, and
use the password:

```
iphone care
```

(Change this any time by updating `ADMIN_PASSWORD` in `.env`.)

---

## 🖼 About images

This project ships with a lightweight SVG placeholder
(`frontend/images/placeholder.svg`) shown for any product without a photo.
Real product photography, hero imagery, and category art are business-owned
assets — upload your own product photos from the **Admin → Products** form;
they're stored in Supabase Storage (`product-images` bucket) and served over
a public URL automatically. Category icons and the hero's animated phone
illustration are hand-built inline SVG, so there are no missing image
dependencies out of the box.

---

## 🔎 Search behavior

The search bar (home page and Products page) queries `name`, `model`, and
`category` with a case-insensitive partial match, e.g.:

- `Y20` → matches "Vivo Y20"
- `One Plus` → matches OnePlus products
- `iPhone` → matches all iPhone products

---

## 🔐 How admin auth works

There's no separate user-accounts system — just a single shop password
(`ADMIN_PASSWORD`). On successful login the backend issues a signed, 12-hour
token (`middleware/auth.js`) which the frontend stores in `localStorage` and
sends as a `Bearer` token on every admin-only request (product create/edit/
delete, dashboard stats, sales history).

---

## 🧩 Realtime (optional, ready to wire up)

`schema.sql` already adds `products` and `sales` to the `supabase_realtime`
publication. If you want the storefront to reflect stock changes live without
a page refresh, you can subscribe to Postgres Changes directly from the
frontend using the Supabase JS client (`@supabase/supabase-js` via CDN) with
your `SUPABASE_URL` + `SUPABASE_ANON_KEY` — the schema and RLS policies are
already in place for it.

---

## 📦 Deploying

- **Backend**: any Node host (Render, Railway, Fly.io, a VPS, etc.). Set the
  same environment variables from `.env.example`.
- **Frontend**: served automatically by the same Express app, or deploy the
  `frontend/` folder separately to any static host (Netlify, Vercel, GitHub
  Pages) — just point `API_BASE_URL` in `frontend/js/config.js` at your
  deployed backend URL.

---

## 🛠 Tech Stack

Frontend: HTML5, CSS3 (custom design system, no framework), vanilla JavaScript
Backend: Node.js, Express, Multer (image uploads)
Database & Storage: Supabase (Postgres, Storage, Realtime, Row Level Security)

---

Built for **Patel iPhone Care Kavali** — Mobiles, Cases, Tempered Glass, UV
Glass, Chargers, Earbuds & Repair Services.
