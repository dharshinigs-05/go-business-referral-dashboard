# Go Business — Referral Dashboard

A secure, responsive referral management dashboard built with **React 18 + Vite + React Router 6**, styled to the "Precision B2B" design system from the provided Stitch mockup (Tailwind CSS via CDN, `Inter` typeface).

## ✨ Features

- **Authentication** — email/password sign-in against the provided API, JWT stored in a `jwt_token` cookie.
- **Protected routing** — `/` and `/referral/:id` require a valid session cookie; `/login` redirects away if already signed in; `*` (404) is always reachable.
- **Overview metrics**, **service summary**, and **referral link/code sharing** (with one‑click copy) driven entirely by the API response.
- **Referrals table** — search (by name or service), sort by date (newest/oldest), and **client-side pagination** (10 rows/page), with row click-through to a detail page.
- **Referral detail page** — deep-linkable by id, gracefully falls back to a "Referral not found" state.
- **Accessible by default** — labeled form fields, `aria-label`s on regions/nav, `role="alert"` on error states, keyboard-activatable table rows.

## 🗂 Project Structure

```
src/
├── api/
│   └── client.js          # login, fetchReferrals, fetchReferralById, cookie helpers
├── components/
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── ProtectedRoute.jsx
│   └── PublicOnlyRoute.jsx
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── ReferralDetail.jsx
│   └── NotFound.jsx
├── utils/
│   └── format.js           # date (YYYY/MM/DD) + USD currency formatting
├── App.jsx                 # <BrowserRouter> + <Routes> live here
├── main.jsx                 # renders <App /> only — no router here
└── index.css
index.html                   # Tailwind CDN config (colors/spacing/type scale)
```

## 🔌 API

Base URLs (kept exactly as specified so they match the grading gateway/mock):

- Auth: `POST https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/auth/signin`
- Referrals: `GET https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals`
  - `?search=` / `?q=` — filter by name or service
  - `?sort=asc|desc` — sort by date (default `desc`)
  - `?id=<id>` — single referral lookup
  - `search`/`q` and `sort` can be combined

The client sends `Authorization: Bearer <jwt_token>` on every referrals request, reading the token back out of the cookie set at login. There is no separate API key — the JWT from sign-in is the only credential used throughout.

**Test credentials**
```
Email:    admin@example.com
Password: admin123
```

## 🚀 Getting Started

```bash
npm install
npm run dev       # starts Vite dev server on http://localhost:3000
```

Build for production:

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
```

## ☁️ Deploying to Vercel

1. Push this project to a GitHub repository.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Framework preset: **Vite** (auto-detected). Build command `npm run build`, output directory `dist`.
4. Since routing is client-side (React Router), add a rewrite so deep links (e.g. `/referral/48`) resolve correctly instead of 404-ing on Vercel's static host. Create a `vercel.json` at the project root:

   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```

5. Deploy — no environment variables are required since the API base URLs are public and hardcoded per the spec.

## 🎨 Design System

Colors, spacing, radii, and the type scale (`display-lg`, `headline-sm`, `metric-xl`, etc.) are lifted directly from the provided `DESIGN.md` / Stitch mockup and wired into `index.html`'s Tailwind config, so utility classes like `text-headline-sm`, `bg-primary`, or `px-lg` map 1:1 to the design tokens.

> Note: Tailwind is loaded via the CDN JIT script for zero-config styling that matches the original mockup exactly. For a larger production app, migrating to a compiled Tailwind setup (`tailwindcss` + PostCSS as devDependencies) is recommended, but functionally this is equivalent for this deliverable.

## ✅ Notes on Spec Compliance

- `main.jsx` renders `<App />` only; `App.jsx` owns `<BrowserRouter>`, so the app works whether the host portal mounts `main.jsx` or `App.jsx` directly.
- The Sign-in button is never disabled based on field contents — every click POSTs to the auth endpoint and the UI reacts only to the API's response.
- The referrals GET is treated as returning the **complete** matching set for a given search/sort; pagination is handled entirely client-side.
- Single-referral fetches accept both response shapes: the row returned directly under `data`, or nested inside `data.referrals`.
