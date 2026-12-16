# TourGuide

A marketplace for booking tours with local guides. Travellers browse and book tours, pay with Stripe, message their guide and leave reviews. Guides manage tours, availability and earnings. Admins approve guides and see platform analytics.

This repository is the **Next.js frontend**. The API lives in [TourGuide-server](https://github.com/ImTanveerr/TourGuide-server). To run both on your machine, see [Run it on your machine](#run-it-on-your-machine).

## Tech stack

- **Next.js 16** (App Router) and **React 19**, TypeScript
- **Tailwind CSS 4** with **shadcn/ui** (Radix UI) components
- **React Hook Form + Zod** for forms and validation (the same schema shapes as the API)
- **Recharts** for the guide and admin dashboards
- **Stripe Checkout** for payments (handled by the API)

## Features

**Tourists:** explore tours with search, filters and pagination · tour pages with itinerary, meeting point and reviews · booking requests · Stripe payment · messaging with the guide · reviews after a completed tour · wishlist · notifications.

**Guides:** create and edit tours (drafts and published) with image upload · accept or decline requests · mark finished tours completed · weekly availability · earnings dashboard with monthly revenue.

**Admins:** approve guides · manage users, tours and bookings · platform analytics (revenue, top guides, popular cities and categories).

**Accounts:** sign-up with a 6-digit email code; guides wait for admin approval after verifying.

## How sign-in works

- The API returns a **15-minute access token**, which the app keeps in localStorage and sends as a Bearer header.
- The **refresh token is an `httpOnly` cookie** set by the API. JavaScript on the page can never read it, which limits the damage of an XSS bug.
- `lib/api/client.ts` attaches the access token to every request. On a `401` it calls `/auth/refresh` **once** (concurrent requests share the same refresh, because the server rotates the token) and retries. If the refresh fails, the user is signed out.
- On page load, `useAuth` restores the session from the cookie, so users stay signed in for the cookie's lifetime (7 days) rather than 15 minutes.

## Project structure

```
app/
├── (auth)/            login, register, verify-otp
├── explore/, tours/[id], guide/[id]    public pages
└── dashboard/         role-based dashboards (tourist, guide, admin)
components/            ui (shadcn), landing, dashboard, message, review, notification
lib/
├── api/               one typed module per API area, all built on client.ts
├── auth/              AuthProvider/useAuth, token storage
├── hooks/             paginated table data, etc.
└── validation/        Zod schemas for forms
```

## Run it on your machine

The website needs the [TourGuide API](https://github.com/ImTanveerr/TourGuide-server) running, because every page loads its data from it. Set up the API first; its README walks through it. Then:

### 1. What you need

- **Node.js** 20.19 or newer (22 LTS recommended). Check with `node -v`.
- **pnpm** 9 or newer. Install it with `npm install -g pnpm`, or `corepack enable`.
- **Git**.
- **The API** running locally, by default at `http://localhost:5000`.

### 2. Clone and install

```bash
git clone https://github.com/ImTanveerr/TourGuide.git
cd TourGuide
pnpm install
```

If pnpm says build scripts were ignored, run `pnpm approve-builds`, select `sharp` and `unrs-resolver`, then run `pnpm install` again.

### 3. Point it at the API

```bash
cp .env.example .env.local
```

On Windows PowerShell use `Copy-Item .env.example .env.local`.

`.env.local` contains a single setting:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Change it if your API runs on another port or address. Adding `/api/v1` at the end is optional.

### 4. Start it

```bash
pnpm dev
```

Open **http://localhost:3000**.

The API only accepts requests from the address in its `FRONTEND_URL` setting. If you run the website on a different port, update that setting in the API's `.env` too.

### 5. Sign in

Run `pnpm seed` in the API project to load demo data. Then sign in with any of these accounts; the password for all of them is `Demo@1234`.

| Role | Email |
|---|---|
| Admin | `admin@tourguide.demo` |
| Guide | `guide.sofia@tourguide.demo`, `guide.kenji@tourguide.demo`, `guide.youssef@tourguide.demo` |
| Tourist | `tourist.maya@tourguide.demo`, `tourist.alex@tourguide.demo`, `tourist.liam@tourguide.demo` |

`guide.pending@tourguide.demo` is waiting for approval: sign in as the admin to approve it.

You can also create a new account. The 6-digit verification code is printed in the API's terminal.

### Try a payment

Payments need Stripe test keys in the API's `.env` (see the API README). Then sign in as `tourist.alex@tourguide.demo`, open **My Bookings**, and pay the accepted booking with the test card `4242 4242 4242 4242` (any future date, any CVC).

### Common problems

- **Pages load but show no tours, or sign-in fails:** the API isn't running, or `NEXT_PUBLIC_API_URL` points to the wrong address. Open `http://localhost:5000/health` to check the API.
- **CORS errors in the browser console:** the API's `FRONTEND_URL` doesn't match the address the website runs on.
- **Changed `.env.local` but nothing happened:** restart `pnpm dev`. `NEXT_PUBLIC_*` values are read when the server starts.
- **Signed out after 15 minutes when deployed:** see the cookie note in the API README's deployment section.

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` | development server |
| `pnpm build` / `pnpm start` | production build and server |
| `pnpm lint` | ESLint |
| `npx tsc --noEmit` | type-check |

## Deployment

Deploy to Vercel with `NEXT_PUBLIC_API_URL` set to the API's URL, and add the frontend's URL to the API's `FRONTEND_URL`. If the API is on a different domain, see the API README's note on cross-site cookies.
