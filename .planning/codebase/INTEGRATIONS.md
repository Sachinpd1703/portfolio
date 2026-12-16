---
last_mapped_commit: 141cdbe515c976d39f25ba04c8c914a28bba281d
last_mapped_at: 2026-11-29
---
# External Integrations

**Analysis Date:** 2026-11-29

## APIs & External Services

**Fonts & Media Assets:**
- Google Fonts (`Capriola`) - Typography for the About section headings
  - SDK/Client: `next/font/google` built into Next.js (`src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutSplit.tsx`, `src/components/about/ui/AboutVideo.tsx`)
  - Auth: None (fetched and self-hosted by Next.js at build time)
- Grainy Gradients SVG Asset - External noise texture overlay applied to `.noise` (`src/styles/noise.css`, used by `src/components/about/About.tsx`)
  - SDK/Client: CSS `background-image: url("https://grainy-gradients.vercel.app/noise.svg")` in `src/styles/noise.css`
  - Auth: None (public CDN request from client browser)

**Contact / Email / Backend APIs:**
- Not detected - No Next.js Route Handlers (`src/app/api/` absent), no Server Actions, and no external HTTP clients (`fetch`, `axios`) in `src/`
- Contact form in `src/components/contact/Contact.tsx` manages submission state purely in local React state with a `setTimeout` reset and does not transmit form data externally

## Data Storage

**Databases:**
- Not detected (no ORM, database client, or database connection config in `package.json` or `src/`)

**File Storage:**
- Local filesystem only (`public/` and `src/assets/`)
  - Static resume PDF served from `public/Sachin_Prasad.pdf` and linked for view/download in `src/components/about/ui/AboutResume.tsx`
  - Static raster and SVG assets imported from `src/assets/` (`about-avatar.png`, `about-mini-avtar.jpeg`, `about-back-clouds.svg`) and `src/components/hero/*/svg/`

**Caching:**
- Browser `localStorage` only (`devSplashData` key stores `{ timestamp }` for a 10-minute splash screen cooldown in `src/app/layout.tsx` and `src/components/ui/DevelopmentSplash.tsx`)

## Authentication & Identity

**Auth Provider:**
- Not applicable (public static/interactive portfolio with no authentication or user accounts)

## Monitoring & Observability

**Error Tracking:**
- Not detected

**Logs:**
- Not detected (silent `try/catch` blocks used around `localStorage` and browser feature detection in `src/app/layout.tsx`, `src/components/ui/DevelopmentSplash.tsx`, and `src/hooks/useLiquidGlass.ts`)

## CI/CD & Deployment

**Hosting:**
- Vercel-ready Next.js configuration (`.vercel` present in `.gitignore`, standard Next.js scripts in `package.json`), no platform config file (`vercel.json`) committed

**CI Pipeline:**
- Not detected (no `.github/workflows/` or other CI configuration files present)

## Environment Configuration

**Required env vars:**
- None required (no `.env*` files present and no `process.env` references in `src/`)

**Secrets location:**
- Not applicable (no API keys or secrets configured)

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- None

---

*Integration audit: 2026-11-29*
