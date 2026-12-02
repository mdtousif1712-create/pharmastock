# PharmaStock

PharmaStock is a modern, responsive pharmacy and clinic inventory management web application built with Next.js App Router, Tailwind CSS, and Supabase.

## Features

- **Multi-tenant Architecture:** Organizations are isolated securely with Supabase Row Level Security (RLS).
- **Inventory Management:** Track medicines, minimum stock levels, expiries, and purchase/selling prices.
- **Point of Sale (POS):** Fast sales interface with atomic stock deduction via PostgreSQL RPC (`create_sale_tx`).
- **Alerts:** Automated detection of low stock, out of stock, expiring soon, and expired medicines.
- **Dashboard & Reports:** See sales summaries, inventory valuation, and key metrics at a glance.

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui
- **Database & Auth:** Supabase (PostgreSQL + Supabase Auth + RLS)

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a Supabase project:**
   - Create a project in [Supabase](https://supabase.com).
   - Open **SQL Editor → New query**, paste `supabase/migrations/20240101000000_initial_schema.sql`, and click **Run**.

3. **Configure environment variables:**
   - Copy `.env.example` to `.env.local`:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
     NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
     ```
     *(Both `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are supported.)*

4. **Run the development server:**
   ```bash
   npm run dev
   ```

## Deploying to Vercel

1. Import this GitHub repository in **Vercel → Add New → Project**.
2. Add the two environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
3. Click **Deploy**.
4. In **Supabase → Authentication → URL Configuration**, add your Vercel URL (`https://your-app.vercel.app/**`) under **Redirect URLs** (or disable **Confirm email** under **Authentication → Providers → Email** for instant signup).
