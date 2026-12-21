<div align="center">

# 🩸 REDORA

### Blood Donation Platform

**Find a donor. Save a life.**

REDORA connects voluntary blood donors with patients who need blood — quickly, transparently, and securely across Bangladesh.

[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-black?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Better Auth](https://img.shields.io/badge/Auth-Better_Auth_1.7-6C47FF?style=flat-square)](https://www.better-auth.com/)
[![Framer Motion](https://img.shields.io/badge/Motion-Framer_Motion-0055FF?style=flat-square)](https://motion.dev/)

**Frontend:** Next.js (this repository) · **Backend:** [redora-server](https://github.com/SSAShawon/redora-server) (Express + MongoDB)

**🌐 Live site:** [redora-ssas.vercel.app](https://redora-ssas.vercel.app) · **⚙️ Live API:** [redora-server.vercel.app](https://redora-server.vercel.app)

</div>

---

> **About this repository**
> This is the **Next.js frontend** of REDORA. The backend REST API (Express + MongoDB + Better Auth) lives in the companion repository **[SSAShawon/redora-server](https://github.com/SSAShawon/redora-server)**.
> The backend setup, environment variables, and API summary are also documented below so the whole system can be understood and run from this README alone.

---

## 📖 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Roles & Permissions](#roles--permissions)
- [Donation Request Lifecycle](#donation-request-lifecycle)
- [Pages & Routes](#pages--routes)
- [Tech Stack](#tech-stack)
- [Packages & Dependencies](#-packages--dependencies)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [How the Frontend Talks to the API](#how-the-frontend-talks-to-the-api)
- [API Reference](#api-reference)
- [Security & Privacy](#security--privacy)
- [Design System](#design-system)
- [Development Tools](#development-tools)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Acknowledgements](#acknowledgements)

---

## Overview

Finding a matching blood donor in an emergency is slow and fragmented — people rely on scattered social media posts and personal networks. **REDORA** brings that entire workflow into one place:

- **For patients and attendants** — publish a blood donation request with hospital, district, upazila, blood group, date and time, and let donors reach out.
- **For donors** — search active donors by blood group and location, find nearby pending requests, accept a request, and manage everything from a personal dashboard.
- **For volunteers** — monitor every request in a single queue and keep donation statuses up to date.
- **For admins** — oversee users, every donation request, funding, and live request activity from a dedicated admin workspace.

The frontend is a modern **Next.js App Router** application with role-based private dashboards, a clean design system, smooth Framer Motion animations, a PDF donor-list export, an AI blood-donation assistant ("Ask Buddy"), and Stripe-powered funding.

---

## Features

### 🌐 Public experience

| Feature | Details |
|---|---|
| **Landing page** (`/`) | Hero section, live impact counters (from the database), how-it-works steps, blood-group quick search, featured urgent requests, donor call-to-action, and a contact form. |
| **Find donors** (`/search`) | Search active donors by **blood group + district + upazila**. Donors are fetched only after clicking **Search**. Results appear as donor cards. |
| **PDF export** | Download the current search results as a nicely formatted, multi-page PDF — repeated table headers, page numbers, and proper Bangla name rendering. |
| **Public request board** (`/donation-requests`) | Browse pending blood donation requests with search, blood-group/location filters, and pagination. |
| **Ask Buddy** (`/chat` + floating widget) | An AI-powered blood donation guide that answers questions about eligibility, preparation, the donation process, and aftercare. |
| **Auth pages** (`/login`, `/register`) | Email + password authentication with redirect-back support (`?redirect=` internal paths only) and automatic redirect for signed-in users. |

### 👤 Accounts & authentication

- Email + password sign-up and sign-in powered by **Better Auth**.
- Registration collects **name, email, password, blood group, district, upazila**, and an optional avatar (compressed in the browser and uploaded to **imgBB**).
- Every new account starts as role **`donor`** and status **`active`** — `role` and `status` are server-managed and cannot be set by the user.
- API authentication uses **JWT bearer tokens** issued by Better Auth for the active session.
- Blocked accounts are rejected (`403`) on every protected backend endpoint immediately.

### 🩸 Donor dashboard

| Page | What it does |
|---|---|
| **Overview** (`/dashboard`) | Welcome message with the donor's name, summary statistics, request overview panels, and the **3 most recent** requests created by the donor in a table (hidden when there are none). |
| **My Donation Requests** (`/dashboard/my-donation-requests`) | All requests created by the donor, with search, status filter, sorting, pagination, and row actions. |
| **Create Request** (`/dashboard/create-donation-request`) | Full request form: requester name/email (read-only), recipient name, district & upazila (cascading, all 64 districts), hospital name, full address, blood group, donation date, donation time, and request message. **No status input** — the server always creates requests as `pending`. |
| **Edit Request** (`/dashboard/edit-donation-request/[id]`) | Pre-filled form to update an existing request. |
| **Request details** (`/donation-requests/[id]`) | Private details page; eligible active donors can accept a pending request ("Donate"). |

**Request table actions** (shared by Overview & My Donation Requests):

- **View** — opens the private request details page.
- **Edit** — opens the edit form.
- **Delete** — asks for confirmation in a modal before deleting.
- **Done / Cancel** — shown **only while the status is `inprogress`**; hidden again after the request becomes `done` or `canceled`.
- **Donor information** (name + email) — shown **only while the status is `inprogress`**; otherwise displays *Not assigned*.

### 🙋 Volunteer dashboard

- **Overview** (`/dashboard`) — the same page as the Admin overview.
- **All Blood Donation Requests** (`/dashboard/all-blood-donation-request`) — view every request with search, status/blood-group filters, and pagination, and **update the status only**.
  - Volunteers **cannot** edit or delete requests (the buttons are hidden and the backend rejects the admin endpoints with `403`).
  - Requester email addresses are hidden from volunteers.
- Volunteers can also create and manage their own requests like donors.

### 🛡️ Admin dashboard

| Page | What it does |
|---|---|
| **Overview** (`/dashboard`) | Welcome message, featured stat cards (total users, total donors, total donation requests, total funding), and the **Request Activity** chart (bonus) with **Daily** (last 7 days), **Weekly** (last 8 weeks), and **Monthly** (last 6 months) views calculated in Bangladesh time (`Asia/Dhaka`). |
| **All Users** (`/dashboard/all-users`) | Table with avatar, name, email, role, and status. Search + role/status filters, server-side pagination, a user-details modal, and actions: **Block / Unblock**, **Make Volunteer** (donor → volunteer), **Make Admin** (donor/volunteer → admin). Every action asks for confirmation. |
| **All Blood Donation Requests** (`/dashboard/all-blood-donation-request`) | Full management of **every user's** requests: search, status/blood-group filters, pagination, **Requester** column (name + email), **Donor Information** column (name + email while `inprogress`), status badge + **restricted status dropdown**, and **View / Edit / Delete** actions. |
| **Content Management** (`/dashboard/content-management`) | Admin content studio showing the live pending requests published on the public site (announcement CMS is marked as coming soon). |

### 🪪 Profile page (`/dashboard/profile`)

Available to **every role** (admin, donor, volunteer):

- Shows avatar, name, email, role, blood group, district, and upazila.
- The form is **read-only by default**. An **Edit Profile** button sits above the form.
- Clicking **Edit Profile** makes the fields editable and shows **Save Changes** and **Cancel**.
- Saving updates the database and returns the form to its read-only state.
- The **email is never editable** — not even in edit mode.
- Avatar images are resized client-side and uploaded through the backend to imgBB.

### ✨ Extra polish

- **Framer Motion animations** — scroll reveals, animated hero visual, and animated mobile menu / dropdown transitions.
- **PDF export** of donor search results (`jsPDF` + `html2canvas`).
- **Admin request activity chart** — custom animated bar chart fed by real backend aggregates.
- Toasts, loading skeletons, empty states, error states, and accessible confirmation modals.
- Fully responsive layout: sidebar dashboard with a mobile drawer, horizontally scrollable data tables, and touch-friendly controls.

---

## Roles & Permissions

REDORA has three roles — **donor**, **volunteer**, and **admin** — plus public (guest) access. All roles also have an account **status** (`active` or `blocked`); blocked users cannot use protected APIs.

| Capability | Guest | Donor | Volunteer | Admin |
|---|:---:|:---:|:---:|:---:|
| Browse public requests, search donors, use Ask Buddy, send contact message | ✅ | ✅ | ✅ | ✅ |
| View a request's details page | ❌ | ✅ if requester, assigned donor, or the request is pending | ✅ all | ✅ all |
| Create a donation request | ❌ | ✅ | ✅ | ❌ |
| Edit / delete **own** request | ❌ | ✅ | ✅ | n/a (uses admin actions) |
| Accept a pending request (become the donor) | ❌ | ✅ (not own request) | ❌ | ❌ |
| Mark an in-progress request `done` / `canceled` (as requester or assigned donor) | ❌ | ✅ | ✅ | — |
| Update the status of **any** request | ❌ | ❌ | ✅ (valid transitions only) | ✅ (valid transitions only) |
| Edit / delete **any** request | ❌ | ❌ | ❌ | ✅ |
| View dashboard stats & activity chart | ❌ | ❌ | ✅ | ✅ |
| Manage users (block/unblock, promote roles) | ❌ | ❌ | ❌ | ✅ |
| View & edit own profile | ❌ | ✅ | ✅ | ✅ |
| Contribute to funding & view the contributions ledger | ❌ | ✅ | ✅ | ✅ |

> "Active user" is required for every ✅ action above. Blocked accounts receive `403 Forbidden` from the backend.

---

## Donation Request Lifecycle

Every request moves through four statuses:

| Status | Meaning |
|---|---|
| `pending` | Newly created; waiting for a donor to accept. |
| `inprogress` | A donor has accepted the request. Donor name + email become visible, and the requester/assigned donor can mark it `done` or `canceled`. |
| `done` | The donation was completed. |
| `canceled` | The request was canceled. |

```mermaid
stateDiagram-v2
    [*] --> pending: Donor / Volunteer creates request
    pending --> inprogress: A donor accepts the request
    inprogress --> done: Requester / assigned donor marks done
    inprogress --> canceled: Requester / assigned donor cancels
    pending --> canceled: Admin / Volunteer cancels
    inprogress --> pending: Admin / Volunteer reopens (donor cleared)
    done --> pending: Admin / Volunteer reopens
    canceled --> pending: Admin / Volunteer reopens
```

### Allowed transitions for admins and volunteers

| Current status | Allowed next status | Notes |
|---|---|---|
| `pending` | `canceled` | Cannot jump straight to `done` or `inprogress`. |
| `inprogress` | `done`, `canceled`, `pending` | Moving back to `pending` reopens the request and clears the assigned donor. |
| `done` | `pending` | Reopens the request. |
| `canceled` | `pending` | Reopens the request. |

- Any other transition is rejected by the backend with `400 Bad Request`.
- Marking a request `inprogress` requires an assigned donor (a donor must accept it first) — otherwise the backend responds with `409 Conflict`.
- The status dropdown in the UI only lists the transitions that are valid for the current status (e.g. a `pending` row offers `Pending` and `Canceled`; a `done` row offers `Done` and `Reopen (Pending)`).
- Both frontend and backend enforce these rules; the backend is the source of truth.

---

## Pages & Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Landing page: hero, impact stats, how it works, blood groups, featured urgent requests, donor CTA, contact form. |
| `/search` | Public | Find active donors by blood group, district, and upazila; download results as PDF. |
| `/donation-requests` | Public | Browse pending blood donation requests with search, filters, and pagination. |
| `/donation-requests/[id]` | Private (login) | Request details; eligible donors can accept a pending request. Supports `?from=` for back navigation. |
| `/funding` | Private (login) | Stripe-powered contribution flow and the private contributions ledger. |
| `/chat` | Public | Full-page **Ask Buddy** chat. A floating chat widget is also available across the app. |
| `/login`, `/register` | Public (guests) | Sign in / create an account. Signed-in users are redirected away. |
| `/dashboard` | Private | Role-aware home: Donor Overview, or the shared Admin / Volunteer Overview. |
| `/dashboard/profile` | Private | View and update profile (all roles). |
| `/dashboard/create-donation-request` | Donor, Volunteer | Create a new donation request. |
| `/dashboard/my-donation-requests` | Donor, Volunteer | Own requests with search, filter, sort, pagination, and actions. |
| `/dashboard/edit-donation-request/[id]` | Donor/Volunteer (owner), Admin (any) | Edit an existing request. |
| `/dashboard/all-blood-donation-request` | Admin, Volunteer | All requests. Admin: full actions. Volunteer: view + status update only. |
| `/dashboard/all-users` | Admin | User management: block/unblock, promote roles, inspect users. |
| `/dashboard/content-management` | Admin | Content studio + live pending requests overview. |
| `/dev-qa` | Development only | Role UI QA launcher; disabled in production builds. |

---

## Tech Stack

### Frontend (this repository)

| Layer | Technology |
|---|---|
| Framework | **Next.js 16.5.3** (App Router, Turbopack) with `cacheComponents` and `partialPrefetching` enabled |
| UI runtime | **React 19.3.1**, **TypeScript 5** |
| Styling | **Tailwind CSS 4** with custom design tokens in `src/app/globals.css` |
| Fonts | **Fraunces** (variable display serif), **Geist Sans**, **Geist Mono** |
| Authentication | **Better Auth 1.7** client (session cookie + JWT bearer via `authFetch`) |
| Animation | **Framer Motion 15** |
| PDF export | **jsPDF 4** + **html2canvas** |
| Icons | **lucide-react** + custom SVG icons in `components/ui/Icons.tsx` |
| Linting | **ESLint 10** with `eslint-config-next` |

### Backend (companion repository — `redora-server`)

| Layer | Technology |
|---|---|
| Runtime | **Node.js**, **Express 5**, **TypeScript** |
| Database | **MongoDB** — native driver for auth/users + **Mongoose** for donation requests |
| Authentication | **Better Auth 1.7** (email + password, MongoDB adapter, JWT plugin) |
| Payments | **Stripe Checkout** (contributions collected in BDT, charged in USD) |
| Image hosting | **imgBB** (avatars) |
| AI assistant | **Google Gemini** (auto-selected when `GEMINI_API_KEY` is set), or an OpenAI-compatible provider, or keyless Pollinations fallback |

---

## 📦 Packages & Dependencies

Every package below is installed from **npm** and declared in the respective repository's `package.json`.

### Frontend — production dependencies (`redora/package.json`)

| Package | Version | Purpose |
|---|---|---|
| [`next`](https://www.npmjs.com/package/next) | `16.5.3` | React framework — App Router, server rendering, and Turbopack builds. |
| [`react`](https://www.npmjs.com/package/react) / [`react-dom`](https://www.npmjs.com/package/react-dom) | `19.3.1` | UI component runtime and DOM renderer. |
| [`better-auth`](https://www.npmjs.com/package/better-auth) | `^1.7.30` | Authentication client — sign up, sign in, session state, and JWT token requests. |
| [`framer-motion`](https://www.npmjs.com/package/framer-motion) | `^15.0.3` | Scroll-reveal, hero, menu, and chart animations. |
| [`jspdf`](https://www.npmjs.com/package/jspdf) | `^4.2.1` | Generates the downloadable donor-list PDF. |
| [`html2canvas`](https://www.npmjs.com/package/html2canvas) | `^1.4.1` | Renders the donor results table to an image placed inside the PDF. |
| [`lucide-react`](https://www.npmjs.com/package/lucide-react) | `^1.94.0` | Icon set used throughout the interface. |
| [`geist`](https://www.npmjs.com/package/geist) | `^1.10.0` | Geist Sans and Geist Mono fonts. |
| [`@fontsource-variable/fraunces`](https://www.npmjs.com/package/@fontsource-variable/fraunces) | `^5.3.2` | Fraunces variable display serif font used for headings. |

### Frontend — dev dependencies

| Package | Version | Purpose |
|---|---|---|
| [`typescript`](https://www.npmjs.com/package/typescript) | `^5` | Static type checking. |
| [`tailwindcss`](https://www.npmjs.com/package/tailwindcss) / [`@tailwindcss/turbopack`](https://www.npmjs.com/package/@tailwindcss/turbopack) | `4.3.3` | Utility-first CSS framework and Turbopack CSS loader. |
| [`eslint`](https://www.npmjs.com/package/eslint) / [`eslint-config-next`](https://www.npmjs.com/package/eslint-config-next) | `^10` / `16.5.3` | Linting with Next.js rules. |
| [`@types/node`](https://www.npmjs.com/package/@types/node) / [`@types/react`](https://www.npmjs.com/package/@types/react) / [`@types/react-dom`](https://www.npmjs.com/package/@types/react-dom) | `^20` / `^19` / `^19` | TypeScript type definitions. |

### Backend — production dependencies (`redora-server/package.json`)

| Package | Version | Purpose |
|---|---|---|
| [`express`](https://www.npmjs.com/package/express) | `^5.3.0` | HTTP server and REST API routing. |
| [`mongodb`](https://www.npmjs.com/package/mongodb) | `^7.10.1` | Native MongoDB driver for Better Auth, users, donors, and funding records. |
| [`mongoose`](https://www.npmjs.com/package/mongoose) | `^9.13.6` | Schema and model layer for donation requests. |
| [`better-auth`](https://www.npmjs.com/package/better-auth) | `^1.7.30` | Server-side authentication, sessions, and JWT plugin. |
| [`@better-auth/mongo-adapter`](https://www.npmjs.com/package/@better-auth/mongo-adapter) | `^1.7.30` | Connects Better Auth to the MongoDB database. |
| [`cors`](https://www.npmjs.com/package/cors) | `^2.8.6` | Allows browser requests only from the configured `CLIENT_URL`. |
| [`dotenv`](https://www.npmjs.com/package/dotenv) | `^18.0.10` | Loads environment variables and secrets from `.env`. |
| [`stripe`](https://www.npmjs.com/package/stripe) | `^23.4.0` | Stripe Checkout sessions and payment verification for funding. |

### Backend — dev dependencies

| Package | Version | Purpose |
|---|---|---|
| [`tsx`](https://www.npmjs.com/package/tsx) | `^4.23.16` | Runs and watches TypeScript in development. |
| [`typescript`](https://www.npmjs.com/package/typescript) | `^7.0.2` | Compiles `src/` to `dist/` for production. |
| [`@types/express`](https://www.npmjs.com/package/@types/express) / [`@types/cors`](https://www.npmjs.com/package/@types/cors) / [`@types/node`](https://www.npmjs.com/package/@types/node) | `^5.0.6` / `^2.8.19` / `^26.6.12` | TypeScript type definitions. |

---

## Project Structure

```text
redora/
├─ public/
│  └─ images/hero-donation.jpg
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                 # Root layout: fonts, metadata, providers
│  │  ├─ template.tsx               # Route transition wrapper
│  │  ├─ globals.css                # Tailwind import + REDORA design tokens
│  │  ├─ page.tsx                   # Home page
│  │  ├─ search/                    # Donor search + PDF export
│  │  ├─ donation-requests/         # Public request board
│  │  │  └─ [id]/                   # Private request details
│  │  ├─ funding/                   # Funding & Stripe checkout
│  │  ├─ chat/                      # Ask Buddy full-page chat
│  │  ├─ login/ , register/         # Auth pages
│  │  ├─ dashboard/
│  │  │  ├─ page.tsx                # Role-based dashboard home
│  │  │  ├─ profile/
│  │  │  ├─ create-donation-request/
│  │  │  ├─ edit-donation-request/[id]/
│  │  │  ├─ my-donation-requests/
│  │  │  ├─ all-blood-donation-request/
│  │  │  ├─ all-users/
│  │  │  └─ content-management/
│  │  └─ dev-qa/                    # Development-only role preview launcher
│  ├─ components/
│  │  ├─ home/                      # Landing page sections (Hero, Impact, ...)
│  │  ├─ layout/                    # Navbar, Footer, AuthShell, JoinDonorLink
│  │  ├─ dashboard/                 # DashboardLayout, Sidebar, Header,
│  │  │                             # DonorDashboardView, AdminDashboardView,
│  │  │                             # RequestActivityChart, NotificationPanel
│  │  ├─ chatbot/                   # Buddy chat views, mascot, floating widget
│  │  ├─ providers/                 # Demo/dev-QA provider
│  │  └─ ui/                        # Reusable design system primitives
│  └─ lib/
│     ├─ api-fetch.ts               # authFetch: JWT injection + 401 retry
│     ├─ auth-client.ts             # Better Auth client instance
│     ├─ auth-helpers.ts            # Session helpers & role labels
│     ├─ avatar-upload.ts           # Client-side resize + imgBB upload
│     ├─ bangladesh-data.ts         # 64 districts & upazila lists
│     ├─ export-donors-pdf.ts       # jsPDF + html2canvas donor export
│     ├─ homepage-data.ts           # Blood groups & landing content
│     ├─ use-dashboard-session.ts   # Role-aware dashboard session hook
│     ├─ use-buddy-chat.ts          # Chat state + API calls
│     └─ mock-data/donations.ts     # Shared donation request types
├─ .env.example                   # Template for NEXT_PUBLIC_API_URL
├─ next.config.ts
├─ package.json
└─ tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js 20.9+** (tested on Node 24) and **npm**
- A **MongoDB** database (MongoDB Atlas free tier works)
- The **redora-server** backend running locally on port `4000`
- Optional: an **imgBB** API key (avatars), a **Stripe** secret key (funding), and a **Gemini** API key (AI chat)

### 1. Start the backend (`redora-server`)

```bash
git clone https://github.com/SSAShawon/redora-server.git
cd redora-server
npm install
cp .env.example .env      # fill in the required values (see Environment Variables)
npm run dev               # starts on http://localhost:4000
```

### 2. Start the frontend (this repository)

```bash
git clone https://github.com/SSAShawon/redora.git
cd redora
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Then run the development server:

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 3. Create your first admin (one-time setup)

Registration always creates a **donor**. To get an admin account:

1. Register normally at `/register`.
2. Promote the account from MongoDB (`redora` database → `user` collection):

   ```js
   db.user.updateOne(
     { email: "you@example.com" },
     { $set: { role: "admin" } }
   )
   ```

3. Sign out and sign back in — the admin workspace will now be available.
4. After that, additional users can be promoted from **Dashboard → All Users**.

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js dev server (Turbopack) on port `3000`. |
| `npm run build` | Create an optimized production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint across the project. |

---

## Environment Variables

### Frontend (`.env.local`)

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes (defaults to `http://localhost:4000`) | Base URL of the REDORA backend API. This is the only public environment variable exposed to the browser. |

A ready-to-copy template is included at `.env.example` in the project root — copy it to `.env.local` and adjust the URL if your backend runs elsewhere.

### Backend (`redora-server/.env`)

| Variable | Required | Description |
|---|---|---|
| `PORT` | No (default `4000`) | Port the Express server listens on. |
| `CLIENT_URL` | Yes | Frontend origin allowed by CORS and Better Auth trusted origins (e.g. `http://localhost:3000`). |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `BETTER_AUTH_SECRET` | Yes | Secret used by Better Auth to sign sessions/JWTs — **minimum 32 characters**. |
| `BETTER_AUTH_URL` | Yes | Public base URL of the backend (e.g. `http://localhost:4000`). |
| `IMGBB_API_KEY` | Yes (for avatars) | imgBB API key used to host uploaded avatars. |
| `STRIPE_SECRET_KEY` | Yes (for funding) | Stripe secret key (`sk_test_...` works for local testing). |
| `BDT_PER_USD` | No (default `120`) | Conversion rate used to charge BDT contributions in USD through Stripe. |
| `GEMINI_API_KEY` / `AI_MODEL` | Optional | Enables the Gemini-powered Ask Buddy chatbot (selected automatically when present). |
| `AI_PROVIDER`, `AI_BASE_URL`, `AI_API_KEY`, `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `GROQ_API_KEY` | Optional | Alternative OpenAI-compatible providers for the chatbot. |
| `AI_PROVIDER=pollinations` | Optional fallback | Keyless fallback used when no AI key is configured (heavily rate-limited). |

> **Important:** `CLIENT_URL` (backend) and `NEXT_PUBLIC_API_URL` (frontend) must point to each other's origins. Better Auth sets `httpOnly`, `secure`, `SameSite=None` cookies, so keep the frontend on `http://localhost:3000` (browsers treat `localhost` as a secure context) or use HTTPS in production.

---

## How the Frontend Talks to the API

All data comes from the Express backend through `NEXT_PUBLIC_API_URL`.

```text
┌────────────────────┐   1. sign in (cookie)    ┌────────────────────┐
│  Next.js frontend  │ ───────────────────────▶ │  Express backend   │
│  (Better Auth      │ ◀─────────────────────── │  (Better Auth +    │
│   client + fetch)  │   2. GET /api/auth/token │   MongoDB)         │
│                    │      → short-lived JWT   │                    │
│                    │ ───────────────────────▶ │                    │
│                    │  3. Authorization: Bearer <JWT>  on every    │
│                    │     protected API request                    │
└────────────────────┘                          └────────────────────┘
```

1. **Session cookie** — signing in through Better Auth sets an httpOnly session cookie on the backend origin (`credentials: "include"`).
2. **JWT access token** — `authFetch` (`src/lib/api-fetch.ts`) calls `GET /api/auth/token` to exchange the session for a short-lived JWT, cached in memory and refreshed shortly before it expires.
3. **Bearer auth** — every protected request carries `Authorization: Bearer <JWT>`. If the API answers `401`, `authFetch` clears the cached token, fetches a fresh one, and retries the request once.
4. **Backend guards** — on each protected route the backend runs:
   - `requireAuth` — verifies the JWT via Better Auth.
   - `requireActiveUser` — re-loads the user from MongoDB and rejects missing or **blocked** accounts with `403`.
   - `authorizeRoles(...)` — restricts the endpoint to specific roles.
5. **Response shape** — all API responses follow `{ success, message, data?, pagination? }`.

Public endpoints (home stats, featured requests, donor search, pending request board, contact form, chatbot) use plain `fetch` without authentication.

---

## API Reference

Base URL: `http://localhost:4000`

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `*` | `/api/auth/*` | Public | Better Auth handler — registration, login, session, logout. |
| `GET` | `/api/auth/token` | Session cookie | Returns a signed JWT for the current session. |

### Donation requests

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/donation-requests` | Public | Pending requests only. Query: `page`, `limit`, `bloodGroup`, `district`. |
| `GET` | `/api/donation-requests/public-stats` | Public | Live stats: completed donations and active donors. |
| `GET` | `/api/donation-requests/my-requests` | Donor, Volunteer | Own requests. Query: `page`, `limit`, `status`. |
| `GET` | `/api/donation-requests/all` | Admin, Volunteer | All requests. Query: `page`, `limit`, `status`, `bloodGroup`, `district`. Includes requester name (email for admins only) and donor info while `inprogress`. |
| `POST` | `/api/donation-requests` | Donor, Volunteer | Create a request. Status is forced to `pending` server-side. |
| `GET` | `/api/donation-requests/:id` | Authenticated with access | Request details — requester, assigned donor, active donor viewing a pending request, admin, or volunteer. |
| `PATCH` | `/api/donation-requests/:id` | Donor, Volunteer | Update own request fields (no status). |
| `DELETE` | `/api/donation-requests/:id` | Donor, Volunteer | Delete own request. |
| `PATCH` | `/api/donation-requests/:id/accept` | Donor | Atomically accept a pending request (cannot accept own). |
| `PATCH` | `/api/donation-requests/:id/status` | Donor, Volunteer | Requester or assigned donor marks an `inprogress` request `done` or `canceled`. |
| `PATCH` | `/api/donation-requests/volunteer/:id/status` | Volunteer | Update status of any request (valid transitions only). |
| `PATCH` | `/api/donation-requests/admin/:id` | Admin | Update any request fields and/or status (valid transitions only). |
| `DELETE` | `/api/donation-requests/admin/:id` | Admin | Delete any request. |

### Admin

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard-stats` | Admin, Volunteer | Totals, per-status counts, recent requests, and daily/weekly/monthly request activity (Asia/Dhaka buckets). |
| `GET` | `/api/admin/users` | Admin | Paginated users. Query: `page`, `limit`, `search`, `role`, `status`. |
| `PATCH` | `/api/admin/users/:id/status` | Admin | Block / unblock a user (`active` ↔ `blocked`). Cannot change own status. |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Promote a user: donor → volunteer/admin, volunteer → admin. Cannot change own role; admins cannot be demoted. |

### Profile, donors, funding & more

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/profile` | Active user | Current user's profile. |
| `PATCH` | `/api/profile` | Active user | Update `name`, `bloodGroup`, `district`, `upazila`, and `image`. Email is never modifiable. |
| `GET` | `/api/donors` | Public | Active donors directory. Query: `bloodGroup`, `district`, `upazila`. Returns only `name`, `bloodGroup`, `district`, `upazila`. |
| `GET` | `/api/funding/stats` | Active user | Funding totals and the full contributions ledger. |
| `POST` | `/api/funding/checkout` | Active user | Create a Stripe Checkout session for a contribution. |
| `POST` | `/api/funding/confirm` | Active user | Verify a paid Stripe session and record the contribution. |
| `POST` | `/api/contact` | Public | Send a contact-form message. |
| `POST` | `/api/upload/avatar` | Public | Upload a compressed avatar image to imgBB (used on registration). |
| `POST` | `/api/chatbot/ask` | Public (rate-limited) | Ask Buddy chat completion. |
| `GET` | `/api/health` | Public | Backend health check. |

---

## Security & Privacy

- **Private request details** — the `/donation-requests/[id]` page redirects guests to `/login?redirect=...`, and the API only returns a request to its requester, its assigned donor, an active donor viewing a pending request, or an admin/volunteer.
- **Contact details are need-to-know** — donor name/email are returned only while a request is `inprogress`. Requester email is returned only to admins on the all-requests endpoint. The public donor directory exposes only name, blood group, district, and upazila (never email).
- **Live account checks** — every protected backend endpoint re-reads the user's role and status from the database (`requireActiveUser`), so blocking an account takes effect immediately across the whole API.
- **Role guards on every endpoint** — volunteers cannot edit/delete other users' requests or manage users; admin-only endpoints return `403` for other roles.
- **Admin safety rails** — admins cannot change their own role or status, admin accounts cannot be demoted, and promotions are limited to donor → volunteer/admin and volunteer → admin.
- **Server-side status state machine** — invalid status transitions are rejected (`400`), and `inprogress` requires an assigned donor (`409`).
- **Immutable email** — the profile email field is read-only in the UI and profile updates never accept an `email` field.
- **No open redirects** — `?redirect=` on login/register accepts only internal relative paths.
- **Funding privacy** — funding statistics and the contributions ledger require an authenticated active user.
- **Secrets stay on the server** — only `NEXT_PUBLIC_API_URL` is exposed to the browser; all other keys live in `redora-server/.env`.

---

## Design System

REDORA uses a warm, editorial visual language built on Tailwind CSS 4 tokens defined in `src/app/globals.css`:

- **Palette** — ivory backgrounds, deep burgundy and crimson accents, blush/rose highlights, soft mist borders, and dedicated success/warning/info tones.
- **Typography** — `Fraunces` (variable display serif) for headings, `Geist Sans` for body text, and `Geist Mono` for labels and metadata.
- **Reusable UI kit** (`src/components/ui/`) — `DataTable`, `Pagination`, `Modal`, `ConfirmationModal`, `ToastProvider`, `StatusBadge`, `StatCard`, `PageHeader`, `FormInput`, `FormSelect`, `SearchInput`, `FilterDropdown`, `EmptyState`, `LoadingState`, `ErrorState`, `Skeleton`, and `Reveal`.
- **Dashboard shell** — persistent sidebar navigation (role-specific links) with a slim workspace header and a slide-in mobile drawer, so every dashboard page shares the same responsive structure.
- **Feedback** — skeleton loaders while fetching, toast notifications for success/errors, inline banners for errors/notices, and confirmation modals before destructive actions.

---

## Development Tools

When running in development mode (`NODE_ENV=development`):

- **`/dev-qa`** — a local-only launcher that previews the Donor, Admin, and Volunteer dashboard UIs using a `sessionStorage` fixture, without touching MongoDB or Better Auth records. In production builds the route shows a "disabled" notice.
- **Dev Role View selector** — a small dropdown in the dashboard header for switching role previews during UI work.

These tools never run in production and do not weaken authentication.

---

## Deployment

### Live deployment

| Service | Live URL |
|---|---|
| **Frontend** (this repository) | **https://redora-ssas.vercel.app** |
| **Backend API** (`redora-server`) | **https://redora-server.vercel.app** |
| **Health check** | https://redora-server.vercel.app/api/health |
| **Client repository** | https://github.com/SSAShawon/redora |
| **Server repository** | https://github.com/SSAShawon/redora-server |

### Frontend (Vercel)

1. Import the `redora` repository into Vercel.
2. Set the environment variable `NEXT_PUBLIC_API_URL` to the deployed backend URL (for example `https://your-api.example.com`).
3. Deploy — `npm run build` is the default build command and `npm run start` serves the app.

### Backend (`redora-server`)

1. Deploy the Express app to any Node.js host (Render, Railway, Fly.io, Vercel, etc.). The repository includes a `vercel.json` and a `build` (`tsc`) + `start` (`node dist/server.js`) script.
2. Configure the backend environment variables:
   - `CLIENT_URL` = deployed frontend origin
   - `BETTER_AUTH_URL` = deployed backend origin
   - `MONGODB_URI`, `BETTER_AUTH_SECRET`, `IMGBB_API_KEY`, `STRIPE_SECRET_KEY`, and optionally the AI provider keys
3. Use HTTPS for both origins — Better Auth cookies are `secure` and `SameSite=None`, which browsers only accept over HTTPS in production.

---

## Troubleshooting

| Symptom | Check |
|---|---|
| Requests fail with a CORS error | `CLIENT_URL` in the backend `.env` must exactly match the frontend origin (including port and scheme). |
| Login succeeds but protected API calls return `401` | Confirm `NEXT_PUBLIC_API_URL` points to the same backend that issued the session cookie, and that cookies are enabled. `authFetch` needs `credentials: "include"` to reach `/api/auth/token`. |
| Backend responds `503 Database connection unavailable` | Verify `MONGODB_URI`, your MongoDB Atlas IP allowlist, and network access. |
| Avatar upload fails | Check `IMGBB_API_KEY` and that the selected image is a valid image file. |
| Funding checkout fails | Check `STRIPE_SECRET_KEY`; amounts are converted from BDT to USD using `BDT_PER_USD` (Stripe's minimum charge is $0.50). |
| Ask Buddy replies slowly or asks to retry | Free/keyless AI providers are rate-limited. Set `GEMINI_API_KEY` (or another provider key) in the backend `.env`. |
| Port already in use | Stop the other process on port `3000` (frontend) or `4000` (backend), or change `PORT` / run `next dev -p <port>` and update `NEXT_PUBLIC_API_URL` / `CLIENT_URL` accordingly. |

---

## Acknowledgements

REDORA is built with some excellent open-source tools:

- [Next.js](https://nextjs.org/) · [React](https://react.dev/) · [Tailwind CSS](https://tailwindcss.com/) · [TypeScript](https://www.typescriptlang.org/)
- [Better Auth](https://www.better-auth.com/) · [MongoDB](https://www.mongodb.com/) · [Express](https://expressjs.com/) · [Mongoose](https://mongoosejs.com/)
- [Framer Motion](https://motion.dev/) · [jsPDF](https://github.com/parallax/jsPDF) · [html2canvas](https://html2canvas.hertzen.com/) · [lucide-react](https://lucide.dev/)
- [Stripe](https://stripe.com/) · [imgBB](https://imgbb.com/) · [Google Gemini](https://ai.google.dev/)

Built with ❤️ for saving lives — every drop counts.

<div align="center">

**[⬆ Back to top](#-table-of-contents)**

</div>
