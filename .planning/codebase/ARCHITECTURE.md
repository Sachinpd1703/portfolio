---
last_mapped_commit: 141cdbe515c976d39f25ba04c8c914a28bba281d
last_mapped_at: 2026-11-29
---
<!-- refreshed: 2026-11-29 -->
# Architecture

**Analysis Date:** 2026-11-29

## System Overview

```text
┌──────────────────────────────────────────────────────────────────────┐
│                        App Shell & Providers                          │
│  `src/app/layout.tsx` (splash pre-paint script, `DevelopmentSplash`,  │
│  `ScrollProvider` -> Lenis + GSAP ScrollTrigger sync)                 │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       Single-Page Composition                         │
│                          `src/app/page.tsx`                           │
├──────────┬──────────────┬─────────────────┬──────────────┬───────────┤
│ `Navbar` │   `Hero`     │     `About`     │  `Projects`  │ `Contact` │
│ `navbar/ │ `hero/Hero`  │ `about/About`   │ `projects/   │ `contact/ │
│ navbar.  │ (fixed back/ │ (pinned 6000px  │ Projects`    │ Contact`  │
│ tsx`     │ front layers │ GSAP timeline + │ (scrubbed    │ (form UI) │
│          │ + clouds)    │ 3 tab modes)    │ card stack)  │           │
└────┬─────┴──────┬───────┴────────┬────────┴──────┬───────┴─────┬─────┘
     │            │                │               │             │
     ▼            ▼                ▼               ▼             ▼
┌──────────────────────────────────────────────────────────────────────┐
│                 Shared Hooks, Animations & Assets                     │
│  `src/hooks/useLiquidGlass.ts` (SVG displacement + fallback blur)     │
│  `src/hooks/useMousePosition.ts` (pointer coordinates for parallax)   │
│  `src/components/hero/character/*` (inline SVG rig + Framer Motion)   │
│  `src/components/about/animations/aboutAnimations.ts` (GSAP timelines)│
│  `src/assets/*`, `public/Sachin_Prasad.pdf`                           │
└──────────────────────────────────────────────────────────────────────┘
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

**Overall:** Client-heavy single-page Next.js App Router presentation architecture with scroll-driven GSAP choreography and declarative Framer Motion micro-interactions.

**Key Characteristics:**
- Server components (`src/app/layout.tsx`, `src/app/page.tsx`) serve as thin composition shells; interactive sections opt into `"use client"` at the section or widget boundary.
- Scroll choreography is centralized around `#about-section` (`src/components/about/About.tsx` and `src/components/projects/Projects.tsx` share the same `trigger: "#about-section"` and `end: "+=6000"` window).
- Visual depth relies on fixed viewport layering (`z-index` stacking across `Hero`, `Projects`, `Navbar`, `AboutFloatingMenu`, and `DevelopmentSplash`) rather than traditional document flow alone.
- Zero backend API routes, database queries, or external data fetches; all portfolio copy, skills, and project items are hardcoded inline in UI components or served from `public/`.

## Layers

**App Shell & Global Infrastructure:**
- Purpose: Bootstraps fonts/styles, prevents splash FOUC before React hydration, and couples Lenis smooth scrolling to GSAP `ScrollTrigger`.
- Location: `src/app/layout.tsx`, `src/app/globals.css`, `src/components/providers/ScrollProvider.tsx`, `src/components/ui/DevelopmentSplash.tsx`.
- Contains: Root HTML document, inline pre-paint `<script>`/`<style>`, global scrollbar hiding and radial gradient background, Lenis + GSAP ticker bridge.
- Depends on: `gsap`, `@studio-freight/lenis`, `framer-motion`, `src/hooks/useLiquidGlass.ts`.
- Used by: All rendered page content via `{children}` in `src/app/layout.tsx`.

**Page Composition & Navigation:**
- Purpose: Assembles the five vertical sections and global `#storm-wipe` transition element on `/` and routes header navigation clicks to scroll offsets.
- Location: `src/app/page.tsx`, `src/components/navbar/navbar.tsx`.
- Contains: `<main>` container, `#storm-wipe` overlay, `Navbar` links and `"Let's Talk"` CTA.
- Depends on: Section DOM IDs (`#about-section`, `#contact-section`) and hardcoded `2000`px offset inside `About` pin for Projects.
- Used by: Next.js `/` route (`src/app/page.tsx`).

**Section Feature Modules:**
- Purpose: Encapsulates self-contained visual chapters (`hero`, `about`, `projects`, `contact`), each owning its layout, sub-components, animations, and local state.
- Location: `src/components/hero/`, `src/components/about/`, `src/components/projects/`, `src/components/contact/`.
- Contains: Section entry components, sub-views (`src/components/about/ui/*`), GSAP timeline helpers (`src/components/about/animations/aboutAnimations.ts`), character rig hooks/config (`src/components/hero/character/*`), and SVG/image assets.
- Depends on: `src/hooks/useLiquidGlass.ts`, `src/hooks/useMousePosition.ts`, `src/assets/*`, `gsap`, `framer-motion`, `@tsparticles/react`, `lucide-react`.
- Used by: `src/app/page.tsx`.

**Shared Hooks, Types & Static Assets:**
- Purpose: Provides reusable browser-side visual effects, pointer tracking, SVGR module declarations, and static media.
- Location: `src/hooks/`, `src/types/svg.d.ts`, `src/assets/`, `public/`.
- Contains: `useLiquidGlass`, `useMousePosition`, SVG TypeScript declarations, avatar/cloud artwork, and `public/Sachin_Prasad.pdf`.
- Depends on: Browser DOM/Canvas/SVG APIs and React hooks.
- Used by: `Navbar`, `DevelopmentSplash`, `HeroClouds`, `BackgroundClouds`, `AboutFloatingMenu`, `AboutResume`, `AboutVideo`, `AboutSplit`.

## Data Flow

### Primary Request & Render Path

1. Browser requests `/`; Next.js renders `RootLayout` (`src/app/layout.tsx:18-68`) wrapping `Home` (`src/app/page.tsx:8-22`).
2. Before React hydrates, the inline `<script>` in `src/app/layout.tsx:22-43` reads `localStorage.getItem("devSplashData")` and adds `.splash-active` to `<html>` if missing or older than 10 minutes (`TEN_MINUTES`), locking scroll and showing `#critical-splash-shield` immediately.
3. On client mount, `DevelopmentSplash` (`src/components/ui/DevelopmentSplash.tsx:21-48`) reconciles `localStorage`, and `ScrollProvider` (`src/components/providers/ScrollProvider.tsx:11-44`) registers GSAP `ScrollTrigger`, starts Lenis, and pipes `lenis.on("scroll", ScrollTrigger.update)` into `gsap.ticker`.
4. Clicking `"Enter Portfolio"` (`src/components/ui/DevelopmentSplash.tsx:64-72`) writes `{ timestamp }` to `localStorage`, removes `.splash-active`, unlocks `document.body.style.overflow`, and animates the splash out.

### Scroll Choreography & Section State Flow

1. User scrolls past `#hero-section`; `About` (`src/components/about/About.tsx:60-70`) applies a `[0, 1]` snap `ScrollTrigger` across Hero and pins `#about-section` for `+=6000`px (`src/components/about/About.tsx:73-144`).
2. Entering `#about-section` reveals `AboutFloatingMenu` (`isMenuVisible = true`) and plays the active tab's GSAP timeline (`playSplitEntry`, `playResumeEntry`, or `playVideoEntry` in `src/components/about/animations/aboutAnimations.ts`).
3. At `15%` scroll progress inside `#about-section` (`src/components/about/About.tsx:90-104`), `About` dispatches a global `window` `"force-menu-open"` `Event`, which `AboutFloatingMenu` (`src/components/about/AboutFloatingMenu.tsx:72-86`) listens to in order to expand for 2.5 seconds while GSAP pulses its box-shadow.
4. Switching tabs in `AboutFloatingMenu` updates `activePersonality`, triggers a GSAP blur/fade exit on `rootRef` (`src/components/about/About.tsx:160-194`), swaps `renderedPersonality`, and triggers the incoming timeline (`src/components/about/About.tsx:196-229`).
5. Simultaneously, `Projects` (`src/components/projects/Projects.tsx:37-118`) scrubs a timeline bound to `trigger: "#about-section"` (`end: "+=6000"`): waits `2000px` (`duration: 2`), fades in `#projects` fixed overlay and slides `Project1` in from `100vw`, transitions `Project1` -> `Project2` -> `Project3`, snaps to `[0.333, 0.5, 0.667, 0.833, 1.0]`, and fades out at `1.0`.
6. Leaving `#about-section` downward fires `onLeave` (`src/components/about/About.tsx:118-138`), scaling `#storm-wipe` to `150` across the viewport before fading out as `Contact` (`src/components/contact/Contact.tsx`) enters view.

**State Management:**
- All state is local React component state (`useState`) and mutable refs (`useRef`) — no Redux, Zustand, or React Context providers exist beyond `ScrollProvider`.
- Cross-component coordination relies on DOM IDs (`#hero-section`, `#about-section`, `#contact-section`, `#about-floating-menu`, `#storm-wipe`), `localStorage` (`"devSplashData"`), and a `window` custom event (`"force-menu-open"`).

## Key Abstractions

**Liquid Glass Refraction Hook (`useLiquidGlass`):**
- Purpose: Applies real-time edge refraction with RGB chromatic aberration using an offscreen `<canvas>` displacement map injected into a shared hidden `<svg><defs>` element, falling back to `backdrop-filter: blur(...) saturate(...)` on Safari/Firefox.
- Examples: `src/hooks/useLiquidGlass.ts`, `src/components/navbar/navbar.tsx`, `src/components/ui/DevelopmentSplash.tsx`, `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`.
- Pattern: Hook returns (or binds to an optional external) `RefObject`, manages a `ResizeObserver` + `requestAnimationFrame` loop to regenerate the canvas data URL on element resize, and cleans up `<filter>` DOM nodes on unmount.

**Interactive SVG Character Rig:**
- Purpose: Renders an articulated character whose pupils track the pointer, eyes blink autonomously, and facial parts animate via Framer Motion without React re-renders during pointer movement.
- Examples: `src/components/hero/character/Character.tsx`, `src/components/hero/character/CharacterSvg.tsx`, `src/components/hero/character/CharacterExpressions.ts`, `src/components/hero/character/config/motion.ts`, `src/components/hero/character/hooks/useEyeTracking.ts`, `src/components/hero/character/hooks/useBlink.ts`, `src/components/hero/character/hooks/useCharacterMotion.ts`.
- Pattern: Inline JSX `<svg>` preserves layer `id`s (`CharacterSvgGroupId` in `src/components/hero/character/types.ts`); `CharacterSvg` queries DOM nodes once on mount and drives pupils/reflections directly via `useMotionValueEvent` (`style.transform`) while animating expression groups via Framer Motion's imperative `animate()`.

**Personality-Driven About Views & Timeline Registry:**
- Purpose: Decouples the three About sub-views (`split`, `resume`, `video`) from their GSAP entry/exit choreography via typed ref contracts.
- Examples: `src/components/about/About.tsx`, `src/components/about/types/about.types.ts`, `src/components/about/animations/aboutAnimations.ts`, `src/components/about/ui/AboutSplit.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`.
- Pattern: Parent `About` owns `activePersonality` vs `renderedPersonality` (enabling async exit-before-swap) and passes structured ref bags (`SplitAnimationRefs`, `ResumeAnimationRefs`, `VideoAnimationRefs`) to both UI components and pure timeline factory functions.

**SVGR Dual-Mode Asset Pipeline:**
- Purpose: Enables importing `.svg` files as React components by default or as URL strings via `?url`.
- Examples: `next.config.ts`, `src/types/svg.d.ts`, `src/components/hero/clouds/HeroClouds.tsx`, `src/components/hero/clouds/BackgroundClouds.tsx`.
- Pattern: Configures `@svgr/webpack` in both `turbopack.rules` and `webpack()` (`next.config.ts:4-50`) paired with module declarations in `src/types/svg.d.ts`.

## Entry Points

**Application Root (`/`):**
- Location: `src/app/layout.tsx`, `src/app/page.tsx`
- Triggers: HTTP request to `/` (Next.js App Router).
- Responsibilities: Injects pre-hydration splash check, mounts `DevelopmentSplash` and `ScrollProvider`, and renders all single-page sections (`Navbar`, `Hero`, `About`, `Project`, `Contact`).

**Global Stylesheet:**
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

**What happens:** `Projects` (`src/components/projects/Projects.tsx:38-45`) attaches its own `ScrollTrigger` timeline to `#about-section` (`end: "+=6000"`) while `About` (`src/components/about/About.tsx:73-77`) owns the pin on `#about-section` (`end: "+=6000"`), and `Navbar` (`src/components/navbar/navbar.tsx:46-49`) hardcodes `aboutTop + 2000` to jump to Projects.
**Why it's wrong:** Any adjustment to About's pin duration or timeline proportions silently desynchronizes Projects entry/snap points and breaks the Navbar `"Projects"` link.
**Do this instead:** Centralize section scroll constants (pin distance, transition offsets) in a shared config or manage the About/Projects sequence under one unified timeline controller.

### Duplicate Component Implementations and Unused Stylesheets

**What happens:** Both `src/components/hero/HeroClouds.tsx` and `src/components/hero/clouds/HeroClouds.tsx` exist (only `clouds/HeroClouds.tsx` is imported), `src/components/hero/Hero.tsx.bak` remains in `src/`, `src/components/hero/ScrollIndicator.tsx` is unused, and `src/components/about/About.tsx:266` applies `className="noise"` without importing `src/styles/noise.css` (while `src/styles/noise.css` itself points to an external URL and sets `position: absolute; inset: 0`).
**Why it's wrong:** Leaves dead code that can be edited by mistake (`src/components/hero/HeroClouds.tsx` even has a relative import `./svg/hero-clouds.svg` that does not resolve in `src/components/hero/`) and causes missing styling.
**Do this instead:** Import active components exclusively from `src/components/hero/clouds/HeroClouds.tsx`, remove stale duplicates/backups, and import styles explicitly in `src/app/globals.css` or the consuming component.

### SSR-Unsafe `window` Access During Render

**What happens:** `src/components/hero/HeroClouds.tsx:19-21` reads `window.innerWidth` directly in render, and `src/components/hero/clouds/HeroClouds.tsx` / `src/components/hero/clouds/BackgroundClouds.tsx` call `useMousePosition()` (which initializes `{ x: 0, y: 0 }`) while computing `(x - center.x)` in render.
**Why it's wrong:** Reading `window` during render risks hydration mismatches; `clouds/HeroClouds.tsx` and `clouds/BackgroundClouds.tsx` mitigate this with a `center` state initialized to `{ x: 0, y: 0 }` and updated in `useEffect`.
**Do this instead:** Follow the `useEffect` mount-measurement pattern in `src/components/hero/clouds/BackgroundClouds.tsx:36-55` for any viewport-dependent values.

## Error Handling

**Strategy:** Defensive guard clauses and silent fallbacks for browser capabilities; no global React `ErrorBoundary`, `error.tsx`, or logging service is configured.

**Patterns:**
- Browser/DOM feature checks (`typeof window === "undefined"`, `isSupportedBrowser()`, null-ref early returns) in `src/hooks/useLiquidGlass.ts:21-41` and `src/components/hero/character/hooks/useEyeTracking.ts:55`.
- `try/catch` around `localStorage` JSON parsing in `src/app/layout.tsx:26-39` and `src/components/ui/DevelopmentSplash.tsx:27-37` to tolerate corrupted storage or restricted storage access.
- `gsap.context()` and `clearTimeout`/`cancelAnimationFrame` cleanup inside `useEffect` return callbacks across `About.tsx`, `Projects.tsx`, `useLiquidGlass.ts`, `useBlink.ts`, and `useEyeTracking.ts`.

## Cross-Cutting Concerns

**Logging:** Not detected (no application logger or `console.*` pipeline configured).
**Validation:** HTML5 native `required` and `type="email"` attributes only on the client-side `Contact` form (`src/components/contact/Contact.tsx:88-127`); no schema validation library or server endpoint.
**Authentication:** Not applicable (public static portfolio with no user accounts or protected routes).

---

*Architecture analysis: 2026-11-29*
