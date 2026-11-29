---
last_mapped_commit: 141cdbe515c976d39f25ba04c8c914a28bba281d
last_mapped_at: 2026-11-29
---
# Testing Patterns

**Analysis Date:** 2026-11-29

## Test Framework

**Runner:**
- Not configured (no test runner dependency or config such as Jest, Vitest, Playwright, or Cypress is installed in `package.json`).

**Assertion Library:**
- Not configured.

**Run Commands:**
```bash
npx eslint src         # Run ESLint on application source (passes with 0 errors/warnings)
npm run lint           # Runs `eslint` repo-wide (currently also scans `.agents/**`)
npx tsc --noEmit       # Run TypeScript strict type-checking (passes with exit code 0)
npm run build          # Verify production Next.js build
```

## Test File Organization

**Location:**
- No test files (`*.test.*`, `*.spec.*`, or `__tests__/`) currently exist in the repository.

**Naming:**
- Not established. When adding tests, co-locate unit/hook tests next to source files (`<module>.test.ts` / `<Component>.test.tsx`) or place browser E2E specs in a root `tests/` directory, and ensure `tsconfig.json` and `eslint.config.mjs` include the chosen test setup cleanly.

**Structure:**
```text
src/                   # Application source only; no test directories present
```

## Test Structure

**Suite Organization:**
- Not applicable (no existing test suites in the codebase).

**Patterns:**
- Automated verification currently relies on ESLint (`eslint-config-next/core-web-vitals` + `eslint-config-next/typescript` in `eslint.config.mjs`) and strict TypeScript compilation (`"strict": true` in `tsconfig.json`).

## Mocking

**Framework:**
- Not configured.

**Patterns:**
- Not applicable (no test mocks exist). If introducing unit/component tests, the following browser and animation boundaries in `src/` will require jsdom shims or explicit mocks:
  - **Canvas, SVG, and `ResizeObserver` APIs** in `src/hooks/useLiquidGlass.ts` (`navigator.userAgent`, `CSS.supports`, `HTMLCanvasElement.prototype.getContext`, `ctx.getImageData`, `ResizeObserver`, `requestAnimationFrame`, `window.getComputedStyle`).
  - **Window pointer/media listeners and timers** in `src/hooks/useMousePosition.ts`, `src/components/hero/character/hooks/useBlink.ts`, and `src/components/hero/character/hooks/useEyeTracking.ts` (`window.matchMedia`, `performance.now`, `window.setTimeout`, `window.setInterval`, `requestAnimationFrame`).
  - **GSAP ScrollTrigger & Lenis smooth scroll** in `src/components/about/About.tsx`, `src/components/about/animations/aboutAnimations.ts`, `src/components/projects/Projects.tsx`, and `src/components/providers/ScrollProvider.tsx` (which query global DOM selectors `#hero-section`, `#about-section`, `#storm-wipe`, `#about-floating-menu`).
  - **`localStorage` and root class toggling** in `src/components/ui/DevelopmentSplash.tsx` and `src/app/layout.tsx` (`devSplashData` storage key, `document.documentElement.classList`).
  - **Particle engine and SVGR components** in `src/components/hero/HeroParticles.tsx` (`@tsparticles/react` async `initParticlesEngine`) and `src/components/hero/clouds/HeroClouds.tsx` / `src/components/hero/clouds/BackgroundClouds.tsx` (`*.svg` module mocks configured via `@svgr/webpack` in `next.config.ts`).

**What to Mock:**
- External browser graphics/animation engines (`gsap`, `gsap/ScrollTrigger`, `@studio-freight/lenis`, `@tsparticles/react`) and unavailable jsdom primitives (`ResizeObserver`, `matchMedia`, canvas 2D context) when writing unit tests.

**What NOT to Mock:**
- Pure config/state mapping logic such as `characterExpressions` in `src/components/hero/character/CharacterExpressions.ts` and `characterMotionConfig` in `src/components/hero/character/config/motion.ts`.

## Fixtures and Factories

**Test Data:**
- Not detected. Production components currently inline static data arrays directly inside component modules (`navItems` in `src/components/navbar/navbar.tsx`, `menuItems` in `src/components/about/AboutFloatingMenu.tsx`, `skills` and `fullSkillsList` in `src/components/about/ui/AboutResume.tsx`, `characterExpressions` in `src/components/hero/character/CharacterExpressions.ts`).

**Location:**
- Not applicable.

## Coverage

**Requirements:**
- None enforced (no coverage tool or threshold is configured).

**View Coverage:**
- Not configured.

## Test Types

**Unit Tests:**
- Not used. Target candidates for initial unit tests are pure expression/motion configs (`src/components/hero/character/CharacterExpressions.ts`), eye-tracking clamp/dead-zone logic (`src/components/hero/character/hooks/useEyeTracking.ts`), blink scheduling (`src/components/hero/character/hooks/useBlink.ts`), and `useLiquidGlass` fallback/support detection (`src/hooks/useLiquidGlass.ts`).

**Integration Tests:**
- Not used. Target candidates include `About` personality tab transitions (`src/components/about/About.tsx`, `src/components/about/AboutFloatingMenu.tsx`), `DevelopmentSplash` 10-minute `localStorage` suppression (`src/components/ui/DevelopmentSplash.tsx`), and `Contact` form submission state (`src/components/contact/Contact.tsx`).

**E2E Tests:**
- Not used. Scroll pinning, ScrollTrigger snapping, `#storm-wipe` transition timing, and liquid-glass `backdrop-filter` rendering across Chromium/Firefox/Safari require real-browser E2E tests (e.g., Playwright) because jsdom cannot evaluate GSAP ScrollTrigger scroll physics or SVG `feDisplacementMap` rendering.

## Common Patterns

**Async Testing:**
- Not applicable (no test suite present). Components with async or timer-driven flows use `setTimeout`/`setInterval` (`src/components/hero/character/hooks/useBlink.ts`, `src/components/about/AboutFloatingMenu.tsx`, `src/components/contact/Contact.tsx`) and promise initialization (`initParticlesEngine` in `src/components/hero/HeroParticles.tsx`).

**Error Testing:**
- Not applicable (no test suite present). Defensive `try/catch` fallbacks exist in `isSupportedBrowser()` (`src/hooks/useLiquidGlass.ts`) and `DevelopmentSplash` (`src/components/ui/DevelopmentSplash.tsx`) for malformed `localStorage` JSON or canvas read restrictions.

---

*Testing analysis: 2026-11-29*
