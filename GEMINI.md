<!-- GSD:project-start source:PROJECT.md -->

## Project

**Sachin Prasad Portfolio — Scroll & Frontend Rebuild**

A single-page interactive portfolio built with Next.js 16 (App Router), React 19, Tailwind CSS v4, GSAP ScrollTrigger, Lenis, and Framer Motion. This initiative rebuilds and optimizes the broken scroll choreography and rendering pipeline so visitors move smoothly from Hero → About → Horizontal Projects → Contact at 60fps without trapped scroll states, stuck overlays, or janky animations.

**Core Value:** Smooth, predictable, 60fps scroll choreography where scrolling ~50% through Hero settles cleanly at About, scrolling further opens `AboutFloatingMenu` before advancing, Projects scroll horizontally, and Contact scrolls vertically.

### Constraints

- **Tech stack**: Next.js `16.2.6`, React `19.2.4`, TypeScript `5`, Tailwind CSS v4, `gsap` `3.15.0`, `lenis` `1.3.23`, `framer-motion` `12.40.0`
- **Code quality**: `npx eslint src`, `npx tsc --noEmit`, and `npm run build` must pass cleanly; follow PascalCase component naming (`Navbar.tsx`) and `gsap.context()` / `gsap.matchMedia()` cleanup
- **Compatibility**: Preserve `Character` rig interactivity and `About` tab switching (`split`, `resume`, `video`), and keep Chromium SVG displacement + Safari/Firefox fallback working

<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->

## Technology Stack

## Languages

- TypeScript 5.9.3 (`^5` in `package.json`) - All application components, hooks, types, and Next.js configuration (`src/**/*.ts`, `src/**/*.tsx`, `next.config.ts`)
- CSS (Tailwind CSS v4 syntax) - Global styles and noise overlay (`src/app/globals.css`, `src/styles/noise.css`)
- JavaScript (ESM / inline browser script) - ESLint/PostCSS configs (`eslint.config.mjs`, `postcss.config.mjs`) and critical splash guard script (`src/app/layout.tsx`)

## Runtime

- Node.js `v20.20.0` (development server, Next.js build toolchain, and SSR runtime; `@types/node` `^20` in `package.json`)
- Browser DOM / Web APIs (`localStorage`, Canvas 2D `getContext("2d")`, SVG `<filter>` / `feDisplacementMap`, `CSS.supports("backdrop-filter", ...)`) for interactive UI effects (`src/components/ui/DevelopmentSplash.tsx`, `src/hooks/useLiquidGlass.ts`)
- npm `11.15.0`
- Lockfile: `package-lock.json` present

## Frameworks

- Next.js `16.2.6` (App Router) - Application framework, routing, metadata/viewport configuration, Google Font optimization, and bundler (`src/app/layout.tsx`, `src/app/page.tsx`, `next.config.ts`)
- React `19.2.4` / React DOM `19.2.4` - Component UI rendering with React Compiler/JSX transform (`"jsx": "react-jsx"` in `tsconfig.json`)
- Not detected (no test runner config, test scripts, or `*.test.*` / `*.spec.*` files present in `package.json` or `src/`)
- Tailwind CSS `4.3.0` (`@tailwindcss/postcss` `4.3.0`) - Utility-first styling via PostCSS (`postcss.config.mjs`, `src/app/globals.css`)
- `@svgr/webpack` `8.1.0` - Transforms `.svg` imports into React components under both Turbopack and Webpack, with `?url` resource query support for raw URL imports (`next.config.ts`, `src/types/svg.d.ts`)
- ESLint `9.39.4` with `eslint-config-next` `16.2.6` (`core-web-vitals` + `typescript` flat configs in `eslint.config.mjs`)
- Prettier `3.8.3` with `prettier-plugin-tailwindcss` `0.8.0` - Code formatting and Tailwind class sorting (`.prettierrc`)

## Key Dependencies

- `gsap` `3.15.0` (with `gsap/ScrollTrigger` and `gsap/dist/ScrollTrigger`) - Scroll-pinned section transitions, timelines, snapping, and parallax orchestration (`src/components/providers/ScrollProvider.tsx`, `src/components/about/About.tsx`, `src/components/about/animations/aboutAnimations.ts`, `src/components/projects/Projects.tsx`)
- `framer-motion` `12.40.0` - Declarative entrance/exit animations, spring physics, motion values, and reduced-motion detection (`src/components/hero/Hero.tsx`, `src/components/hero/character/Character.tsx`, `src/components/hero/character/hooks/useEyeTracking.ts`, `src/components/ui/DevelopmentSplash.tsx`)
- `@studio-freight/lenis` `1.0.42` - Smooth wheel scrolling synchronized to GSAP's ticker (`src/components/providers/ScrollProvider.tsx`)
- `@tsparticles/react` `3.0.0` + `tsparticles` `3.0.0` - Interactive background particle canvas in the hero section (`src/components/hero/HeroParticles.tsx`)
- `lucide-react` `1.16.0` - UI iconography (`src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`)
- `lenis` `1.3.23` - Installed in `package.json`, currently unused in `src/` (imports use `@studio-freight/lenis` in `src/components/providers/ScrollProvider.tsx`)
- `clsx` `2.1.1` & `tailwind-merge` `3.6.0` - Installed in `package.json` for conditional/merged Tailwind class utilities, currently unused in `src/`

## Configuration

- No `.env*` files detected in workspace root; `.gitignore` ignores `.env*`
- No `process.env` reads detected in `src/`
- `next.config.ts` - Configures `turbopack.rules` and custom `webpack` SVG rules so `*.svg` resolves via `@svgr/webpack` (with `dimensions: false`, `svgo: false` in Webpack) while `*.svg?url` falls back to asset URL handling
- `tsconfig.json` - Strict TypeScript (`"strict": true`, `"target": "ES2017"`, `"moduleResolution": "bundler"`, path alias `@/*` -> `./src/*`)
- `postcss.config.mjs` - Registers `@tailwindcss/postcss`
- `eslint.config.mjs` - ESLint 9 flat config extending `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, ignoring `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`
- `.prettierrc` - Configures `prettier-plugin-tailwindcss`
- `src/types/svg.d.ts` - Ambient module declarations for `*.svg` React components and `*.svg?url` string imports

## Platform Requirements

- Node.js `v20.20.0` (Node 20+ per `@types/node` `^20`) and npm (`npm run dev`, `npm run build`, `npm run start`, `npm run lint` in `package.json`)
- Chromium-based browser recommended for SVG `backdrop-filter: url(#...)` displacement refraction in `src/hooks/useLiquidGlass.ts`; Firefox and Safari fall back to standard `backdrop-filter: blur(...)`
- Standard Next.js `16.2.6` server or static/Vercel deployment target (no `output: "export"` configured in `next.config.ts`; `.vercel` listed in `.gitignore`)
- Network access during `next build` to fetch Google Font `Capriola` via `next/font/google` (`src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutSplit.tsx`, `src/components/about/ui/AboutVideo.tsx`)

<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

## Naming Patterns

- React components use `PascalCase.tsx` (`src/components/hero/Hero.tsx`, `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutSplit.tsx`, `src/components/projects/Project1.tsx`, `src/components/ui/DevelopmentSplash.tsx`). Exception: `src/components/navbar/navbar.tsx` uses lowercase.
- Next.js App Router conventions use lowercase (`src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`).
- Custom React hooks use `camelCase.ts` prefixed with `use` (`src/hooks/useLiquidGlass.ts`, `src/hooks/useMousePosition.ts`, `src/components/hero/character/hooks/useBlink.ts`, `src/components/hero/character/hooks/useCharacterMotion.ts`, `src/components/hero/character/hooks/useEyeTracking.ts`).
- Feature animation and config modules use `camelCase.ts` (`src/components/about/animations/aboutAnimations.ts`, `src/components/hero/character/config/motion.ts`) or `PascalCase.ts` for data maps (`src/components/hero/character/CharacterExpressions.ts`).
- Type definition modules use `<feature>.types.ts` (`src/components/about/types/about.types.ts`), `types.ts` (`src/components/hero/character/types.ts`), or `*.d.ts` (`src/types/svg.d.ts`).
- Static image and SVG assets use `kebab-case` (`src/assets/about-avatar.png`, `src/assets/about-back-clouds.svg`, `src/components/hero/clouds/svg/hero-clouds.svg`, `src/components/hero/character/svg/character-master.svg`).
- Use `PascalCase` for React components (`export default function About()` in `src/components/about/About.tsx`, `export function HeroLeftContent()` in `src/components/hero/HeroContent.tsx`).
- Use `camelCase` with a `use` prefix for hooks (`useLiquidGlass` in `src/hooks/useLiquidGlass.ts`, `useEyeTracking` in `src/components/hero/character/hooks/useEyeTracking.ts`).
- Use `camelCase` with verb prefixes (`is*`, `ensure*`, `make*`, `build*`, `resolve*`, `play*`, `sync*`) for internal helpers and animation builders (`isSupportedBrowser`, `ensureDefs`, `makeMap`, `buildFilter` in `src/hooks/useLiquidGlass.ts`; `playSplitEntry`, `playResumeEntry` in `src/components/about/animations/aboutAnimations.ts`; `resolveHoverExpression` in `src/components/hero/character/Character.tsx`).
- Prefix event callbacks with `handle` (`handleScroll` in `src/components/navbar/navbar.tsx`, `handleEnter` in `src/components/ui/DevelopmentSplash.tsx`, `handleMouseEnter` and `handleMouseLeave` in `src/components/about/ui/AboutResume.tsx`).
- Use `camelCase` for local state, refs, and derived values (`activePersonality`, `renderedPersonality` in `src/components/about/About.tsx`).
- Suffix React refs with `Ref` (`sectionRef`, `activeTimelineRef` in `src/components/about/About.tsx`; `closeTimerRef` in `src/components/about/AboutFloatingMenu.tsx`; `lenisRef` in `src/components/providers/ScrollProvider.tsx`).
- Use `UPPER_SNAKE_CASE` for tuning constants, timings, and physical bounds (`TEN_MINUTES` in `src/components/ui/DevelopmentSplash.tsx`; `BLINK_CONFIG` in `src/components/hero/character/hooks/useBlink.ts`; `MAX_PUPIL_X`, `CENTER_DEAD_ZONE`, `IDLE_DRIFT_INTERVAL` in `src/components/hero/character/hooks/useEyeTracking.ts`; `CLOUD_SCALE`, `BASE_X`, `MOVE_STRENGTH_X` in `src/components/hero/clouds/HeroClouds.tsx` and `src/components/hero/clouds/BackgroundClouds.tsx`; `SVG_NS` in `src/hooks/useLiquidGlass.ts`).
- Use `PascalCase` for all `interface` and `type` names.
- Use `interface` for public option objects and shared feature prop contracts (`LiquidGlassOptions` in `src/hooks/useLiquidGlass.ts`; `AboutFloatingMenuProps`, `AboutSplitProps`, `SplitAnimationRefs` in `src/components/about/types/about.types.ts`).
- Use `type` for union types, utility mappings, and component-local props (`Expression`, `EyeSide`, `BlinkFrame`, `BlinkState` in `src/components/hero/character/types.ts`; `CharacterProps` in `src/components/hero/character/Character.tsx`; `HeroCloudsProps` in `src/components/hero/clouds/HeroClouds.tsx`).
- Suffix component prop types with `Props` (`AboutResumeProps`, `CharacterSvgProps`).

## Code Style

- Prettier `^3.8.3` with `prettier-plugin-tailwindcss` `^0.8.0` is configured in `.prettierrc`:
- Follow Prettier defaults: 2-space indentation, double quotes (`"`), trailing commas in multi-line literals/arguments, semicolons, and sorted Tailwind utility classes.
- No `format` npm script exists in `package.json`; run `npx prettier --write` or rely on editor formatting.
- ESLint `^9` flat config in `eslint.config.mjs` extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, ignoring `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.
- Run `npx eslint src` to validate application code (passes with 0 errors/warnings); running `npm run lint` (`eslint` with no target) also scans `.agents/**` because `.agents/**` is not listed in `globalIgnores`.
- `tsconfig.json` enforces `"strict": true`, `"noEmit": true`, `"isolatedModules": true`, and `"jsx": "react-jsx"`.
- Avoid `any`; type DOM, SVG, React ref, and event parameters explicitly (`SVGDefsElement` in `src/hooks/useLiquidGlass.ts`, `SVGGraphicsElement | SVGSVGElement` in `src/components/hero/character/CharacterSvg.tsx`, `React.RefObject<HTMLButtonElement>` in `src/components/navbar/navbar.tsx`).
- Styling uses Tailwind CSS v4 (`@import "tailwindcss";` in `src/app/globals.css`, `@tailwindcss/postcss` in `postcss.config.mjs`).
- Conditional class lists are joined with `.join(" ")` arrays or template literals (e.g., `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutResume.tsx`). Although `clsx` and `tailwind-merge` exist in `package.json`, no shared `cn()` helper module is currently defined.
- Component-scoped Google fonts are initialized with `next/font/google` at module scope (`Capriola` in `src/components/about/ui/AboutSplit.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`).

## Import Organization

- `@/*` maps to `./src/*` in `tsconfig.json`.
- Use `@/` for shared modules (`@/hooks/useLiquidGlass`, `@/hooks/useMousePosition`, `@/assets/*`, `@/components/providers/ScrollProvider`) and relative imports within a feature subtree (`./ui/AboutSplit`, `../types/about.types`).

## Error Handling

- Guard all browser globals (`window`, `document`, `navigator`, `localStorage`) before accessing them inside hooks or effects:
- Wrap fallible browser feature checks and `localStorage` JSON parsing in `try { ... } catch { ... }` blocks with safe fallback behavior rather than throwing (`isSupportedBrowser()` in `src/hooks/useLiquidGlass.ts`, `checkVisit()` in `src/components/ui/DevelopmentSplash.tsx`, inline `<script>` in `src/app/layout.tsx`).
- Use early returns for missing DOM refs or canvas contexts (`if (!el) return;`, `if (!ctx) return "";`, `if (!sectionRef.current) return;`).
- Always return a cleanup callback from `useEffect` that tears down timers, `requestAnimationFrame` IDs, `ResizeObserver` instances, DOM event listeners, SVG filter nodes, Lenis instances, and GSAP contexts/timelines (`src/hooks/useLiquidGlass.ts`, `src/components/about/About.tsx`, `src/components/providers/ScrollProvider.tsx`, `src/components/hero/character/hooks/useBlink.ts`).
- Prevent SSR/client hydration mismatches by initializing viewport-dependent state deterministically (`useState({ x: 0, y: 0 })` in `src/components/hero/clouds/HeroClouds.tsx` and `src/hooks/useMousePosition.ts`) and gating client-only storage state behind an initialization flag (`isInitialized` in `src/components/ui/DevelopmentSplash.tsx`).

## Logging

- Keep runtime components and hooks free of `console.log` debug output; handle recoverable browser capability or storage failures silently via fallback UI/CSS states.

## Comments

- Include a top-of-file path comment on feature components when clarifying location (e.g., `// src/components/hero/Hero.tsx`, `// src/components/about/AboutFloatingMenu.tsx`).
- Use visual section banners (`// ===...===` or `// ─── ... ───`) to group manual animation/visual tuning constants and JSX layout sections (`BLINK_CONFIG` in `src/components/hero/character/hooks/useBlink.ts`, `MANUAL TUNING CONTROLS` in `src/components/hero/clouds/HeroClouds.tsx`, `RESUME CARD CONTROL PANEL` in `src/components/about/ui/AboutResume.tsx`).
- Explain *why* non-obvious DOM/animation decisions exist: browser SVG `backdrop-filter` limitations (`src/hooks/useLiquidGlass.ts`), GSAP ScrollTrigger phase thresholds (`src/components/about/About.tsx`, `src/components/projects/Projects.tsx`), and SVG eye-layer stacking order (`src/components/hero/character/CharacterSvg.tsx`).
- Not used in `src/`; rely on TypeScript interfaces/types and concise inline comments.

## Function Design

- Split complex interactive components into focused hooks (`useBlink.ts`, `useEyeTracking.ts`, `useCharacterMotion.ts` under `src/components/hero/character/hooks/`), pure config maps (`CharacterExpressions.ts`, `config/motion.ts`), and animation factory functions (`aboutAnimations.ts`).
- Accept a single props or options object and destructure with defaults at the top of the function (`Character` in `src/components/hero/character/Character.tsx`, `useLiquidGlass` in `src/hooks/useLiquidGlass.ts`, `AboutFloatingMenu` in `src/components/about/AboutFloatingMenu.tsx`).
- Hooks return a ref (`elementRef` in `src/hooks/useLiquidGlass.ts`), state value (`BlinkState` in `src/components/hero/character/hooks/useBlink.ts`, `{ x, y }` in `src/hooks/useMousePosition.ts`), or motion object (`EyeTrackingMotion` in `src/components/hero/character/hooks/useEyeTracking.ts`).
- GSAP helper functions return the created `gsap.core.Timeline` or tween (`playSplitEntry`, `playResumeEntry`, `playVideoEntry`, `playExitAnimation` in `src/components/about/animations/aboutAnimations.ts`) so callers own cancellation and replay.

## Module Design

- Export primary page, layout, and section/UI components as `export default` (`src/app/page.tsx`, `src/components/about/About.tsx`, `src/components/hero/Hero.tsx`).
- Use named exports for hooks (`useLiquidGlass`, `useBlink`, `useCharacterMotion`, `useEyeTracking`), animation helpers (`playSplitEntry`, `playResumeEntry`), config constants (`BLINK_CONFIG`, `characterMotionConfig`), types, and multi-component exports (`HeroLeftContent`, `HeroRightContent` alongside default `HeroContent` in `src/components/hero/HeroContent.tsx`).
- Do not use `index.ts` / `index.tsx` barrel files; import directly from the concrete module path.

<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

## System Overview

```text

```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Root Layout | Defines metadata/viewport, injects pre-hydration `localStorage` splash guard script, wraps app in `DevelopmentSplash` and `ScrollProvider` | `src/app/layout.tsx` |
| Smooth Scroll Provider | Registers GSAP `ScrollTrigger`, normalizes scroll, initializes `@studio-freight/lenis`, and synchronizes Lenis RAF with `gsap.ticker` | `src/components/providers/ScrollProvider.tsx` |
| Development Splash | Gates first-time visitors (or visits older than 10 minutes) with a full-screen overlay and liquid-glass enter button | `src/components/ui/DevelopmentSplash.tsx` |
| Home Page | Composes the single-route vertical experience (`#storm-wipe` overlay, `Navbar`, `Hero`, `About`, `Project`, `Contact`) | `src/app/page.tsx` |
| Navigation Bar | Fixed header with smooth scroll handlers that map `#about`, `#projects` (`aboutTop + 2000`), and `#contact` to DOM positions | `src/components/navbar/navbar.tsx` |
| Hero Section | Layered atmospheric scene combining fixed background/character layers, tsParticles canvas, parallax clouds, and foreground typography | `src/components/hero/Hero.tsx` |
| Interactive Character Rig | Inline 1200x1200 SVG character with pointer eye tracking, random blinking, idle breathing, and hover-driven facial expressions | `src/components/hero/character/Character.tsx` |
| About Section & Tabs | Pinned 6000px `ScrollTrigger` stage with `#storm-wipe` exit transition, floating glass menu, and three switchable views (`split`, `resume`, `video`) | `src/components/about/About.tsx` |
| Projects Showcase | Fixed overlay timeline synced to `#about-section` scroll progress (`+=6000`) that slides and scales `Project1`, `Project2`, and `Project3` | `src/components/projects/Projects.tsx` |
| Contact Section | Static two-column contact section with client-side form state and simulated submission confirmation | `src/components/contact/Contact.tsx` |
| Liquid Glass Hook | Generates dynamic `<canvas>` displacement maps and SVG `<filter>` (`feDisplacementMap` + RGB `feColorMatrix` screen blend) for Chromium, with frosted blur fallback | `src/hooks/useLiquidGlass.ts` |

## Pattern Overview

- Server components (`src/app/layout.tsx`, `src/app/page.tsx`) serve as thin composition shells; interactive sections opt into `"use client"` at the section or widget boundary.
- Scroll choreography is centralized around `#about-section` (`src/components/about/About.tsx` and `src/components/projects/Projects.tsx` share the same `trigger: "#about-section"` and `end: "+=6000"` window).
- Visual depth relies on fixed viewport layering (`z-index` stacking across `Hero`, `Projects`, `Navbar`, `AboutFloatingMenu`, and `DevelopmentSplash`) rather than traditional document flow alone.
- Zero backend API routes, database queries, or external data fetches; all portfolio copy, skills, and project items are hardcoded inline in UI components or served from `public/`.

## Layers

- Purpose: Bootstraps fonts/styles, prevents splash FOUC before React hydration, and couples Lenis smooth scrolling to GSAP `ScrollTrigger`.
- Location: `src/app/layout.tsx`, `src/app/globals.css`, `src/components/providers/ScrollProvider.tsx`, `src/components/ui/DevelopmentSplash.tsx`.
- Contains: Root HTML document, inline pre-paint `<script>`/`<style>`, global scrollbar hiding and radial gradient background, Lenis + GSAP ticker bridge.
- Depends on: `gsap`, `@studio-freight/lenis`, `framer-motion`, `src/hooks/useLiquidGlass.ts`.
- Used by: All rendered page content via `{children}` in `src/app/layout.tsx`.
- Purpose: Assembles the five vertical sections and global `#storm-wipe` transition element on `/` and routes header navigation clicks to scroll offsets.
- Location: `src/app/page.tsx`, `src/components/navbar/navbar.tsx`.
- Contains: `<main>` container, `#storm-wipe` overlay, `Navbar` links and `"Let's Talk"` CTA.
- Depends on: Section DOM IDs (`#about-section`, `#contact-section`) and hardcoded `2000`px offset inside `About` pin for Projects.
- Used by: Next.js `/` route (`src/app/page.tsx`).
- Purpose: Encapsulates self-contained visual chapters (`hero`, `about`, `projects`, `contact`), each owning its layout, sub-components, animations, and local state.
- Location: `src/components/hero/`, `src/components/about/`, `src/components/projects/`, `src/components/contact/`.
- Contains: Section entry components, sub-views (`src/components/about/ui/*`), GSAP timeline helpers (`src/components/about/animations/aboutAnimations.ts`), character rig hooks/config (`src/components/hero/character/*`), and SVG/image assets.
- Depends on: `src/hooks/useLiquidGlass.ts`, `src/hooks/useMousePosition.ts`, `src/assets/*`, `gsap`, `framer-motion`, `@tsparticles/react`, `lucide-react`.
- Used by: `src/app/page.tsx`.
- Purpose: Provides reusable browser-side visual effects, pointer tracking, SVGR module declarations, and static media.
- Location: `src/hooks/`, `src/types/svg.d.ts`, `src/assets/`, `public/`.
- Contains: `useLiquidGlass`, `useMousePosition`, SVG TypeScript declarations, avatar/cloud artwork, and `public/Sachin_Prasad.pdf`.
- Depends on: Browser DOM/Canvas/SVG APIs and React hooks.
- Used by: `Navbar`, `DevelopmentSplash`, `HeroClouds`, `BackgroundClouds`, `AboutFloatingMenu`, `AboutResume`, `AboutVideo`, `AboutSplit`.

## Data Flow

### Primary Request & Render Path

### Scroll Choreography & Section State Flow

- All state is local React component state (`useState`) and mutable refs (`useRef`) — no Redux, Zustand, or React Context providers exist beyond `ScrollProvider`.
- Cross-component coordination relies on DOM IDs (`#hero-section`, `#about-section`, `#contact-section`, `#about-floating-menu`, `#storm-wipe`), `localStorage` (`"devSplashData"`), and a `window` custom event (`"force-menu-open"`).

## Key Abstractions

- Purpose: Applies real-time edge refraction with RGB chromatic aberration using an offscreen `<canvas>` displacement map injected into a shared hidden `<svg><defs>` element, falling back to `backdrop-filter: blur(...) saturate(...)` on Safari/Firefox.
- Examples: `src/hooks/useLiquidGlass.ts`, `src/components/navbar/navbar.tsx`, `src/components/ui/DevelopmentSplash.tsx`, `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`.
- Pattern: Hook returns (or binds to an optional external) `RefObject`, manages a `ResizeObserver` + `requestAnimationFrame` loop to regenerate the canvas data URL on element resize, and cleans up `<filter>` DOM nodes on unmount.
- Purpose: Renders an articulated character whose pupils track the pointer, eyes blink autonomously, and facial parts animate via Framer Motion without React re-renders during pointer movement.
- Examples: `src/components/hero/character/Character.tsx`, `src/components/hero/character/CharacterSvg.tsx`, `src/components/hero/character/CharacterExpressions.ts`, `src/components/hero/character/config/motion.ts`, `src/components/hero/character/hooks/useEyeTracking.ts`, `src/components/hero/character/hooks/useBlink.ts`, `src/components/hero/character/hooks/useCharacterMotion.ts`.
- Pattern: Inline JSX `<svg>` preserves layer `id`s (`CharacterSvgGroupId` in `src/components/hero/character/types.ts`); `CharacterSvg` queries DOM nodes once on mount and drives pupils/reflections directly via `useMotionValueEvent` (`style.transform`) while animating expression groups via Framer Motion's imperative `animate()`.
- Purpose: Decouples the three About sub-views (`split`, `resume`, `video`) from their GSAP entry/exit choreography via typed ref contracts.
- Examples: `src/components/about/About.tsx`, `src/components/about/types/about.types.ts`, `src/components/about/animations/aboutAnimations.ts`, `src/components/about/ui/AboutSplit.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`.
- Pattern: Parent `About` owns `activePersonality` vs `renderedPersonality` (enabling async exit-before-swap) and passes structured ref bags (`SplitAnimationRefs`, `ResumeAnimationRefs`, `VideoAnimationRefs`) to both UI components and pure timeline factory functions.
- Purpose: Enables importing `.svg` files as React components by default or as URL strings via `?url`.
- Examples: `next.config.ts`, `src/types/svg.d.ts`, `src/components/hero/clouds/HeroClouds.tsx`, `src/components/hero/clouds/BackgroundClouds.tsx`.
- Pattern: Configures `@svgr/webpack` in both `turbopack.rules` and `webpack()` (`next.config.ts:4-50`) paired with module declarations in `src/types/svg.d.ts`.

## Entry Points

- Location: `src/app/layout.tsx`, `src/app/page.tsx`
- Triggers: HTTP request to `/` (Next.js App Router).
- Responsibilities: Injects pre-hydration splash check, mounts `DevelopmentSplash` and `ScrollProvider`, and renders all single-page sections (`Navbar`, `Hero`, `About`, `Project`, `Contact`).
- Location: `src/app/globals.css`
- Triggers: Imported by `src/app/layout.tsx:2`.
- Responsibilities: Loads Tailwind CSS v4 (`@import "tailwindcss";`), sets `:root` theme variables, hides native scrollbars, and applies the radial blue/indigo gradient on `body`.

## Architectural Constraints

- **Client-side runtime dependencies:** GSAP `ScrollTrigger`, Lenis, `useLiquidGlass`, `useEyeTracking`, and `DevelopmentSplash` rely on browser globals (`window`, `document`, `localStorage`, `ResizeObserver`, `HTMLCanvasElement`). Guard browser APIs with `typeof window !== "undefined"` or execute inside `useEffect`.
- **Global DOM coupling across sections:** `About` (`src/components/about/About.tsx`), `Projects` (`src/components/projects/Projects.tsx`), and `Navbar` (`src/components/navbar/navbar.tsx`) coordinate via shared DOM IDs (`#hero-section`, `#about-section`, `#contact-section`, `#storm-wipe`, `#about-floating-menu`) and a synchronized `6000px` pin duration (`Projects` scroll-to offset `aboutTop + 2000`). Changing `#about-section` pin length requires updating both `Projects.tsx` and `navbar.tsx`.
- **Module-level singleton state:** `src/hooks/useLiquidGlass.ts:16-17` keeps module-level `svgDefs` and `uid` counter to share one hidden `<svg><defs>` container across all glass instances; `src/components/about/About.tsx:20` tracks `isScrollTriggerRegistered` at module scope.
- **Z-index stratification:** Layer ordering is tightly coupled across components (`-z-10` hero back frozen layer, `z-20` hero front frozen layer, `z-30` clouds/`About`/`Contact`, `z-50` `Projects` overlay and `AboutFloatingMenu`, `z-[100]` `#storm-wipe`, `z-[999]` `Navbar`, `z-[9999]` `DevelopmentSplash`).
- **Two Lenis packages installed:** `package.json` declares both `@studio-freight/lenis` (`^1.0.42`, currently imported by `src/components/providers/ScrollProvider.tsx:6`) and `lenis` (`^1.3.23`).
- **Circular imports:** None detected across `src/`.

## Anti-Patterns

### Coupled Magic Scroll Offsets and Dual ScrollTrigger Ownership

### Duplicate Component Implementations and Unused Stylesheets

### SSR-Unsafe `window` Access During Render

## Error Handling

- Browser/DOM feature checks (`typeof window === "undefined"`, `isSupportedBrowser()`, null-ref early returns) in `src/hooks/useLiquidGlass.ts:21-41` and `src/components/hero/character/hooks/useEyeTracking.ts:55`.
- `try/catch` around `localStorage` JSON parsing in `src/app/layout.tsx:26-39` and `src/components/ui/DevelopmentSplash.tsx:27-37` to tolerate corrupted storage or restricted storage access.
- `gsap.context()` and `clearTimeout`/`cancelAnimationFrame` cleanup inside `useEffect` return callbacks across `About.tsx`, `Projects.tsx`, `useLiquidGlass.ts`, `useBlink.ts`, and `useEyeTracking.ts`.

## Cross-Cutting Concerns

<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.agents/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-fast` for a trivial task inline, with no subagents and no PLAN.md
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
