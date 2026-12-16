# Phase 1: Scroll Foundation & Navigation - Pattern Map

**Mapped:** 2026-11-30
**Files analyzed:** 8
**Analogs found:** 8 / 8 (with 1 new sub-pattern noted under No Analog Found)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/lib/gsap.ts` | utility | event-driven | `src/components/about/About.tsx` (registration guard) + `src/hooks/useLiquidGlass.ts` (module singleton & SSR guard) | role-match |
| `src/components/providers/ScrollProvider.tsx` | provider | event-driven | `src/components/providers/ScrollProvider.tsx` + `src/components/hero/character/hooks/useCharacterMotion.ts` | exact (shell) / partial (Context API is new) |
| `src/app/layout.tsx` | config | request-response | `src/app/layout.tsx` | exact |
| `src/components/ui/DevelopmentSplash.tsx` | component | event-driven | `src/components/ui/DevelopmentSplash.tsx` + `src/components/about/About.tsx` | exact |
| `src/components/navbar/Navbar.tsx` | component | event-driven | `src/components/navbar/navbar.tsx` + `src/components/about/AboutFloatingMenu.tsx` | exact |
| `src/app/page.tsx` | component | request-response | `src/app/page.tsx` | exact |
| `src/components/about/About.tsx` | component | event-driven | `src/components/about/About.tsx` | exact |
| `src/components/projects/Projects.tsx` | component | event-driven | `src/components/projects/Projects.tsx` | exact |

## Pattern Assignments

### `src/lib/gsap.ts` (utility, event-driven)

**Analogs:** `src/components/about/About.tsx` (lines 1-6, 20, 44-50), `src/hooks/useLiquidGlass.ts` (lines 1-24), `src/components/about/animations/aboutAnimations.ts` (lines 1-8)

**Imports & `"use client"` directive** (`src/components/about/About.tsx` lines 1-6):
```typescript
// src/components/about/about.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
```
Copy the ESM `"gsap/ScrollTrigger"` import (replacing `"gsap/dist/ScrollTrigger"` in `Projects.tsx`) and named exports convention (`CONVENTIONS.md` lines 137-140 — no barrel `index.ts` files; export `{ gsap, ScrollTrigger }` directly).

**Browser/SSR guard & module-level singleton** (`src/hooks/useLiquidGlass.ts` lines 16-24, `src/components/about/About.tsx` lines 20, 47-50):
```typescript
// src/hooks/useLiquidGlass.ts lines 16-24
let svgDefs: SVGDefsElement | null = null;
let uid = 0;

function isSupportedBrowser(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
```
```typescript
// src/components/about/About.tsx lines 47-50 (to be hoisted to module scope in src/lib/gsap.ts)
if (!isScrollTriggerRegistered) {
  gsap.registerPlugin(ScrollTrigger);
  isScrollTriggerRegistered = true;
}
```
Combine these into a single client-guarded module initialization (`if (typeof window !== "undefined") { gsap.registerPlugin(ScrollTrigger); }`) so `ScrollTrigger` registers once before child `useEffect` hooks run.

---

### `src/components/providers/ScrollProvider.tsx` (provider, event-driven)

**Analogs:** `src/components/providers/ScrollProvider.tsx` (lines 1-47), `src/components/hero/character/hooks/useCharacterMotion.ts` (lines 1-27), `src/hooks/useLiquidGlass.ts` (lines 1-5, 21-24)

**Imports & existing Lenis/GSAP ticker bridge** (`src/components/providers/ScrollProvider.tsx` lines 1-47):
```typescript
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";

export default function ScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // 1. Register the ScrollTrigger plugin with GSAP
    gsap.registerPlugin(ScrollTrigger);

    // Optional: Normalize scroll behavior across devices
    ScrollTrigger.normalizeScroll(true);

    // 2. Initialize Lenis smooth scrolling
    const lenis = new Lenis({
      duration: 0.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    // 3. Connect Lenis to GSAP's ticker
    lenis.on("scroll", ScrollTrigger.update);

    const updateRaf = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateRaf);

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(updateRaf);
    };
  }, []);

  return <>{children}</>;
}
```
Migration deltas from existing code:
- Replace `gsap` + `ScrollTrigger` + `gsap.registerPlugin(ScrollTrigger)` with `import { gsap, ScrollTrigger } from "@/lib/gsap";`.
- Replace `import Lenis from "@studio-freight/lenis"` with `import Lenis, { type ScrollToOptions } from "lenis";`.
- Remove `ScrollTrigger.normalizeScroll(true)` (line 16) and call `ScrollTrigger.normalizeScroll(false)` + `lenisInstance.off("scroll", ScrollTrigger.update)` in cleanup (lines 40-43).
- Expose `lenis` in `useState` alongside `lenisRef`, `isSplashLocked`, `setSplashLocked`, `isReducedMotion`, `isProgrammaticNavRef`, and `scrollToTarget`.

**Reduced-motion detection pattern** (`src/components/hero/character/hooks/useCharacterMotion.ts` lines 1-14, `src/components/hero/character/hooks/useEyeTracking.ts` lines 23-25):
```typescript
// src/components/hero/character/hooks/useCharacterMotion.ts lines 1-14
"use client";

import { useMemo } from "react";
import { useReducedMotion } from "framer-motion";
...
export function useCharacterMotion() {
  const prefersReducedMotion = useReducedMotion();
```
```typescript
// src/components/hero/character/hooks/useEyeTracking.ts lines 23-25
function isCoarsePointer() {
  return window.matchMedia("(hover: none), (pointer: coarse)").matches;
}
```
Either `useReducedMotion()` from `framer-motion` (coerced with `Boolean(...)`) or a `window.matchMedia("(prefers-reduced-motion: reduce)")` listener guarded with `typeof window === "undefined"` fits codebase conventions; `useReducedMotion()` avoids duplicating media-query boilerplate while keeping `smoothWheel: !isReducedMotion` and `immediate: isReducedMotion` reactive.

**Typed options/context interface pattern** (`src/hooks/useLiquidGlass.ts` lines 5-14):
```typescript
export interface LiquidGlassOptions {
  scale?: number;
  ...
}
```
Export `ScrollContextValue` as a PascalCase `interface` and a named consumer hook (`useScrollContext` / `useLenis`) alongside `export default function ScrollProvider`.

---

### `src/app/layout.tsx` (config, request-response)

**Analog:** `src/app/layout.tsx` (lines 1-69)

**Imports, viewport export, and pre-paint splash script** (`src/app/layout.tsx` lines 1-69):
```typescript
import type { Metadata } from "next";
import "./globals.css";
import ScrollProvider from "@/components/providers/ScrollProvider";
import DevelopmentSplash from "@/components/ui/DevelopmentSplash";

export const metadata: Metadata = {
  title: "Sachin Prasad",
  description: "Sachin's Portfolio",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};
```
```tsx
// Lines 44-67
        <style
          dangerouslySetInnerHTML={{
            __html: `
              /* This CSS runs instantly before the page is even parsed */
              .splash-active body {
                overflow: hidden !important;
              }
              .splash-active #critical-splash-shield {
                display: flex !important;
                background: #111827 !important;
                visibility: visible !important;
                opacity: 1 !important;
              }
            `,
          }}
        />
      </head>
      <body>
        <DevelopmentSplash />
        <ScrollProvider>
          {children}
        </ScrollProvider>
      </body>
```
Exact changes on existing file:
- Remove `maximumScale: 1` and `userScalable: false` from `viewport` (lines 14-15) for WCAG zoom accessibility (`01-UI-SPEC.md` line 124).
- Extend `.splash-active body` selector in `<style>` (line 48) to `html.splash-active, .splash-active body` so both `<html>` and `<body>` lock cleanly without inline `style.overflow`.
- Validate `typeof timestamp === "number" && Number.isFinite(timestamp)` in the pre-paint `<script>` (lines 31-32) inside the existing `try/catch`.
- Move `<DevelopmentSplash />` (line 62) inside `<ScrollProvider>...</ScrollProvider>` (lines 63-65) so `DevelopmentSplash` can consume `ScrollProvider` Context.

---

### `src/components/ui/DevelopmentSplash.tsx` (component, event-driven)

**Analogs:** `src/components/ui/DevelopmentSplash.tsx` (lines 1-123), `src/components/about/About.tsx` (lines 25-28, 160-194), `src/components/about/AboutFloatingMenu.tsx` (lines 33-40)

**Liquid-glass CTA ref & localStorage/splash lifecycle** (`src/components/ui/DevelopmentSplash.tsx` lines 7-76):
```typescript
export default function DevelopmentSplash() {
  const buttonRef = useLiquidGlass({
    scale: -80, // balanced displacement scale
    chroma: 4, // subtle chromatic aberration
    border: 0.1, // edge refraction boundary
    blur: 3, // background blur
    saturate: 1.5, // saturation boost
    fallbackBlur: 8, // fallback blur
  }) as React.RefObject<HTMLButtonElement>;

  // Start as true so it's part of the initial HTML/Server-side render
  const [isVisible, setIsVisible] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const checkVisit = () => {
      const visitData = localStorage.getItem("devSplashData");
      const TEN_MINUTES = 10 * 60 * 1000;
      let shouldShow = false;
      ...
```
```typescript
// Lines 50-76 (existing scroll lock & early return to replace)
  // Handle Scroll Lock
  useEffect(() => {
    // Only lock scroll if it's actually visible AND we've finished checking localStorage
    if (isVisible && isInitialized) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isVisible, isInitialized]);

  const handleEnter = () => {
    const visitData = {
      timestamp: new Date().getTime(),
    };
    localStorage.setItem("devSplashData", JSON.stringify(visitData));
    setIsVisible(false);
    // Remove the class so the site becomes visible and scrollable
    document.documentElement.classList.remove("splash-active");
  };

  // If we've checked and it shouldn't be visible, don't render anything
  if (!isVisible && isInitialized) return null;
```
**Key refactor targets & patterns to copy:**
- Keep `useLiquidGlass` ref typing (`as React.RefObject<HTMLButtonElement>`) untouched.
- Wrap **both** `localStorage.getItem("devSplashData")` (line 23) and `localStorage.setItem("devSplashData", ...)` (line 68) in `try { ... } catch { ... }` (mirroring `src/app/layout.tsx` lines 26-39) and check `typeof timestamp === "number" && Number.isFinite(timestamp)`.
- Replace `document.body.style.overflow = "hidden" | "unset"` (lines 51-62) with `ScrollProvider` context (`setSplashLocked(true/false)`) + `document.documentElement.classList.toggle("splash-active", ...)`.
- Replace early `if (!isVisible && isInitialized) return null;` (line 75) with a two-state lifecycle (`isVisible` + `hasExited`, analogous to `activePersonality` + `renderedPersonality` in `src/components/about/About.tsx` lines 23-26) so `<AnimatePresence onExitComplete={...}>` stays mounted during the `0.8s` exit fade, applies `pointer-events-none` when `!isVisible`, and calls `lenis?.resize()` + `ScrollTrigger.refresh()` in `onExitComplete`.
- **Keyboard Escape listener pattern** (`src/hooks/useMousePosition.ts` lines 11-26):
  ```typescript
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { ... };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [...]);
  ```
- **Dialog ARIA & accessible button target** (`src/components/ui/DevelopmentSplash.tsx` lines 80-112): add `role="dialog"`, `aria-modal="true"`, `aria-labelledby="splash-title"`, `id="splash-title"` on `<h1>`, and `min-h-[44px]` on the CTA button (`01-UI-SPEC.md` lines 54, 124).

---

### `src/components/navbar/Navbar.tsx` (component, event-driven)

**Analogs:** `src/components/navbar/navbar.tsx` (lines 1-101), `src/components/about/AboutFloatingMenu.tsx` (lines 33-40, 80-115)

**Imports, `navItems` config, `useLiquidGlass` CTA ref, and JSX layout** (`src/components/navbar/navbar.tsx` lines 1-101):
```typescript
// src/components/navbar/navbar.tsx
"use client";

import Link from "next/link";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";

const navItems = [
  { label: "Home", href: "#", targetId: "home" },
  { label: "About", href: "#about", targetId: "about" },
  { label: "Projects", href: "#projects", targetId: "projects" },
  { label: "Contact", href: "#contact", targetId: "contact" },
];

export default function Navbar() {
  const buttonRef = useLiquidGlass({
    scale: -80,       // moderate displacement scale for a small button
    chroma: 4,        // subtle chromatic aberration
    border: 0.1,      // 10% edge refraction boundary
    blur: 3,          // background blur
    saturate: 1.5,    // saturation boost
    fallbackBlur: 8,  // fallback blur for unsupported browsers
  }) as React.RefObject<HTMLButtonElement>;
```
```tsx
// Lines 59-100 (preserving visual layout while upgrading targets & a11y)
  return (
    <header className="fixed top-0 left-0 z-[999] w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-black tracking-tight text-white"
        >
          SACHIN
        </Link>

        {/* Nav */}
        <nav className="hidden items-center gap-10 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={(e) => handleScroll(e, item.targetId)}
              className="text-sm font-medium text-white/80 transition hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <button
          ref={buttonRef}
          onClick={() => {
            const contactSection = document.getElementById("contact-section");
            if (contactSection) {
              contactSection.scrollIntoView({ behavior: "smooth" });
            }
          }}
          className="rounded-full border border-white/10 bg-gradient-to-b from-white/10 to-white/5 px-6 py-2 text-sm font-semibold text-white shadow-[0_4px_24px_rgba(0,0,0,0.25),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-4px_10px_rgba(255,255,255,0.05),inset_0_0_0_1px_rgba(255,255,255,0.12)] transition duration-300 hover:scale-105 hover:from-white/15 hover:to-white/10 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        >
          Let&apos;s Talk
        </button>
      </div>
    </header>
  );
```
**Migration deltas:**
- Rename file with `git mv src/components/navbar/navbar.tsx src/components/navbar/Navbar.tsx` (update top-of-file comment to `// src/components/navbar/Navbar.tsx`).
- Replace `window.scrollTo` / `scrollIntoView` / `rect.top + scrollTop + 2000` (lines 28-56, 88-93) with `ScrollTrigger.getById(...)` from `@/lib/gsap` + `scrollToTarget(...)` from `ScrollProvider` (including clicking `"SACHIN"` -> `"home"` and `"Let's Talk"` -> `"contact"`).
- Add `aria-label="Primary navigation"` on `<nav>`, `min-h-[44px]` (`inline-flex items-center`) + `focus-visible:ring-2 focus-visible:ring-white/50` on logo link, nav links, and CTA button (`01-UI-SPEC.md` lines 54, 84, 116).

---

### `src/app/page.tsx` (component, request-response)

**Analog:** `src/app/page.tsx` (lines 1-22)

**Imports & section composition** (`src/app/page.tsx` lines 1-22):
```tsx
// src/app/page.tsx
import Navbar from "@/components/navbar/navbar";
import Hero from "@/components/hero/Hero";
import About from "@/components/about/About";
import Project from "@/components/projects/Projects";
import Contact from "@/components/contact/Contact";

export default function Home() {
  return (
    <main className="relative">
      <div
        id="storm-wipe"
        className="pointer-events-none fixed top-0 right-0 z-[100] h-[50px] w-[50px] origin-top-right scale-0 rounded-bl-full bg-blue-600 opacity-0 transition-none"
      />
      <Navbar />
      <Hero />
      <About />
      <Project />
      <Contact />
    </main>
  );
}
```
Only update line 2 (`@/components/navbar/navbar` -> `@/components/navbar/Navbar`); keep `#storm-wipe`, `Hero`, `About`, `Project`, and `Contact` intact for Phase 2.

---

### `src/components/about/About.tsx` (component, event-driven)

**Analog:** `src/components/about/About.tsx` (lines 1-20, 43-157)

**Imports, `gsap.context()` lifecycle, and ScrollTrigger definitions** (`src/components/about/About.tsx` lines 4-6, 20, 43-78, 118-157):
```typescript
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
...
let isScrollTriggerRegistered = false;
```
```typescript
  useEffect(() => {
    if (typeof window === "undefined") return;

    const context = gsap.context(() => {
      if (!isScrollTriggerRegistered) {
        gsap.registerPlugin(ScrollTrigger);
        isScrollTriggerRegistered = true;
      }

      if (!sectionRef.current) return;
      ...
      // 1. Snapping between Hero and About
      ScrollTrigger.create({
        trigger: "#hero-section",
        start: "top top",
        end: "bottom top",
        snap: {
          snapTo: [0, 1],
          duration: { min: 0.5, max: 0.8 },
          delay: 0.1,
          ease: "power1.inOut",
        },
      });

      // 2. Main About Interaction & Pinning
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "+=6000", 
        pin: true,
        ...
      });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
      });
    }, sectionRef);

    return () => {
      activeTimelineRef.current?.kill();
      context.revert();
    };
  }, []);
```
**Migration deltas:**
- Replace `gsap` + `ScrollTrigger` + `isScrollTriggerRegistered` with `import { gsap, ScrollTrigger } from "@/lib/gsap";`.
- Remove the dead no-op trigger (lines 146-150: `start: "top bottom", end: "bottom top"`).
- Add `id: "about-pin"` to the main pin `ScrollTrigger` (line 73).
- Consume `isProgrammaticNavRef` from `ScrollProvider`:
  - Replace `snapTo: [0, 1]` on `#hero-section` trigger (line 65) with a function checking `if (isProgrammaticNavRef.current) return value;` before snapping to `[0, 1]`.
  - Guard `onLeave` (`#storm-wipe` lines 118-138) with `if (isProgrammaticNavRef.current) return;` so `Navbar` jumps to `Contact` do not leave `#storm-wipe` covering the viewport.

---

### `src/components/projects/Projects.tsx` (component, event-driven)

**Analog:** `src/components/projects/Projects.tsx` (lines 1-65, 119-123)

**Imports, `gsap.context()` lifecycle, and timeline `ScrollTrigger` config** (`src/components/projects/Projects.tsx` lines 4-6, 20-62, 119-122):
```typescript
import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/dist/ScrollTrigger";
...
  useEffect(() => {
    // Register ScrollTrigger if not already done globally
    gsap.registerPlugin(ScrollTrigger);

    // Use gsap.context for safe React cleanup
    const ctx = gsap.context(() => {
      ...
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#about-section", // Target the About section trigger
          start: "top top",
          pin: false, // About component handles the pin
          scrub: 1,
          // Match the About section end (6000px)
          end: "+=6000", 
          snap: {
            snapTo: (value) => {
              if (value < 0.333) {
                return value; // Keep smooth scrolling for About section tabs
              }
              // Snapping thresholds: 0.333 (About ends), 0.5 (Panel 1 active), 0.667 (Panel 2 active), 0.833 (Panel 3 active), 1.0 (Fade out ends)
              const points = [0.333, 0.5, 0.667, 0.833, 1.0];
              return points.reduce((prev, curr) => 
                Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev
              );
            },
            duration: { min: 0.25, max: 0.5 },
            delay: 0.05,
            ease: "power2.out",
          }
        },
      });
      ...
    }, sectionRef);

    return () => ctx.revert(); // Cleanup on unmount
  }, []);
```
**Migration deltas:**
- Replace `gsap` + `gsap/dist/ScrollTrigger` + `gsap.registerPlugin(ScrollTrigger)` (lines 5-6, 22) with `import { gsap, ScrollTrigger } from "@/lib/gsap";`.
- Add `id: "projects-sequence"` to `scrollTrigger` (lines 38-60).
- Guard `snapTo` (lines 46-55) with `if (isProgrammaticNavRef.current || value < 0.333) return value;` using `isProgrammaticNavRef` from `ScrollProvider`.

---

## Shared Patterns

### 1. Single ESM GSAP Registration & `gsap.context()` Cleanup
**Source:** `src/components/about/About.tsx` (lines 44-52, 153-156) & `src/components/projects/Projects.tsx` (lines 25, 121) -> centralized in `src/lib/gsap.ts`
**Apply to:** `src/lib/gsap.ts`, `src/components/providers/ScrollProvider.tsx`, `src/components/navbar/Navbar.tsx`, `src/components/ui/DevelopmentSplash.tsx`, `src/components/about/About.tsx`, `src/components/projects/Projects.tsx`
```typescript
// Always import from "@/lib/gsap" (never "gsap/dist/ScrollTrigger" and never call gsap.registerPlugin in components)
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Always wrap component triggers in gsap.context() and revert on unmount
useEffect(() => {
  if (typeof window === "undefined") return;
  const ctx = gsap.context(() => {
    // ScrollTrigger.create / gsap.timeline({ scrollTrigger: { ... } })
  }, sectionRef);
  return () => ctx.revert();
}, []);
```

### 2. Browser Global & `localStorage` `try/catch` Guards
**Source:** `src/app/layout.tsx` (lines 26-39) & `src/hooks/useLiquidGlass.ts` (lines 21-41)
**Apply to:** `src/lib/gsap.ts`, `src/components/providers/ScrollProvider.tsx`, `src/components/ui/DevelopmentSplash.tsx`, `src/app/layout.tsx`
```typescript
// Browser global guard
if (typeof window === "undefined") return;

// Storage guard (fail-safe in restricted/private browsing)
try {
  const raw = localStorage.getItem("devSplashData");
  if (raw) {
    const { timestamp } = JSON.parse(raw);
    if (typeof timestamp === "number" && Number.isFinite(timestamp)) { ... }
  }
} catch {
  // Fallback safely without throwing
}
```

### 3. `useLiquidGlass` Pill Button Hook & Glass Styling
**Source:** `src/components/navbar/navbar.tsx` (lines 15-22, 86-97) & `src/components/ui/DevelopmentSplash.tsx` (lines 8-15, 104-112)
**Apply to:** `src/components/navbar/Navbar.tsx`, `src/components/ui/DevelopmentSplash.tsx`
```typescript
const buttonRef = useLiquidGlass({
  scale: -80,
  chroma: 4,
  border: 0.1,
  blur: 3,
  saturate: 1.5,
  fallbackBlur: 8,
}) as React.RefObject<HTMLButtonElement>;
```
Keep existing `useLiquidGlass` options and Chromium/Safari/Firefox fallback behavior untouched.

### 4. Effect Cleanup (Listeners, Ticker, Instances)
**Source:** `src/hooks/useMousePosition.ts` (lines 19-25) & `src/components/providers/ScrollProvider.tsx` (lines 30-43)
**Apply to:** `src/components/providers/ScrollProvider.tsx`, `src/components/ui/DevelopmentSplash.tsx`
```typescript
return () => {
  ScrollTrigger.normalizeScroll(false);
  gsap.ticker.remove(updateRaf);
  lenisInstance.off("scroll", ScrollTrigger.update);
  lenisInstance.destroy();
};
```

## No Analog Found

No files are completely without an analog; however, one **sub-pattern** inside `ScrollProvider.tsx` has no prior instance in `src/` (confirmed via repo-wide search of `src/`):

| Sub-Pattern / File | Role | Data Flow | Reason & Planner Source |
|--------------------|------|-----------|-------------------------|
| React Context (`createContext` / `useContext` + `useScrollContext` hook) in `src/components/providers/ScrollProvider.tsx` | provider | event-driven | `ScrollProvider.tsx` previously rendered `<>{children}</>` without a Context Provider, and no other `createContext`/`useContext` exists in `src/`. Planner should use `01-RESEARCH.md` Pattern 2 (`ScrollContextValue` interface, `useState<Lenis \| null>`, `isProgrammaticNavRef` + monotonic `navIdRef`, `scrollToTarget` with `{ force: true, lock: true, immediate: isReducedMotion }`). |

## Metadata

**Analog search scope:** `src/` (`src/app/`, `src/components/providers/`, `src/components/navbar/`, `src/components/ui/`, `src/components/about/`, `src/components/projects/`, `src/components/hero/`, `src/components/contact/`, `src/hooks/`), verified against `git ls-files src/ package.json`
**Files scanned:** 12 source files read/verified (all git-tracked)
**Pattern extraction date:** 2026-11-30
