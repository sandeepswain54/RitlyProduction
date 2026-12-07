<div align="center">

<img src="public/ritly-logo.jpg" alt="RitlyProduction Logo" width="84" />

# RitlyProduction

**A Unified Menstrual Health Supply Chain, QR Traceability & Multilingual AI Awareness Platform**

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?logo=next.js)](https://nextjs.org/)
[![React Native](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo)](https://expo.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Realtime-3ECF8E?logo=supabase)](https://supabase.com/)
[![Gemini AI](https://img.shields.io/badge/Google-Gemini%20AI-4285F4?logo=google)](https://ai.google.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)

</div>

---

## Overview

**RitlyProduction** connects **Government Departments, Manufacturers, Warehouses, Logistic Partners, Educational Institutions, NGOs, Healthcare Organizations, and Public Beneficiaries** across a real-time **Next.js Web Portal** and **React Native (Expo) Mobile Application** backed by **Supabase** and **Google Gemini AI**.

### Key Capabilities
- **7 Organization Web Portals + Super Admin Console** with real-time KPIs, OpenStreetMap (`Leaflet`) route & district coverage, Stripe subscription onboarding, Excel import/export, and real-time notification bell + sound alerts.
- **Role-Based Mobile App (19+ Operational Roles)** with Supabase Auth, offline-first AsyncStorage sync (`idempotency_key` deduplication), camera photo proof, and real-time task synchronization.
- **QR-Based End-to-End Batch Traceability** from manufacturing & QC to warehouse GRN (with partial receipt & discrepancy tracking), logistics pickup/delivery, and final institution/NGO/healthcare receipt — plus a public-safe `/verify/batch/[token]` authenticity page.
- **Gemini AI Proof Verification & Multilingual Companion ("Riya")** supporting **English, हिन्दी (Hindi), and ଓଡ଼ିଆ (Odia)** voice input, real-time lip-sync, and interactive **Learn & Play** menstrual health games (no login required).

---

## System Workflow (Web + Mobile)

![End-to-End System Flowchart](docs/screenshots/architecture-flowchart.jpg)

```mermaid
flowchart LR
  GOV["1. Government Portal<br/>POs, Allocation & Traceability"] -->|Create PO| MFG["2. Company / Manufacturer<br/>Create Batch + Generate QR"]
  MFG -->|Notify Mobile| QC["Mobile QC Inspector<br/>Scan Batch QR & Approve"]
  QC -->|Dispatch Order| DISP["Mobile Dispatch Staff<br/>Scan QR & Confirm Dispatch"]
  DISP -->|In Transit| WH["3. Warehouse Portal<br/>Assign Receiving Operator"]
  WH -->|Scan QR & GRN| WHM["Mobile Receiving Operator<br/>Confirm Qty / Discrepancy"]
  WHM -->|Assign Driver & Vehicle| LOG["4. Logistic Partner<br/>Live Tracking & Fleet"]
  LOG -->|Pickup & Delivery QR Scan| DRV["Mobile Driver / Agent<br/>e-POD & Photo Proof"]
  DRV --> DEST["5. Institution / NGO / Healthcare<br/>Scan QR & Confirm Receipt"]
  DEST -->|Beneficiary Distribution| BEN["Students / Community / Patients<br/>Riya AI + Learn & Play"]
  GOV ---|Realtime Events| TRACE["Product Traceability Timeline<br/>+ Super Admin Telemetry"]
  MFG -.-> TRACE
  WH -.-> TRACE
  LOG -.-> TRACE
  DEST -.-> TRACE
```

---

## Platform Showcase

### Web Portal — Role-Based Dashboards

| Role | Live Features | Preview |
| :--- | :--- | :---: |
| **Government Department** | Procurement, OpenStreetMap Route Overview, Product Traceability & Alerts | ![Government Dashboard](docs/screenshots/web-government-dashboard.jpg) |
| **Company / Manufacturer** | Production & Dispatch Trends, Batch QR Generation, Orders & Staff | ![Company Dashboard](docs/screenshots/web-company-dashboard.jpg) |
| **Warehouse** | Goods Receiving (Inward), Pending Dispatches & Receiving Operator Assignment | ![Warehouse Dashboard](docs/screenshots/web-warehouse-inward.jpg) |
| **Logistic Partner** | Live Shipment Tracking (OpenStreetMap), Active Orders & Driver Assignment | ![Logistics Dashboard](docs/screenshots/web-logistics-dashboard.jpg) |
| **Educational Institution** | Order Tracking, Stock Availability, Hostel Wardens & Student Distribution | ![Institution Dashboard](docs/screenshots/web-institution-dashboard.jpg) |
| **NGO Partner** | Staff Management, Real-Time Employee Performance Cards & Outreach | ![NGO Dashboard](docs/screenshots/web-ngo-performance.jpg) |
| **Healthcare Organization** | Facility Ops, Live Task Proof Photos & Gemini AI Verification | ![Healthcare Dashboard](docs/screenshots/web-healthcare-ai-proof.jpg) |

### Mobile App — Public Awareness, AI & Role Operations

<p align="center">
  <img src="docs/screenshots/mobile-public-awareness.jpg" alt="Public Menstrual Health Awareness" width="210" />
  <img src="docs/screenshots/mobile-riya-ai.jpg" alt="Riya Multilingual AI Companion" width="210" />
  <img src="docs/screenshots/mobile-learn-play-game.jpg" alt="Learn and Play Interactive Game" width="210" />
</p>

<p align="center">
  <img src="docs/screenshots/mobile-org-select.jpg" alt="Staff and Partner Organization Login" width="210" />
  <img src="docs/screenshots/mobile-ngo-field-worker.jpg" alt="NGO Field Worker Dashboard" width="210" />
  <img src="docs/screenshots/mobile-ngo-distribution.jpg" alt="NGO Community Distribution Form" width="210" />
</p>

---

## Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Web Portal** | Next.js `16.4.6` (App Router + Turbopack), React `19.3.0`, TypeScript, Tailwind CSS `4`, Lucide Icons |
| **Mobile App** | Expo `~58.1.0`, React Native `0.88.1`, React Navigation `7` (Stack + Bottom Tabs), `expo-camera`, `expo-audio`, `expo-speech`, `expo-file-system`, `expo-image-picker`, `expo-linear-gradient`, AsyncStorage |
| **Backend & Database** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`), PostgreSQL, Row Level Security (RLS), PL/pgSQL Atomic RPCs, Supabase Realtime, Supabase Storage |
| **AI & Vision** | Google Gemini API (`gemini-2.0-flash`, `gemini-2.5-flash`, `gemini-flash-lite-latest`) for multilingual voice/text Q&A, dashboard insights, and task proof image verification |
| **Maps, QR & Payments** | Leaflet + OpenStreetMap (`leaflet`), `qrcode` (PNG & printable batch labels), `xlsx` (Excel import/export), Stripe (`stripe`) |

---

## Organization Roles Supported

| Organization | Web Portal Modules | Mobile App Roles |
| :--- | :--- | :--- |
| **Super Admin** | Org Verification, User & Role Mgmt, OpenStreetMap Coverage, Telemetry, Audit Logs | — |
| **Government Department** | Procurement & POs, Contracts, **Product Traceability**, Warehouses, Field Ops, Employees | `District Officer`, `Field Officer`, `Inspection Officer` |
| **Company / Manufacturer** | Production & Batches (**QR + Print Label**), Orders (**Create Batch**), Dispatch, QC, Employees | `Production Operator`, `QC Inspector`, `Dispatch Staff` |
| **Warehouse** | Goods Receiving (Assign to Mobile), Storage, Allocation, Picking, Employees | `Receiving Operator`, `Inventory Operator`, `Picker / Packer`, `Dispatch Operator` |
| **Logistic Partner** | Shipment Orders (Assign Driver & Vehicle), Live Map Tracking, Fleet, POD, Employees | `Driver`, `Delivery Agent`, `Fleet Supervisor` |
| **Educational Institution** | Inventory & Stock, Orders, Hostel/Staff Assignment, Employees | `Institution Coordinator`, `Hostel Warden`, `Distribution Staff` |
| **NGO** | Supply Requests, Distribution & Outreach, Field Ops & Surveys, Employees & Performance | `Field Worker`, `Health Educator`, `Survey Officer` |
| **Healthcare Organization** | Facility Inventory, Consultations, Facilities, Inspections, Employees & Performance | `Healthcare Worker`, `Pharmacist / Storekeeper`, `Health Educator`, `Facility Inspector` |
| **Public (No Login)** | Landing Portal & `/verify/batch/[token]` QR Authenticity Check | Interactive Awareness Topics, **Riya AI Companion**, **Learn & Play Games** |

---

## Project Structure

```text
ritlyproduction/
├── src/                          # Next.js Web Portal
│   ├── app/
│   │   ├── admin/                # Super Admin Console
│   │   ├── portal/               # Organization Role Portal
│   │   ├── verify/batch/[token]/ # Public QR Batch Authenticity Page
│   │   └── api/                  # REST APIs (ai, company, govt, org, traceability, notifications, stripe)
│   ├── components/
│   │   ├── portal/roles/         # 7 Organization Web Dashboards + Shared Employee Performance & QR Modals
│   │   └── shared/               # NotificationBell (Portal + Sound), OpenStreetMapView, GeminiInsightsCard
│   └── hooks/                    # Realtime Supabase hooks (useSupplyChainData, useOrgOperations, etc.)
├── mobile/                       # Expo React Native Mobile App
│   ├── navigation/               # RootNavigator (Public + Govt + Company + Org Stacks)
│   ├── screens/
│   │   ├── public/               # PublicAwareness, LearnAndPlay, HumanAICompanion (Riya)
│   │   ├── company/              # Production, QC, Dispatch
│   │   ├── district/, field/, inspection/  # Government Mobile Roles
│   │   ├── org/                  # Institution, Warehouse, Logistics, NGO, Healthcare
│   │   └── shared/               # BatchQrScannerScreen, ProfileScreen, NotificationsScreen
│   └── services/                 # Supabase client, Storage upload, Offline Sync Queue
└── supabase/                     # Ordered SQL Migrations, Atomic RPCs & RLS Policies
```

---

## Setup & Installation

### 1. Database Setup (Supabase SQL Editor)
Run the SQL scripts in `supabase/` in the following order:
1. `supabase/schema.sql`
2. `supabase/supply_chain_schema.sql` & `supabase/add_supply_chain_org_types.sql`
3. `supabase/notifications_schema.sql`
4. `supabase/govt_mobile_schema.sql`
5. `supabase/company_portal_schema.sql` & `supabase/company_mobile_schema.sql`
6. `supabase/ext_orgs_mobile_schema.sql`
7. `supabase/ngo_healthcare_mobile_schema.sql`
8. `supabase/task_proof_ai_verification.sql`
9. `supabase/batch_qr_traceability_schema.sql`
10. `supabase/fix_shipments_proof_url.sql`

Ensure Supabase Storage buckets (`field-evidence`, `company-evidence`, `org-evidence`) are created.

### 2. Environment Variables

**Web Portal (`.env.local`):**
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GEMINI_API_KEY=your_gemini_api_key
STRIPE_SECRET_KEY=your_stripe_secret_key
```

**Mobile App (`mobile/.env`):**
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
EXPO_PUBLIC_API_URL=https://your-deployed-web-domain.vercel.app
```

### 3. Run Locally

```bash
# Web Portal
npm install
npm run dev

# Mobile App (in a separate terminal)
cd mobile
npm install
npx expo start
```

---

## Build Verification

```bash
# Verify Web Portal TypeScript & Production Build
npm run build

# Verify Mobile App TypeScript
cd mobile
npx tsc --noEmit
```
