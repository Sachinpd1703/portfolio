# Phase 1: Scroll Foundation & Navigation - Research

**Researched:** 2026-11-30
**Domain:** Unified Smooth Scroll (`lenis` 1.3.23), GSAP ScrollTrigger (`gsap` 3.15.0) ESM Registration, Programmatic Pin-Safe Navigation, and Pre-Hydration Splash Scroll Locking in Next.js 16 + React 19
**Confidence:** HIGH

## Summary

Phase 1 establishes the single scroll runtime (`lenis` `^1.3.23` + `gsap/ScrollTrigger` ESM) and eliminates three structural bugs currently breaking smooth scroll, navigation, and splash gating:
1. **Fragmented scroll engines & duplicate GSAP registries:** `src/components/providers/ScrollProvider.tsx` imports `Lenis` from deprecated `@studio-freight/lenis` (`^1.0.42`) without exposing the instance via React Context, while `src/components/projects/Projects.tsx` imports `ScrollTrigger` from `gsap/dist/ScrollTrigger` (CJS/UMD path) and `src/components/about/About.tsx` maintains a duplicate `isScrollTriggerRegistered` guard plus a dead no-op trigger (`start: "top bottom", end: "bottom top"`).
2. **Stale Navbar math & native scroll bypass:** `src/components/navbar/navbar.tsx` (lowercase filename violating PascalCase convention) uses native `window.scrollTo` / `scrollIntoView` instead of Lenis and computes Projects via `aboutSection.getBoundingClientRect().top + scrollTop + 2000` — which evaluates `rect.top === 0` whenever `#about-section` is pinned, jumping to `window.scrollY + 2000` instead of the Projects entry point.
3. **Splash scroll-lock races:** `src/app/layout.tsx` renders `<DevelopmentSplash />` as a *sibling* above `<ScrollProvider>`, preventing splash context consumption; `DevelopmentSplash` imperatively mutates `document.body.style.overflow = "hidden" | "unset"` while `layout.tsx` uses `.splash-active body { overflow: hidden !important; }`, and `ScrollProvider` runs `ScrollTrigger.normalizeScroll(true)` unconditionally while Lenis hijacks wheel events behind the splash overlay.

**Primary recommendation:** Create a shared client GSAP setup (`src/lib/gsap.ts`) that registers `ScrollTrigger` from `gsap/ScrollTrigger` once before child effects run, expose `{ lenis, isSplashLocked, setSplashLocked, isReducedMotion, scrollToTarget, isProgrammaticNavRef }` from `ScrollProvider` wrapping `<DevelopmentSplash />` inside `src/app/layout.tsx`, remove `ScrollTrigger.normalizeScroll(true)` and imperative `body.style.overflow` mutations, uninstall `@studio-freight/lenis`, and migrate `Navbar.tsx` to `lenis.scrollTo` backed by `ScrollTrigger.getById(...)` targets with `force: true` and active-snap cancellation.

## Project Constraints (from GEMINI.md)

- **Tech stack:** Next.js `16.2.6`, React `19.2.4`, TypeScript `5`, Tailwind CSS v4, `gsap` `3.15.0`, `lenis` `1.3.23`, `framer-motion` `12.40.0` `[VERIFIED: GEMINI.md:14]`.
- **Code quality:** `npx eslint src`, `npx tsc --noEmit`, and `npm run build` must pass cleanly; follow PascalCase component naming (`Navbar.tsx`) and `gsap.context()` / `gsap.matchMedia()` cleanup `[VERIFIED: GEMINI.md:15]`.
- **Compatibility:** Preserve `Character` rig interactivity and `About` tab switching (`split`, `resume`, `video`), and keep Chromium SVG displacement + Safari/Firefox fallback working `[VERIFIED: GEMINI.md:16]`.
- **Conventions:** Use `@/*` path alias (`./src/*`), no barrel `index.ts` files, guard browser globals (`window`, `document`, `localStorage`) with `try/catch` and `typeof window !== "undefined"`, and keep runtime free of `console.log` `[VERIFIED: GEMINI.md:107-126]`.
- **UI Contract (`01-UI-SPEC.md`):**
  - Remove `maximumScale: 1` and `userScalable: false` from `export const viewport` in `src/app/layout.tsx` `[VERIFIED: .planning/phases/01-scroll-foundation-navigation/01-UI-SPEC.md:124]`.
  - Add `role="dialog"`, `aria-modal="true"`, `aria-labelledby="splash-title"`, and `Escape` key dismissal to `DevelopmentSplash` `[VERIFIED: .planning/phases/01-scroll-foundation-navigation/01-UI-SPEC.md:124]`.
  - Use `<header>` + `<nav aria-label="Primary navigation">`, visible `:focus-visible` rings, and `44px` minimum interactive touch-target height on `Navbar` links/CTA and splash CTA `[VERIFIED: .planning/phases/01-scroll-foundation-navigation/01-UI-SPEC.md:54,116]`.
  - Preserve `#storm-wipe` and Phase 2 choreography refactoring boundaries: `#storm-wipe` removal and horizontal Projects rebuild belong to Phase 2 (`CHOR-05`) `[VERIFIED: .planning/REQUIREMENTS.md:21]`.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| SCRL-01 | User experiences unified Lenis smooth scrolling powered by `lenis` (`^1.3.23`) exposed via React Context, with deprecated `@studio-freight/lenis` uninstalled | Migrate `ScrollProvider.tsx` to `import Lenis from "lenis"`, remove `@studio-freight/lenis` via `npm uninstall`, store `lenis` in React state + ref for Context reactivity, wire `lenis.on("scroll", ScrollTrigger.update)` + `gsap.ticker.add` + `lagSmoothing(0)`, and honor `prefers-reduced-motion`. |
| SCRL-02 | All GSAP ScrollTrigger consumers import from a single `gsap/ScrollTrigger` ESM path and register once without duplicate registries or dead triggers | Create `src/lib/gsap.ts` registering `ScrollTrigger` from `"gsap/ScrollTrigger"` once on client module load (`typeof window !== "undefined"`), migrate `Projects.tsx` off `"gsap/dist/ScrollTrigger"`, remove `isScrollTriggerRegistered` and the dead `start: "top bottom", end: "bottom top"` trigger from `About.tsx`, and assign stable IDs (`"about-pin"`, `"projects-sequence"`). |
| SCRL-03 | Navbar links (`Home`, `About`, `Projects`, `Contact`, and `Let's Talk`) scroll smoothly via `lenis.scrollTo` and accurate ScrollTrigger/section targets from any scroll position, including while sections are pinned | Rename `navbar.tsx` → `Navbar.tsx`, resolve targets via `ScrollTrigger.getById("about-pin")?.start`, `ScrollTrigger.getById("projects-horizontal")?.start ?? (aboutPin ? aboutPin.start + (aboutPin.end - aboutPin.start) / 3 : "#projects-section")`, and `#contact-section`, call `lenis.scrollTo(..., { force: true, lock: true, immediate: isReducedMotion })`, and bypass/kill active GSAP `snap` tweens using `isProgrammaticNavRef`. |
| SCRL-04 | `DevelopmentSplash` scroll lock cleanly pauses and resumes Lenis and body scroll via CSS class state without `style.overflow = "unset"` or `normalizeScroll` races | Place `<DevelopmentSplash />` inside `<ScrollProvider>` in `src/app/layout.tsx`, remove `ScrollTrigger.normalizeScroll(true)` from `ScrollProvider.tsx`, remove `document.body.style.overflow` writes from `DevelopmentSplash.tsx`, lock via `html.splash-active` CSS class + `lenis.stop()`/`lenis.start()`, keep `AnimatePresence` mounted through exit fade with `pointer-events-none`, and call `ScrollTrigger.refresh()` on exit completion. |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Smooth scroll engine & GSAP ticker bridge (`ScrollProvider`, `src/lib/gsap.ts`) | Browser / Client | — | Lenis (`window`/`DOM` wheel & RAF) and GSAP `ScrollTrigger` execute exclusively in browser APIs; SSR renders children transparently. |
| Scroll-lock state & pre-paint splash shield (`layout.tsx` inline `<head>` + `DevelopmentSplash`) | Browser / Client | Frontend Server (SSR) | SSR emits the pre-paint `<head>` guard script/CSS and initial dialog shell; client hydration checks `localStorage` and coordinates `splash-active` + `lenis.stop()/start()`. |
| Navbar smooth-scroll navigation (`Navbar.tsx`) | Browser / Client | — | Resolves live `ScrollTrigger.getById(...)` offsets and dispatches `lenis.scrollTo` on user click. |
| Section triggers (`About.tsx`, `Projects.tsx`) | Browser / Client | — | Own their own `gsap.context()` triggers using the single shared `ScrollTrigger` ESM registration. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `lenis` | `1.3.23` (`^1.3.23` in `package.json:17`) | Smooth wheel scrolling, `scrollTo`, `stop()`/`start()`, `virtual-scroll` | Successor to deprecated `@studio-freight/lenis` (`1.0.42`); provides `ScrollToOptions.force`, `lock`, `immediate`, and `onComplete` `[VERIFIED: package.json:17, package-lock.json:7427-7430, node_modules/lenis/dist/lenis.d.ts:79-131]`. |
| `gsap` | `3.15.0` (`^3.15.0` in `package.json:16`) | `ScrollTrigger` ESM plugin (`gsap/ScrollTrigger`), `gsap.context()`, ticker sync | Standard scroll-pinning and trigger registry; single ESM import avoids duplicate plugin singletons `[VERIFIED: package.json:16, node_modules/gsap/types/scroll-trigger.d.ts:884-895]`. |
| `next` / `react` | `16.2.6` / `19.2.4` | App Router layout, client boundaries, React Context | Existing application runtime `[VERIFIED: package.json:19-21]`. |
| `framer-motion` | `12.40.0` (`^12.40.0` in `package.json:15`) | `DevelopmentSplash` `AnimatePresence` entrance/exit fade | Existing splash transition runtime `[VERIFIED: package.json:15, src/components/ui/DevelopmentSplash.tsx:3]`. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `src/lib/gsap.ts` (internal module) | — | Single ESM `ScrollTrigger` registration & export | Imported by `ScrollProvider`, `About`, `Projects`, and `Navbar` instead of calling `gsap.registerPlugin(ScrollTrigger)` in multiple files. |
| `useLiquidGlass` (internal hook) | — | Chromium SVG displacement + Safari/Firefox blur fallback | Already wired to `"Let's Talk"` (`Navbar`) and `"Enter Portfolio"` (`DevelopmentSplash`); keep unchanged in Phase 1 `[VERIFIED: src/hooks/useLiquidGlass.ts:19-41]`. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom `ScrollProvider` Context wrapping `new Lenis(...)` | `lenis/react` (`ReactLenis` + `useLenis`) | `ReactLenis` (`node_modules/lenis/dist/lenis-react.d.ts:7-11`) only exposes `{ lenis, addCallback, removeCallback }`; it does not manage `gsap.ticker` synchronization, `isSplashLocked`, `isReducedMotion`, or `isProgrammaticNavRef` guards needed by Phase 1 & Phase 2. Custom `ScrollProvider` is already established in `src/components/providers/ScrollProvider.tsx` and matches `spike-findings-portfolio`. |
| Manual `lenis.stop()` / `lenis.start()` + `.splash-active` CSS class | `new Lenis({ autoToggle: true })` | `lenis.mjs:513-523, 659-679` shows `autoToggle: true` inspects `getComputedStyle(document.documentElement)['overflow-y']` and writes `html.style.overflow = "clip"` on `stop()` and `removeProperty("overflow")` on `start()`, whereas `layout.tsx:48-50` applies `.splash-active body { overflow: hidden !important; }`. Keeping `autoToggle: false` and driving `lenis.stop()`/`lenis.start()` + `html.splash-active` directly is deterministic and avoids inline style races. |

**Installation (Dependency Removal Only):**
```bash
npm uninstall @studio-freight/lenis
```

**Version Verification:**
- `lenis`: `1.3.23` verified in `package-lock.json:7427-7430` and `node_modules/lenis/package.json:3` (`"version": "1.3.23"`).
- `gsap`: `3.15.0` verified in `package-lock.json:6674-6678` and `node_modules/gsap/package.json:3` (`"version": "3.15.0"`).
- `@studio-freight/lenis`: `1.0.42` verified in `package-lock.json:2820-2825` (`"deprecated": "The '@studio-freight/lenis' package has been renamed to 'lenis'..."`).

## Package Legitimacy Audit

> Phase 1 installs **no** new external packages; it only removes deprecated `@studio-freight/lenis` and standardizes imports on the already-installed `lenis` (`1.3.23`) and `gsap` (`3.15.0`) dependencies.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `lenis` (`1.3.23`) | npm | — (already installed in `package-lock.json:7428`) | — (offline check) | `github.com/darkroomengineering/lenis` `[VERIFIED: node_modules/lenis/package.json:11]` | `SUS` (sandboxed registry check returned `null` signals) | Already installed; authoritatively confirmed via official repo & `node_modules/lenis` |
| `gsap` (`3.15.0`) | npm | — (already installed in `package-lock.json:6675`) | — (offline check) | `github.com/greensock/GSAP` `[VERIFIED: node_modules/gsap/package.json:72]` | `SUS` (sandboxed registry check returned `null` signals) | Already installed; authoritatively confirmed via official repo & `node_modules/gsap` |
| `@studio-freight/lenis` (`1.0.42`) | npm | — (deprecated in `package-lock.json:2824`) | — | — | Deprecated | **UNINSTALL** (`npm uninstall @studio-freight/lenis`) |

*Note:* `gsd-tools query package-legitimacy check --ecosystem npm lenis gsap` returned `SUS` with `reasons: ["unknown-age", "unknown-downloads", "no-repository"]` and `null` signals because outbound npm registry requests do not resolve in this sandbox (`npm view` timed out). Both `lenis` and `gsap` are already locked in `package-lock.json` and confirmed via official documentation `[CITED: github.com/darkroomengineering/lenis]` and `[CITED: gsap.com]`.

## Architecture Patterns

### System Architecture Diagram (Phase 1 Scroll & Splash Lifecycle)

```text
  [Pre-Paint <head> Script (layout.tsx)]
      │ localStorage("devSplashData") missing or > 10m?
      ├── YES ─▶ <html class="splash-active"> ─▶ CSS: html.splash-active, .splash-active body { overflow: hidden !important }
      └── NO  ─▶ normal <html> (no splash lock)
                    │
                    ▼
  [ScrollProvider (client root wrapper)]
      ├── Single ESM: src/lib/gsap.ts ─▶ gsap.registerPlugin(ScrollTrigger) ONCE
      ├── Detects prefers-reduced-motion + checks <html.splash-active>
      ├── Creates new Lenis({ smoothWheel: !isReducedMotion }) (NO normalizeScroll(true))
      ├── Bridges: lenis.on("scroll", ScrollTrigger.update) + gsap.ticker.add(raf) + lagSmoothing(0)
      │
      ├──▶ [DevelopmentSplash (child of ScrollProvider)]
      │       ├── Mount check: updates isSplashLocked via Context
      │       ├── Locked: lenis.stop() (blocks wheel/touch virtual-scroll)
      │       └── Dismiss (Click / Escape):
      │             1. try/catch localStorage.setItem("devSplashData", ...)
      │             2. <html>.classList.remove("splash-active")
      │             3. setSplashLocked(false) ─▶ lenis.start() immediately
      │             4. AnimatePresence exit fade (pointer-events-none)
      │             5. onExitComplete ─▶ lenis.resize() + ScrollTrigger.refresh()
      │
      └──▶ [Navbar.tsx] + [About.tsx ("about-pin")] + [Projects.tsx ("projects-sequence")] + [Contact.tsx]
              └── Click Home / About / Projects / Contact / Let's Talk:
                    1. Set isProgrammaticNavRef.current = true (monotonic navId)
                    2. Kill active GSAP snap tweens: st.getTween(true)?.kill()
                    3. Resolve live target (0 | about-pin.start | projects-horizontal.start / about-pin offset | #contact-section)
                    4. lenis.scrollTo(target, { force: true, lock: true, immediate: isReducedMotion, onComplete })
                    5. onComplete (matching navId): clear isProgrammaticNavRef.current = false
```

### Recommended Project Structure (Phase 1 Scope)

```text
src/
├── lib/
│   └── gsap.ts                          # Single client-guarded gsap.registerPlugin(ScrollTrigger) ESM export
├── app/
│   ├── layout.tsx                       # Pre-hydration splash script, viewport without zoom lock, ScrollProvider wrapping DevelopmentSplash + children
│   └── page.tsx                         # Updated import: @/components/navbar/Navbar
├── components/
│   ├── providers/
│   │   └── ScrollProvider.tsx           # Unified Lenis 1.3.23 Context + ticker bridge + splash lock + reduced-motion + programmatic nav guard
│   ├── navbar/
│   │   └── Navbar.tsx                   # Renamed from navbar.tsx; lenis.scrollTo + ScrollTrigger.getById targets + a11y
│   ├── ui/
│   │   └── DevelopmentSplash.tsx        # Context-driven splash lock, localStorage try/catch, Escape key, dialog ARIA, AnimatePresence onExitComplete
│   ├── about/
│   │   └── About.tsx                    # Uses shared @/lib/gsap, id: "about-pin", dead trigger & duplicate registration removed, snap respects isProgrammaticNavRef
│   └── projects/
│       └── Projects.tsx                 # Uses shared @/lib/gsap (off gsap/dist/ScrollTrigger), id: "projects-sequence", snap respects isProgrammaticNavRef
```

### Pattern 1: Single Client-Guarded GSAP Registration (`src/lib/gsap.ts`)
**What:** Register `ScrollTrigger` once at module scope in a client-only module (`typeof window !== "undefined"`), then import `{ gsap, ScrollTrigger }` from `@/lib/gsap` across `ScrollProvider`, `About`, `Projects`, and `Navbar`.
**When to use:** Always in React 19 / Next.js App Router when parent (`ScrollProvider`) wraps children (`About`, `Projects`) — because React executes **child** `useEffect` callbacks *before* **parent** `useEffect` callbacks! Registering inside `ScrollProvider`'s `useEffect` alone would execute `About` and `Projects` `ScrollTrigger.create()` calls before `registerPlugin` runs.
**Example:**
```typescript
// src/lib/gsap.ts
"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
```
*Source:* Verified ESM export declaration in `node_modules/gsap/types/scroll-trigger.d.ts:884-890` and GSAP ESM docs `[CITED: gsap.com]`.

### Pattern 2: Unified `ScrollProvider` Context with State + Synchronous Ref Guards
**What:** Expose `lenis` via React state (`useState<Lenis | null>(null)`) so consumer hooks re-render once `Lenis` mounts, alongside `isSplashLocked`, `setSplashLocked`, `isReducedMotion`, `isProgrammaticNavRef`, and a `scrollToTarget(target, options)` helper.
**When to use:** Any component needing to read `lenis`, lock/unlock scroll (`DevelopmentSplash`), or perform programmatic navigation (`Navbar`) without racing GSAP `snap` callbacks.
**Example:**
```typescript
// Source pattern verified against node_modules/lenis/dist/lenis.d.ts:79-131, 328-447
"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Lenis, { type ScrollToOptions } from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export interface ScrollContextValue {
  lenis: Lenis | null;
  isSplashLocked: boolean;
  setSplashLocked: (locked: boolean) => void;
  isReducedMotion: boolean;
  isProgrammaticNavRef: React.RefObject<boolean>;
  scrollToTarget: (
    target: number | string | HTMLElement,
    options?: ScrollToOptions,
  ) => void;
}
```
Key implementation details inside `ScrollProvider`:
1. **Initial `isSplashLocked` state:** Initialize `useState(true)` on SSR/mount (or check `typeof document !== "undefined" && document.documentElement.classList.contains("splash-active")` inside `useEffect` immediately after creating `new Lenis(...)`). Checking `document.documentElement.classList.contains("splash-active")` right after `new Lenis(...)` ensures `lenis.stop()` runs synchronously on mount before any wheel input if the pre-paint `<head>` script flagged a splash visit!
2. **No `ScrollTrigger.normalizeScroll(true)`:** Explicitly omit `ScrollTrigger.normalizeScroll(true)` and call `ScrollTrigger.normalizeScroll(false)` in unmount cleanup if ever set, avoiding conflicts with Lenis `VirtualScroll` (`node_modules/lenis/dist/lenis.mjs:283-286`) and mobile touch scrolling `[VERIFIED: .planning/phases/01-scroll-foundation-navigation/01-UI-SPEC.md:106]`.
3. **Ticker & Cleanup:**
   ```typescript
   const lenisInstance = new Lenis({
     duration: 0.85,
     easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
     orientation: "vertical",
     gestureOrientation: "vertical",
     smoothWheel: !isReducedMotion,
   });
   lenisInstance.on("scroll", ScrollTrigger.update);
   const updateRaf = (time: number) => lenisInstance.raf(time * 1000);
   gsap.ticker.add(updateRaf);
   gsap.ticker.lagSmoothing(0);
   ```
   Cleanup removes `updateRaf` from `gsap.ticker`, removes `lenisInstance.off("scroll", ScrollTrigger.update)`, and calls `lenisInstance.destroy()`.
4. **Monotonic `navIdRef` in `scrollToTarget`:**
   ```typescript
   const navId = ++navIdRef.current;
   isProgrammaticNavRef.current = true;
   ScrollTrigger.getAll().forEach((st) => st.getTween(true)?.kill());

   lenisInstance.scrollTo(target, {
     lock: true,
     force: true,
     duration: 1.0,
     immediate: isReducedMotion,
     ...options,
     onComplete: (instance) => {
       if (navId === navIdRef.current) {
         isProgrammaticNavRef.current = false;
       }
       options?.onComplete?.(instance);
     },
   });
   ```
   Using `force: true` is mandatory because `lenis.scrollTo` returns early at `node_modules/lenis/dist/lenis.mjs:720` (`if ((this.isStopped || this.isLocked) && !force) return;`) if a previous `lock: true` scroll is still animating when the user clicks another link.

### Pattern 3: Pin-Safe Navbar Target Resolution (`Navbar.tsx`)
**What:** Resolve section targets dynamically from `ScrollTrigger.getById(...)` first, falling back to DOM selectors cleanly when triggers are absent (e.g., mobile `<768px` or reduced motion in Phase 2).
**When to use:** All `Navbar` links (`Home`, `About`, `Projects`, `Contact`, `Let's Talk`) and brand link (`SACHIN`).
**Target mapping:**
- `home`: `0` (passes `0` to `scrollToTarget(0)` — never `window.scrollTo`).
- `about`: `ScrollTrigger.getById("about-pin")?.start ?? "#about-section"`.
- `projects`:
  ```typescript
  const projectsHorizontal = ScrollTrigger.getById("projects-horizontal");
  if (projectsHorizontal) {
    target = projectsHorizontal.start;
  } else {
    const aboutPin = ScrollTrigger.getById("about-pin");
    if (aboutPin) {
      // Phase 1 pinned overlay: Stage 1 wait is 2 of 6 timeline units (= 2000px of 6000px pin)
      target = aboutPin.start + (aboutPin.end - aboutPin.start) * (2 / 6);
    } else {
      target = document.getElementById("projects-section") ?? "#about-section";
    }
  }
  ```
- `contact` / `Let's Talk`: `"#contact-section"` (note: `#contact-section` sits below `#about-section`'s `pin-spacer` in normal document flow and is never pinned itself, so Lenis computes `(rect.top + this.animatedScroll)` accurately from any scroll position `[VERIFIED: node_modules/lenis/dist/lenis.mjs:751]`).
- Missing target guard (`01-UI-SPEC.md:136`): Before calling `scrollToTarget`, verify numeric targets with `Number.isFinite(target)` and string targets with `document.querySelector(target)` (aborting gracefully without throwing if missing). Note `lenis.mjs:739` logs `console.warn("Lenis: Target not found", target)` if a string selector isn't in the DOM; guarding beforehand keeps the console clean.

### Pattern 4: Race-Free `DevelopmentSplash` Scroll Lock (`SCRL-04`)
**What:** Coordinate `.splash-active` CSS class on `document.documentElement` with `ScrollProvider`'s `isSplashLocked` state (`lenis.stop()` / `lenis.start()`), eliminating all `document.body.style.overflow = "hidden" | "unset"` writes.
**Implementation details:**
1. **`src/app/layout.tsx`:**
   - Render `<DevelopmentSplash />` **inside** `<ScrollProvider>`:
     ```tsx
     <ScrollProvider>
       <DevelopmentSplash />
       {children}
     </ScrollProvider>
     ```
   - Update `<head>` inline `<style>` so both `html` and `body` lock during `.splash-active`:
     ```css
     html.splash-active,
     .splash-active body {
       overflow: hidden !important;
     }
     ```
   - Remove `maximumScale: 1` and `userScalable: false` from `export const viewport` (`src/app/layout.tsx:11-16`).
2. **`src/components/ui/DevelopmentSplash.tsx`:**
   - Wrap both `localStorage.getItem("devSplashData")` and `localStorage.setItem("devSplashData", ...)` in `try/catch` (`01-UI-SPEC.md:96, 123`).
   - On mount check: if returning visitor (`<= 10 minutes`), call `document.documentElement.classList.remove("splash-active")`, `setSplashLocked(false)`, `setIsVisible(false)`, `setHasExited(true)` so `ScrollTrigger.refresh()` isn't blocked and repeat visitors stay unlocked.
   - On first/expired visit: ensure `document.documentElement.classList.add("splash-active")` and `setSplashLocked(true)`.
   - On `handleEnter` (button click OR `Escape` keydown while `isVisible && isInitialized`):
     1. Save `{ timestamp: Date.now() }` in `try { localStorage.setItem(...) } catch {}`.
     2. `document.documentElement.classList.remove("splash-active")`.
     3. `setSplashLocked(false)` (immediately triggers `lenis.start()` in `ScrollProvider`).
     4. `setIsVisible(false)` (starts `AnimatePresence` exit fade while adding `pointer-events-none` to `#critical-splash-shield` so user can scroll/interact immediately).
   - Keep `<AnimatePresence onExitComplete={...}>` mounted until `hasExited` becomes `true` (do NOT short-circuit with `if (!isVisible && isInitialized) return null;` before `<AnimatePresence>`, which currently prevents the `0.8s` exit fade from running!). In `onExitComplete`: set `hasExited(true)` and call `lenis?.resize()` + `ScrollTrigger.refresh()`.
   - Add `role="dialog"`, `aria-modal="true"`, `aria-labelledby="splash-title"`, and `id="splash-title"` on the `<h1>` (`01-UI-SPEC.md:124`).

### Anti-Patterns to Avoid
- **Never compute Navbar targets with `getBoundingClientRect().top + scrollY` on a pinned section:** While `#about-section` is pinned, `rect.top` is `0`, so `rect.top + scrollY` evaluates to the current scroll offset instead of the pin start `[VERIFIED: .agents/skills/spike-findings-portfolio/references/scroll-choreography.md:41]`.
- **Never mix `gsap/ScrollTrigger` and `gsap/dist/ScrollTrigger`:** Importing from `dist/` pulls CJS/UMD code alongside ESM `gsap/ScrollTrigger`, creating split plugin state `[VERIFIED: .planning/codebase/CONCERNS.md:18-21]`.
- **Never call `ScrollTrigger.normalizeScroll(true)` alongside Lenis:** Both intercept native `wheel`/`touch` listeners and cause splash lock races and mobile touch interference `[VERIFIED: .planning/codebase/CONCERNS.md:117-121]`.
- **Never write `document.body.style.overflow = "unset"`:** Inline `style.overflow` collides with `.splash-active` CSS rules and leaves stale inline overrides `[VERIFIED: .planning/phases/01-scroll-foundation-navigation/01-UI-SPEC.md:122]`.
- **Never render `DevelopmentSplash` outside `ScrollProvider`:** Sibling components cannot read `ScrollContext` `[VERIFIED: src/app/layout.tsx:62-63]`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Smooth wheel interpolation & programmatic scroll | Custom `requestAnimationFrame` lerp loop or native `window.scrollTo({ behavior: "smooth" })` | `lenis` (`1.3.23`) `Lenis` + `lenis.scrollTo` | Native `behavior: "smooth"` desyncs from Lenis's `animatedScroll`/`targetScroll` and ignores `lock`, `force`, `immediate`, and `onComplete` `[VERIFIED: node_modules/lenis/dist/lenis.mjs:719-816]`. |
| Pinned scroll coordinate calculation | Manual DOM offset math (`rect.top + scrollY + 2000`) | `ScrollTrigger.getById("about-pin")?.start` / `ScrollTrigger.getById("projects-horizontal")?.start` | ScrollTrigger tracks pin-spacer heights, resize recalculations, and active pin offsets automatically `[VERIFIED: node_modules/gsap/types/scroll-trigger.d.ts:207]`. |
| GSAP responsive/lifecycle cleanup | Manual `ScrollTrigger.getAll().forEach(t => t.kill())` | `gsap.context()` inside `useEffect` return `() => ctx.revert()` | Reverts inline styles, pin spacers, and triggers created by that component without killing sibling triggers `[VERIFIED: GEMINI.md:15, src/components/about/About.tsx:46,155]`. |

**Key insight:** Lenis maintains its own internal `animatedScroll` and `targetScroll` state (`node_modules/lenis/dist/lenis.mjs:466, 602, 751`); bypassing Lenis with native `window.scrollTo` or `scrollIntoView` causes Lenis to overwrite or fight the native scroll position on the next `raf` tick.

## Runtime State Inventory

> Phase 1 renames `src/components/navbar/navbar.tsx` → `src/components/navbar/Navbar.tsx` and uninstalls `@studio-freight/lenis`.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | `localStorage` key `"devSplashData"` storing `{ timestamp }` (`src/app/layout.tsx:27`, `src/components/ui/DevelopmentSplash.tsx:23,68`) | None — key name and 10-minute schema remain identical; wrap reads/writes in `try/catch`. |
| Live service config | None — pure client/Next.js frontend with no external services | None — verified by codebase inspection (`STACK.md:27`). |
| OS-registered state | None — no OS services, cron jobs, or scheduled tasks | None — verified by workspace inspection. |
| Secrets/env vars | None — no `.env*` files or `process.env` reads in `src/` | None — verified in `STACK.md:38-39`. |
| Build artifacts / git case sensitivity | 1. Case-only rename `src/components/navbar/navbar.tsx` → `src/components/navbar/Navbar.tsx` on Windows NTFS.<br>2. Deprecated `@studio-freight/lenis` entry in `package.json:12` & `package-lock.json:2820`.<br>3. `.next/` dev/build cache holding stale module casing. | 1. Use `git mv` (or two-step temp rename) so Git records `Navbar.tsx` case change on Windows.<br>2. Run `npm uninstall @studio-freight/lenis` to update `package.json` & `package-lock.json`.<br>3. Clear `.next` if Turbopack/Webpack caches old `navbar.tsx` import path. |

## Common Pitfalls

### Pitfall 1: Child `useEffect` Runs Before Parent `ScrollProvider` `useEffect`
**What goes wrong:** `About.tsx` and `Projects.tsx` run `ScrollTrigger.create(...)` in their `useEffect` *before* `ScrollProvider` runs its `useEffect`. If `gsap.registerPlugin(ScrollTrigger)` only lived inside `ScrollProvider`'s `useEffect`, child `ScrollTrigger` calls on initial mount would run before plugin registration.
**Why it happens:** React mounts and runs effects bottom-up (children before parents).
**How to avoid:** Register `ScrollTrigger` once at client module evaluation time in `src/lib/gsap.ts` (`if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);`) and import `{ gsap, ScrollTrigger }` from `@/lib/gsap` everywhere.
**Warning signs:** `Invalid property scrollTrigger set to ... Missing plugin? gsap.registerPlugin()` in browser console on initial load.

### Pitfall 2: Active GSAP `snap` Hijacks `Navbar` `lenis.scrollTo` Mid-Flight
**What goes wrong:** Clicking `Projects` or `Contact` from `Hero` (or `Home` from `About`) glides smoothly via `lenis.scrollTo`, crossing `#hero-section` or `#about-section`. GSAP `ScrollTrigger`'s `snap` (`About.tsx:64-69`, `Projects.tsx:45-59`) detects scroll activity and fires a competing snap back to `[0, 1]` or `[0.333, 0.5, ...]`.
**Why it happens:** `lenis.on("scroll", ScrollTrigger.update)` feeds every programmatic frame into ScrollTrigger, which treats it like user scrolling unless guarded.
**How to avoid:** Expose `isProgrammaticNavRef` from `ScrollProvider`, guard `snapTo` functions in `About.tsx` and `Projects.tsx` (`if (isProgrammaticNavRef.current) return value;`), kill active snap tweens (`st.getTween(true)?.kill()`) before `lenis.scrollTo`, and pass `{ force: true, lock: true }` to `lenis.scrollTo`.
**Warning signs:** Clicking `Contact` from `Hero` stalls at `About` or bounces backward mid-scroll.

### Pitfall 3: `DevelopmentSplash` Unmounts `<AnimatePresence>` Before Exit Completes
**What goes wrong:** `DevelopmentSplash.tsx:75` currently returns `null` immediately when `!isVisible && isInitialized`, which unmounts `<AnimatePresence>` synchronously, skipping the `0.8s` fade and preventing an `onExitComplete` callback from firing `ScrollTrigger.refresh()`. Also, if `#critical-splash-shield` keeps pointer events during exit fade, scrolling feels blocked for `0.8s` after clicking `"Enter Portfolio"`.
**Why it happens:** Early `return null` outside `<AnimatePresence>` short-circuits Framer Motion exit lifecycles.
**How to avoid:** Track `hasExited` state, keep `<AnimatePresence onExitComplete={...}>` mounted until `hasExited` is `true`, add `pointer-events-none` when `!isVisible`, unlock `setSplashLocked(false)` immediately on click/Escape, and invoke `ScrollTrigger.refresh()` inside `onExitComplete`.
**Warning signs:** Splash disappears abruptly in 1 frame, or ScrollTrigger offsets stay stale if viewport height changed while hidden.

### Pitfall 4: Windows Case-Insensitive Rename (`navbar.tsx` → `Navbar.tsx`)
**What goes wrong:** On Windows NTFS, renaming `navbar.tsx` to `Navbar.tsx` with plain filesystem tools can leave Git tracking `navbar.tsx` (lowercase), causing Linux/Vercel production builds (`import Navbar from "@/components/navbar/Navbar"`) to fail with module-not-found errors.
**Why it happens:** Windows NTFS preserves case on display but ignores case in path lookups unless Git explicitly moves the index entry.
**How to avoid:** Use `git mv src/components/navbar/navbar.tsx src/components/navbar/Navbar.tsx` (or rename via an intermediate `Navbar.tmp.tsx` name) and verify with `git ls-files src/components/navbar/`.
**Warning signs:** `git status` shows no changes or `src/components/navbar/navbar.tsx` still appears in `git ls-files`.

### Pitfall 5: `About.tsx` Snap & `Navbar` Jump to `About` / `Projects` in Phase 1
**What goes wrong:** In Phase 1, `About.tsx` still uses its existing `onEnter`/`onLeave` callbacks (Phase 2 replaces them with `activeZone` and `pixel-transition`). Notice in `About.tsx:118-138`, scrolling *past* `About` (e.g., jumping from `Hero` to `Contact` via `Navbar`) passes through `about-pin`'s `onLeave` and could trigger `#storm-wipe` during a `Navbar` jump to `Contact`!
**Why it happens:** `lenis.scrollTo("#contact-section")` moves `window.scrollY` continuously through `#about-section` (`start` -> `end`), firing `onLeave`.
**How to avoid:** In Phase 1 `About.tsx`, check `if (isProgrammaticNavRef.current) return;` (or cleanly skip `#storm-wipe` firing during programmatic `Navbar` jumps to `Contact`, resetting `#storm-wipe` if needed) so clicking `Contact` or `Let's Talk` from `Hero`/`About` doesn't flash a stuck `#storm-wipe` overlay! Note: `#storm-wipe` itself remains in `page.tsx` until Phase 2 (`CHOR-05`) removes it.

## Code Examples

Verified patterns from project dependencies and types:

### `ScrollProvider` Lenis + GSAP Bridge (`src/components/providers/ScrollProvider.tsx`)
```typescript
// Verified against node_modules/lenis/dist/lenis.d.ts:79-131, 328-447 and node_modules/gsap/types/scroll-trigger.d.ts
useEffect(() => {
  const instance = new Lenis({
    duration: 0.85,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: "vertical",
    gestureOrientation: "vertical",
    smoothWheel: !isReducedMotion,
  });

  lenisRef.current = instance;

  if (
    isSplashLockedRef.current ||
    document.documentElement.classList.contains("splash-active")
  ) {
    instance.stop();
  }

  setLenis(instance);
  instance.on("scroll", ScrollTrigger.update);

  const updateRaf = (time: number) => {
    instance.raf(time * 1000);
  };

  gsap.ticker.add(updateRaf);
  gsap.ticker.lagSmoothing(0);

  return () => {
    ScrollTrigger.normalizeScroll(false);
    gsap.ticker.remove(updateRaf);
    instance.off("scroll", ScrollTrigger.update);
    instance.destroy();
    lenisRef.current = null;
    setLenis(null);
  };
}, [isReducedMotion]);
```

### `DevelopmentSplash` Context-Synchronized Dismiss (`src/components/ui/DevelopmentSplash.tsx`)
```typescript
const handleEnter = useCallback(() => {
  try {
    localStorage.setItem(
      "devSplashData",
      JSON.stringify({ timestamp: Date.now() }),
    );
  } catch {
    // Restricted storage fallback: dismiss in-memory without throwing
  }
  document.documentElement.classList.remove("splash-active");
  setSplashLocked(false);
  setIsVisible(false);
}, [setSplashLocked]);
```

### `Navbar` Pin-Safe Jump (`src/components/navbar/Navbar.tsx`)
```typescript
const handleScroll = (
  e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  targetId: string,
) => {
  e.preventDefault();

  let target: number | string | HTMLElement | null = null;

  if (targetId === "home") {
    target = 0;
  } else if (targetId === "about") {
    target = ScrollTrigger.getById("about-pin")?.start ?? document.getElementById("about-section");
  } else if (targetId === "projects") {
    const horizontalSt = ScrollTrigger.getById("projects-horizontal");
    if (horizontalSt) {
      target = horizontalSt.start;
    } else {
      const aboutPin = ScrollTrigger.getById("about-pin");
      if (aboutPin) {
        target = aboutPin.start + (aboutPin.end - aboutPin.start) * (2 / 6);
      } else {
        target = document.getElementById("projects-section") ?? document.getElementById("about-section");
      }
    }
  } else if (targetId === "contact") {
    target = document.getElementById("contact-section");
  }

  if (target === null) return;
  scrollToTarget(target);
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `@studio-freight/lenis` (`1.0.42`) | `lenis` (`1.3.23`) | 2024–2025 package rename (`package-lock.json:2824`) | Active bugfixes, `force`/`lock`/`immediate` `scrollTo` options, cleaner TypeScript types. |
| `import ScrollTrigger from "gsap/dist/ScrollTrigger"` | `import { ScrollTrigger } from "gsap/ScrollTrigger"` | GSAP 3 ESM standard | Avoids dual-bundle CJS+ESM `ScrollTrigger` instances in Next.js/Turbopack. |
| `ScrollTrigger.normalizeScroll(true)` + Lenis | Lenis `VirtualScroll` alone (no `normalizeScroll(true)`) | Modern Lenis + GSAP integration | Eliminates double wheel/touch hijacking and mobile touch scroll locks. |

**Deprecated/outdated:**
- `@studio-freight/lenis`: Officially deprecated (`package-lock.json:2824`); replaced by `lenis`.
- `document.body.style.overflow = "unset"` for modal scroll locking alongside CSS class `.splash-active`: Replaced by single-source-of-truth `.splash-active` class + `lenis.stop()/start()`.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Calling `gsap.registerPlugin(ScrollTrigger)` in `src/lib/gsap.ts` before `About` and `Projects` effects mount eliminates registration ordering bugs in Next.js 16 Turbopack/Webpack bundles. | Architecture Patterns — Pattern 1 | Low: if tree-shaking separates chunks, calling `registerPlugin` idempotently in `ScrollProvider` as fallback is harmless, though ESM module singleton guarantees single registration. |
| A2 | `lenis` `1.3.23` (`npm uninstall @studio-freight/lenis`) keeps `npm run build`, `npx tsc --noEmit`, and `npx eslint src` passing without requiring `npm install` of additional types. | Standard Stack / Runtime State | Low: `node_modules/lenis/dist/lenis.d.ts` already ships full TypeScript types verified in this session. |

## Open Questions (RESOLVED)

1. **Behavior of `#storm-wipe` during Phase 1 `Navbar` jump to `Contact`** — **RESOLVED**
   - What we know: `#storm-wipe` removal is scheduled for Phase 2 (`CHOR-05`), while Phase 1 wires `Navbar` `Contact` / `Let's Talk` jumps via `lenis.scrollTo`.
   - Resolution: Guard `About.tsx`'s `onLeave` (and `snapTo`) with `if (isProgrammaticNavRef.current) return;` in `01-02-PLAN.md` Task 2 so `Navbar` jumps to `Contact` never trigger `#storm-wipe` while scrolling past `About` before Phase 2 replaces `#storm-wipe` with `pixel-transition`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js 16 dev/build & `gsd-tools` | ✓ | `v20.20.0` | — |
| npm | Uninstall `@studio-freight/lenis` & scripts | ✓ | `11.15.0` | — |
| TypeScript (`tsc`) | `npx tsc --noEmit` | ✓ | `5.9.3` (via `node_modules`) | — |
| ESLint | `npx eslint src` | ✓ | `9.39.4` (via `node_modules`) | — |
| Google Font `Capriola` | `npm run build` (`AboutSplit`, `AboutResume`, `AboutVideo`) | Network-dependent during `next build` | — | Already cached or requires internet during `next build` |

**Missing dependencies with no fallback:** None.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Static client portfolio with no login or auth tokens |
| V3 Session Management | no | Only non-sensitive `devSplashData` UI dismissal timestamp in `localStorage` |
| V4 Access Control | no | Public single-page portfolio; splash screen is a UI intro gate, not an authorization boundary |
| V5 Input Validation | yes (minimal) | Wrap `localStorage.getItem("devSplashData")` + `JSON.parse` in `try/catch` (`DevelopmentSplash.tsx` and `layout.tsx` inline script) and validate `typeof timestamp === "number" && Number.isFinite(timestamp)`; validate `Navbar` targets before `scrollTo`. |
| V6 Cryptography | no | No encryption, signing, or secrets handled |

### Known Threat Patterns for Next.js 16 Client Scroll & Splash

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Tampered or unavailable `localStorage` (`devSplashData`) | Denial of Service (Client crash / trapped splash) | Wrap both `localStorage.getItem` and `localStorage.setItem` in `try/catch` (`DevelopmentSplash.tsx` and `layout.tsx`); validate parsed `timestamp` is a finite number and allow in-memory dismissal if storage throws (`QuotaExceededError` / Safari private mode). |
| Inline `dangerouslySetInnerHTML` `<script>` in `layout.tsx` | Tampering (CSP / XSS surface) | Keep inline pre-paint script strictly static with zero user/URL input interpolation (`CONCERNS.md:125-129`); do not introduce `location.hash` / query string evaluation into the inline `<script>`. |
| Viewport zoom lock (`userScalable: false`, `maximumScale: 1`) | Usability / Accessibility (WCAG 2.1 SC 1.4.4) | Remove `maximumScale: 1` and `userScalable: false` from `export const viewport` in `src/app/layout.tsx` (`01-UI-SPEC.md:124`). |

## Sources

### Primary (HIGH confidence)
- Installed package types & implementation: `node_modules/lenis/dist/lenis.d.ts`, `node_modules/lenis/dist/lenis.mjs`, `node_modules/lenis/dist/lenis-react.d.ts`, `node_modules/lenis/package.json` (`1.3.23`)
- Installed GSAP types: `node_modules/gsap/types/scroll-trigger.d.ts`, `node_modules/gsap/package.json` (`3.15.0`)
- Official Lenis documentation via WebSearch (`github.com/darkroomengineering/lenis`): `lenis.stop()`, `lenis.start()`, `lenis.scrollTo()` (`force`, `lock`, `immediate`, `onComplete`), `ScrollTrigger.update` + `gsap.ticker` integration
- Official GSAP ScrollTrigger documentation via WebSearch (`gsap.com`): ESM `import { ScrollTrigger } from "gsap/ScrollTrigger"`, `gsap.registerPlugin`, `ScrollTrigger.getById()`, `ScrollTrigger.normalizeScroll()`, `gsap.matchMedia()`
- In-repo files inspected: `package.json`, `package-lock.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/components/providers/ScrollProvider.tsx`, `src/components/navbar/navbar.tsx`, `src/components/ui/DevelopmentSplash.tsx`, `src/components/about/About.tsx`, `src/components/projects/Projects.tsx`, `src/components/about/AboutFloatingMenu.tsx`, `.planning/phases/01-scroll-foundation-navigation/01-UI-SPEC.md`, `.agents/skills/spike-findings-portfolio/`

### Secondary (MEDIUM confidence)
- Spike synthesis & forensic prototypes: `.agents/skills/spike-findings-portfolio/references/scroll-choreography.md` and `sources/001`, `002`, `003`

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified exact versions (`lenis@1.3.23`, `gsap@3.15.0`) and APIs directly in `node_modules` and `package-lock.json`
- Architecture: HIGH — all consumer files read line-by-line and cross-checked with `01-UI-SPEC.md` and spike findings
- Pitfalls: HIGH — root causes directly observed in `layout.tsx` sibling ordering, `DevelopmentSplash.tsx` early return, `About.tsx` dead trigger, `Projects.tsx` `dist/` import, and `navbar.tsx` `getBoundingClientRect().top` while pinned

**Research date:** 2026-11-30
**Valid until:** 2026-12-30 (stable libraries `lenis@1.3.23` and `gsap@3.15.0`)
