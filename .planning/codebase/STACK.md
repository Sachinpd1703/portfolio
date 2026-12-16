---
last_mapped_commit: 141cdbe515c976d39f25ba04c8c914a28bba281d
last_mapped_at: 2026-11-29
---
# Technology Stack

**Analysis Date:** 2026-11-29

## Languages

**Primary:**
- TypeScript 5.9.3 (`^5` in `package.json`) - All application components, hooks, types, and Next.js configuration (`src/**/*.ts`, `src/**/*.tsx`, `next.config.ts`)

**Secondary:**
- CSS (Tailwind CSS v4 syntax) - Global styles and noise overlay (`src/app/globals.css`, `src/styles/noise.css`)
- JavaScript (ESM / inline browser script) - ESLint/PostCSS configs (`eslint.config.mjs`, `postcss.config.mjs`) and critical splash guard script (`src/app/layout.tsx`)

## Runtime

**Environment:**
- Node.js `v20.20.0` (development server, Next.js build toolchain, and SSR runtime; `@types/node` `^20` in `package.json`)
- Browser DOM / Web APIs (`localStorage`, Canvas 2D `getContext("2d")`, SVG `<filter>` / `feDisplacementMap`, `CSS.supports("backdrop-filter", ...)`) for interactive UI effects (`src/components/ui/DevelopmentSplash.tsx`, `src/hooks/useLiquidGlass.ts`)

**Package Manager:**
- npm `11.15.0`
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**
- Next.js `16.2.6` (App Router) - Application framework, routing, metadata/viewport configuration, Google Font optimization, and bundler (`src/app/layout.tsx`, `src/app/page.tsx`, `next.config.ts`)
- React `19.2.4` / React DOM `19.2.4` - Component UI rendering with React Compiler/JSX transform (`"jsx": "react-jsx"` in `tsconfig.json`)

**Testing:**
- Not detected (no test runner config, test scripts, or `*.test.*` / `*.spec.*` files present in `package.json` or `src/`)

**Build/Dev:**
- Tailwind CSS `4.3.0` (`@tailwindcss/postcss` `4.3.0`) - Utility-first styling via PostCSS (`postcss.config.mjs`, `src/app/globals.css`)
- `@svgr/webpack` `8.1.0` - Transforms `.svg` imports into React components under both Turbopack and Webpack, with `?url` resource query support for raw URL imports (`next.config.ts`, `src/types/svg.d.ts`)
- ESLint `9.39.4` with `eslint-config-next` `16.2.6` (`core-web-vitals` + `typescript` flat configs in `eslint.config.mjs`)
- Prettier `3.8.3` with `prettier-plugin-tailwindcss` `0.8.0` - Code formatting and Tailwind class sorting (`.prettierrc`)

## Key Dependencies

**Critical:**
- `gsap` `3.15.0` (with `gsap/ScrollTrigger` and `gsap/dist/ScrollTrigger`) - Scroll-pinned section transitions, timelines, snapping, and parallax orchestration (`src/components/providers/ScrollProvider.tsx`, `src/components/about/About.tsx`, `src/components/about/animations/aboutAnimations.ts`, `src/components/projects/Projects.tsx`)
- `framer-motion` `12.40.0` - Declarative entrance/exit animations, spring physics, motion values, and reduced-motion detection (`src/components/hero/Hero.tsx`, `src/components/hero/character/Character.tsx`, `src/components/hero/character/hooks/useEyeTracking.ts`, `src/components/ui/DevelopmentSplash.tsx`)
- `@studio-freight/lenis` `1.0.42` - Smooth wheel scrolling synchronized to GSAP's ticker (`src/components/providers/ScrollProvider.tsx`)
- `@tsparticles/react` `3.0.0` + `tsparticles` `3.0.0` - Interactive background particle canvas in the hero section (`src/components/hero/HeroParticles.tsx`)
- `lucide-react` `1.16.0` - UI iconography (`src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`)

**Infrastructure:**
- `lenis` `1.3.23` - Installed in `package.json`, currently unused in `src/` (imports use `@studio-freight/lenis` in `src/components/providers/ScrollProvider.tsx`)
- `clsx` `2.1.1` & `tailwind-merge` `3.6.0` - Installed in `package.json` for conditional/merged Tailwind class utilities, currently unused in `src/`

## Configuration

**Environment:**
- No `.env*` files detected in workspace root; `.gitignore` ignores `.env*`
- No `process.env` reads detected in `src/`

**Build:**
- `next.config.ts` - Configures `turbopack.rules` and custom `webpack` SVG rules so `*.svg` resolves via `@svgr/webpack` (with `dimensions: false`, `svgo: false` in Webpack) while `*.svg?url` falls back to asset URL handling
- `tsconfig.json` - Strict TypeScript (`"strict": true`, `"target": "ES2017"`, `"moduleResolution": "bundler"`, path alias `@/*` -> `./src/*`)
- `postcss.config.mjs` - Registers `@tailwindcss/postcss`
- `eslint.config.mjs` - ESLint 9 flat config extending `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, ignoring `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`
- `.prettierrc` - Configures `prettier-plugin-tailwindcss`
- `src/types/svg.d.ts` - Ambient module declarations for `*.svg` React components and `*.svg?url` string imports

## Platform Requirements

**Development:**
- Node.js `v20.20.0` (Node 20+ per `@types/node` `^20`) and npm (`npm run dev`, `npm run build`, `npm run start`, `npm run lint` in `package.json`)
- Chromium-based browser recommended for SVG `backdrop-filter: url(#...)` displacement refraction in `src/hooks/useLiquidGlass.ts`; Firefox and Safari fall back to standard `backdrop-filter: blur(...)`

**Production:**
- Standard Next.js `16.2.6` server or static/Vercel deployment target (no `output: "export"` configured in `next.config.ts`; `.vercel` listed in `.gitignore`)
- Network access during `next build` to fetch Google Font `Capriola` via `next/font/google` (`src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutSplit.tsx`, `src/components/about/ui/AboutVideo.tsx`)

---

*Stack analysis: 2026-11-29*
