# Supabase Connection Guide — RitlyProduction

This project is pre-structured for **Next.js App Router + Supabase (`@supabase/ssr`)**. Right now, the dashboard UI renders with typed mock data in `src/data/dashboard.mock.ts` so you can preview and refine the interface immediately.

---

## 1. Add Your Supabase Keys

1. Open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Go to **Project Settings** (gear icon) → **API** (or **Data API / API Keys**).
3. Copy your **Project URL** and **anon / public key**.
4. Create a `.env.local` file in the project root (`d:\ritlyproduction\.env.local`) by copying `.env.local.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

5. Restart the Next.js dev server (`npm run dev`) so the environment variables are loaded.

---

## 2. Project Structure Overview

```text
src/
├── app/
│   ├── globals.css              # Tailwind v4 theme & custom utilities
│   ├── layout.tsx               # Root layout, fonts, metadata
│   └── page.tsx                 # Super Admin Dashboard page
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx          # Left navigation & brand header
│   │   └── TopHeader.tsx        # Top search, notifications, profile bar
│   └── dashboard/
│       ├── WelcomeBanner.tsx
│       ├── KpiGrid.tsx
│       ├── PlatformActivityChart.tsx
│       ├── InstitutionCoverageChart.tsx
│       ├── GeographicCoverageCard.tsx
│       └── AdministrativeModules.tsx
├── data/
│   └── dashboard.mock.ts        # Mock data matching dashboard types
├── lib/
│   └── supabase/
│       ├── client.ts            # Browser client (use in 'use client' components)
│       ├── server.ts            # Server client (use in Server Components & Route Handlers)
│       └── middleware.ts        # Session refresh helper
├── types/
│   └── dashboard.ts             # TypeScript interfaces for all dashboard entities
└── proxy.ts                     # Next.js 16 proxy for auth session refresh
```

---

## 3. How to Use Supabase When Adding Functionality

- **In Client Components (`"use client"`)**:
  ```ts
  import { createClient } from "@/lib/supabase/client";
  const supabase = createClient();
  ```

- **In Server Components / Server Actions / Route Handlers**:
  ```ts
  import { createClient } from "@/lib/supabase/server";
  const supabase = await createClient();
  ```

- **Note on `proxy.ts`**:
  `src/proxy.ts` automatically refreshes Supabase auth cookies on requests once `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured in `.env.local`. Until then, it safely passes requests through without errors.

