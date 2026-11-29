---
last_mapped_commit: 141cdbe515c976d39f25ba04c8c914a28bba281d
last_mapped_at: 2026-11-29
---
# Coding Conventions

**Analysis Date:** 2026-11-29

## Naming Patterns

**Files:**
- React components use `PascalCase.tsx` (`src/components/hero/Hero.tsx`, `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutSplit.tsx`, `src/components/projects/Project1.tsx`, `src/components/ui/DevelopmentSplash.tsx`). Exception: `src/components/navbar/navbar.tsx` uses lowercase.
- Next.js App Router conventions use lowercase (`src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`).
- Custom React hooks use `camelCase.ts` prefixed with `use` (`src/hooks/useLiquidGlass.ts`, `src/hooks/useMousePosition.ts`, `src/components/hero/character/hooks/useBlink.ts`, `src/components/hero/character/hooks/useCharacterMotion.ts`, `src/components/hero/character/hooks/useEyeTracking.ts`).
- Feature animation and config modules use `camelCase.ts` (`src/components/about/animations/aboutAnimations.ts`, `src/components/hero/character/config/motion.ts`) or `PascalCase.ts` for data maps (`src/components/hero/character/CharacterExpressions.ts`).
- Type definition modules use `<feature>.types.ts` (`src/components/about/types/about.types.ts`), `types.ts` (`src/components/hero/character/types.ts`), or `*.d.ts` (`src/types/svg.d.ts`).
- Static image and SVG assets use `kebab-case` (`src/assets/about-avatar.png`, `src/assets/about-back-clouds.svg`, `src/components/hero/clouds/svg/hero-clouds.svg`, `src/components/hero/character/svg/character-master.svg`).

**Functions:**
- Use `PascalCase` for React components (`export default function About()` in `src/components/about/About.tsx`, `export function HeroLeftContent()` in `src/components/hero/HeroContent.tsx`).
- Use `camelCase` with a `use` prefix for hooks (`useLiquidGlass` in `src/hooks/useLiquidGlass.ts`, `useEyeTracking` in `src/components/hero/character/hooks/useEyeTracking.ts`).
- Use `camelCase` with verb prefixes (`is*`, `ensure*`, `make*`, `build*`, `resolve*`, `play*`, `sync*`) for internal helpers and animation builders (`isSupportedBrowser`, `ensureDefs`, `makeMap`, `buildFilter` in `src/hooks/useLiquidGlass.ts`; `playSplitEntry`, `playResumeEntry` in `src/components/about/animations/aboutAnimations.ts`; `resolveHoverExpression` in `src/components/hero/character/Character.tsx`).
- Prefix event callbacks with `handle` (`handleScroll` in `src/components/navbar/navbar.tsx`, `handleEnter` in `src/components/ui/DevelopmentSplash.tsx`, `handleMouseEnter` and `handleMouseLeave` in `src/components/about/ui/AboutResume.tsx`).

**Variables:**
- Use `camelCase` for local state, refs, and derived values (`activePersonality`, `renderedPersonality` in `src/components/about/About.tsx`).
- Suffix React refs with `Ref` (`sectionRef`, `activeTimelineRef` in `src/components/about/About.tsx`; `closeTimerRef` in `src/components/about/AboutFloatingMenu.tsx`; `lenisRef` in `src/components/providers/ScrollProvider.tsx`).
- Use `UPPER_SNAKE_CASE` for tuning constants, timings, and physical bounds (`TEN_MINUTES` in `src/components/ui/DevelopmentSplash.tsx`; `BLINK_CONFIG` in `src/components/hero/character/hooks/useBlink.ts`; `MAX_PUPIL_X`, `CENTER_DEAD_ZONE`, `IDLE_DRIFT_INTERVAL` in `src/components/hero/character/hooks/useEyeTracking.ts`; `CLOUD_SCALE`, `BASE_X`, `MOVE_STRENGTH_X` in `src/components/hero/clouds/HeroClouds.tsx` and `src/components/hero/clouds/BackgroundClouds.tsx`; `SVG_NS` in `src/hooks/useLiquidGlass.ts`).

**Types:**
- Use `PascalCase` for all `interface` and `type` names.
- Use `interface` for public option objects and shared feature prop contracts (`LiquidGlassOptions` in `src/hooks/useLiquidGlass.ts`; `AboutFloatingMenuProps`, `AboutSplitProps`, `SplitAnimationRefs` in `src/components/about/types/about.types.ts`).
- Use `type` for union types, utility mappings, and component-local props (`Expression`, `EyeSide`, `BlinkFrame`, `BlinkState` in `src/components/hero/character/types.ts`; `CharacterProps` in `src/components/hero/character/Character.tsx`; `HeroCloudsProps` in `src/components/hero/clouds/HeroClouds.tsx`).
- Suffix component prop types with `Props` (`AboutResumeProps`, `CharacterSvgProps`).

## Code Style

**Formatting:**
- Prettier `^3.8.3` with `prettier-plugin-tailwindcss` `^0.8.0` is configured in `.prettierrc`:
  ```json
  {
    "plugins": ["prettier-plugin-tailwindcss"]
  }
  ```
- Follow Prettier defaults: 2-space indentation, double quotes (`"`), trailing commas in multi-line literals/arguments, semicolons, and sorted Tailwind utility classes.
- No `format` npm script exists in `package.json`; run `npx prettier --write` or rely on editor formatting.

**Linting:**
- ESLint `^9` flat config in `eslint.config.mjs` extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, ignoring `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.
- Run `npx eslint src` to validate application code (passes with 0 errors/warnings); running `npm run lint` (`eslint` with no target) also scans `.agents/**` because `.agents/**` is not listed in `globalIgnores`.

**TypeScript & Styling:**
- `tsconfig.json` enforces `"strict": true`, `"noEmit": true`, `"isolatedModules": true`, and `"jsx": "react-jsx"`.
- Avoid `any`; type DOM, SVG, React ref, and event parameters explicitly (`SVGDefsElement` in `src/hooks/useLiquidGlass.ts`, `SVGGraphicsElement | SVGSVGElement` in `src/components/hero/character/CharacterSvg.tsx`, `React.RefObject<HTMLButtonElement>` in `src/components/navbar/navbar.tsx`).
- Styling uses Tailwind CSS v4 (`@import "tailwindcss";` in `src/app/globals.css`, `@tailwindcss/postcss` in `postcss.config.mjs`).
- Conditional class lists are joined with `.join(" ")` arrays or template literals (e.g., `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutResume.tsx`). Although `clsx` and `tailwind-merge` exist in `package.json`, no shared `cn()` helper module is currently defined.
- Component-scoped Google fonts are initialized with `next/font/google` at module scope (`Capriola` in `src/components/about/ui/AboutSplit.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`).

## Import Organization

**Order:**
1. `"use client";` directive on line 1 (or immediately after a leading file-path comment) for client components and browser hooks (`src/components/about/About.tsx`, `src/hooks/useLiquidGlass.ts`).
2. React and third-party packages (`react`, `next/*`, `lucide-react`, `framer-motion`, `gsap`, `@studio-freight/lenis`, `@tsparticles/react`).
3. Path-aliased internal modules (`@/*`) for shared hooks, assets, and cross-feature components.
4. Relative imports (`./*`, `../*`) for files within the same feature directory.
5. `import type` declarations (`import type { Metadata } from "next";` in `src/app/layout.tsx`).

Example (`src/components/about/AboutFloatingMenu.tsx`):
```typescript
"use client";

import Image from "next/image";
import { CircleUserRound, FileText, PlayCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import aboutMiniAvatar from "@/assets/about-mini-avtar.jpeg";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";
import type {
  AboutFloatingMenuProps,
  AboutPersonality,
} from "./types/about.types";
```

**Path Aliases:**
- `@/*` maps to `./src/*` in `tsconfig.json`.
- Use `@/` for shared modules (`@/hooks/useLiquidGlass`, `@/hooks/useMousePosition`, `@/assets/*`, `@/components/providers/ScrollProvider`) and relative imports within a feature subtree (`./ui/AboutSplit`, `../types/about.types`).

## Error Handling

**Patterns:**
- Guard all browser globals (`window`, `document`, `navigator`, `localStorage`) before accessing them inside hooks or effects:
  ```typescript
  if (typeof window === "undefined" || !containerRef.current || isCoarsePointer()) {
    rawX.set(0);
    rawY.set(0);
    return;
  }
  ```
  (`src/components/hero/character/hooks/useEyeTracking.ts`, `src/hooks/useLiquidGlass.ts`, `src/components/about/About.tsx`)
- Wrap fallible browser feature checks and `localStorage` JSON parsing in `try { ... } catch { ... }` blocks with safe fallback behavior rather than throwing (`isSupportedBrowser()` in `src/hooks/useLiquidGlass.ts`, `checkVisit()` in `src/components/ui/DevelopmentSplash.tsx`, inline `<script>` in `src/app/layout.tsx`).
- Use early returns for missing DOM refs or canvas contexts (`if (!el) return;`, `if (!ctx) return "";`, `if (!sectionRef.current) return;`).
- Always return a cleanup callback from `useEffect` that tears down timers, `requestAnimationFrame` IDs, `ResizeObserver` instances, DOM event listeners, SVG filter nodes, Lenis instances, and GSAP contexts/timelines (`src/hooks/useLiquidGlass.ts`, `src/components/about/About.tsx`, `src/components/providers/ScrollProvider.tsx`, `src/components/hero/character/hooks/useBlink.ts`).
- Prevent SSR/client hydration mismatches by initializing viewport-dependent state deterministically (`useState({ x: 0, y: 0 })` in `src/components/hero/clouds/HeroClouds.tsx` and `src/hooks/useMousePosition.ts`) and gating client-only storage state behind an initialization flag (`isInitialized` in `src/components/ui/DevelopmentSplash.tsx`).

## Logging

**Framework:** None (`console.*` is not used in `src/`).

**Patterns:**
- Keep runtime components and hooks free of `console.log` debug output; handle recoverable browser capability or storage failures silently via fallback UI/CSS states.

## Comments

**When to Comment:**
- Include a top-of-file path comment on feature components when clarifying location (e.g., `// src/components/hero/Hero.tsx`, `// src/components/about/AboutFloatingMenu.tsx`).
- Use visual section banners (`// ===...===` or `// ─── ... ───`) to group manual animation/visual tuning constants and JSX layout sections (`BLINK_CONFIG` in `src/components/hero/character/hooks/useBlink.ts`, `MANUAL TUNING CONTROLS` in `src/components/hero/clouds/HeroClouds.tsx`, `RESUME CARD CONTROL PANEL` in `src/components/about/ui/AboutResume.tsx`).
- Explain *why* non-obvious DOM/animation decisions exist: browser SVG `backdrop-filter` limitations (`src/hooks/useLiquidGlass.ts`), GSAP ScrollTrigger phase thresholds (`src/components/about/About.tsx`, `src/components/projects/Projects.tsx`), and SVG eye-layer stacking order (`src/components/hero/character/CharacterSvg.tsx`).

**JSDoc/TSDoc:**
- Not used in `src/`; rely on TypeScript interfaces/types and concise inline comments.

## Function Design

**Size:**
- Split complex interactive components into focused hooks (`useBlink.ts`, `useEyeTracking.ts`, `useCharacterMotion.ts` under `src/components/hero/character/hooks/`), pure config maps (`CharacterExpressions.ts`, `config/motion.ts`), and animation factory functions (`aboutAnimations.ts`).

**Parameters:**
- Accept a single props or options object and destructure with defaults at the top of the function (`Character` in `src/components/hero/character/Character.tsx`, `useLiquidGlass` in `src/hooks/useLiquidGlass.ts`, `AboutFloatingMenu` in `src/components/about/AboutFloatingMenu.tsx`).

**Return Values:**
- Hooks return a ref (`elementRef` in `src/hooks/useLiquidGlass.ts`), state value (`BlinkState` in `src/components/hero/character/hooks/useBlink.ts`, `{ x, y }` in `src/hooks/useMousePosition.ts`), or motion object (`EyeTrackingMotion` in `src/components/hero/character/hooks/useEyeTracking.ts`).
- GSAP helper functions return the created `gsap.core.Timeline` or tween (`playSplitEntry`, `playResumeEntry`, `playVideoEntry`, `playExitAnimation` in `src/components/about/animations/aboutAnimations.ts`) so callers own cancellation and replay.

## Module Design

**Exports:**
- Export primary page, layout, and section/UI components as `export default` (`src/app/page.tsx`, `src/components/about/About.tsx`, `src/components/hero/Hero.tsx`).
- Use named exports for hooks (`useLiquidGlass`, `useBlink`, `useCharacterMotion`, `useEyeTracking`), animation helpers (`playSplitEntry`, `playResumeEntry`), config constants (`BLINK_CONFIG`, `characterMotionConfig`), types, and multi-component exports (`HeroLeftContent`, `HeroRightContent` alongside default `HeroContent` in `src/components/hero/HeroContent.tsx`).

**Barrel Files:**
- Do not use `index.ts` / `index.tsx` barrel files; import directly from the concrete module path.

---

*Convention analysis: 2026-11-29*
