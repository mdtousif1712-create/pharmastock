# PharmaStock

PharmaStock is a modern, responsive, simple pharmacy and clinic inventory management web application. It helps owners track stock, sales, and suppliers without the complexity of a full ERP.

## Features

- **Multi-tenant Architecture:** Organizations are isolated securely.
- **Inventory Management:** Track medicines, minimum stock levels, expiries, and purchase/selling prices.
- **Point of Sale (POS):** Fast and simple sales interface with automatic stock deduction.
- **Alerts:** Automated detection of low stock, out of stock, expiring soon, and expired medicines.
- **Dashboard & Reports:** See today's sales, inventory value, and important metrics at a glance.
- **Modern UI:** Built with Tailwind CSS, shadcn/ui, and a responsive mobile-friendly design with Dark Mode support.

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Components:** shadcn/ui, Lucide React icons
- **Database & Auth:** Supabase (PostgreSQL)

## Installation & Setup

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Supabase Setup:**
   - Create a new project on [Supabase](https://supabase.com).
   - Go to your Project Settings -> API and copy the `Project URL` and `anon public` key.

3. **Environment Variables:**
   - Rename `.env.example` to `.env.local`.
   - Fill in your Supabase credentials:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=your-project-url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
     ```

4. **Database Configuration:**
   - Open the SQL Editor in your Supabase Dashboard.
   - Copy the contents of `supabase/migrations/20240101000000_initial_schema.sql`.
   - Run the SQL script to create the tables, indexes, and Row Level Security (RLS) policies.

5. **Run the Application:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Getting Started

1. Click **Create Account** on the login page.
2. Enter your details and your Clinic/Pharmacy name.
3. You will be redirected to the Dashboard.
4. Add a Supplier, then add your first Medicine to start tracking inventory!
