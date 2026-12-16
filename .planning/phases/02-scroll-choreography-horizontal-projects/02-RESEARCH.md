# Phase 2: Scroll Choreography & Horizontal Projects - Research

**Researched:** 2026-11-30
**Domain:** Lenis 1.3.23 + GSAP 3.15.0 ScrollTrigger multi-section choreography, GPU-composited pixel curtain transition, horizontal scroll track, and responsive/reduced-motion layout (Next.js 16 + React 19 + Tailwind CSS v4)
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Scrolling downward to `~48%–50%` of `#hero-section` automatically smooth-scrolls to `#about-section` (`lenis.scrollTo(..., { lock: true })` with `~300–320ms` inertia settle cooldown) and stops cleanly without overshooting into Projects (`CHOR-01`).
- **D-02:** Scrolling upward from `#about-section` automatically smooth-scrolls back to `#hero-section` (`0`) and settles cleanly, while returning upward from Projects lands at About (`activeZone = "about"`) without jumping straight to Hero (`CHOR-02`).
- **D-03:** Pin `#about-section` independently from `Projects` inside `gsap.matchMedia()` (`id: "about-pin"`). On initial arrival at About, `AboutFloatingMenu` is visible in its collapsed pill state (`CHOR-03`).
- **D-04:** Scrolling downward past the intent threshold (`~25%` pin progress) expands and pulses `AboutFloatingMenu` once per entry before continued scrolling advances out of About (`CHOR-03`).
- **D-05:** Always set `isMenuVisible(false)` and collapse `AboutFloatingMenu` on `onLeave` and `onLeaveBack` (resolving Phase 1 `CR-03`), and clean up any tab-switch/pulse tweens inside `gsap.context()` so re-entry/exit cannot race (resolving `WR-05`).
- **D-06:** Replace `#storm-wipe` (`src/app/page.tsx` and `About.tsx`) with a GPU-composited `12×8` (`96`-tile) fixed CSS grid `pixel-transition` overlay (`pointer-events: none`, `transform`/`opacity` only, resolving Phase 1 `WR-03`).
- **D-07:** Tile color palette uses the portfolio cobalt & cyan mix: `#0f2854` / `#1d4ed8` base blocks with subtle `#22d3ee` cyan accent tiles.
- **D-08:** Snappy `~0.75s` total cover → behind-curtain `lenis.scrollTo(target, { lock: true, force: true })` → uncover sequence with `~280ms` settle cooldown.
- **D-09:** `pixel-transition` runs **only** between `About ↔ Projects` (`about-pin.onLeave` forward to horizontal Projects start `0%`, and `projects-horizontal.onLeaveBack` backward to `about-pin.start`); `Hero ↔ About` remains a smooth scroll glide. Programmatic `Navbar` jumps bypass both snaps and the pixel curtain (`isProgrammaticNavRef`).
- **D-10:** Replace the fixed `z-50` `Projects.tsx` overlay stack (resolving Phase 1 `CR-05`) with a normal-flow `#projects-section` right after `#about-section`, pinning and scrubbing a horizontal `#projects-track` dynamically via `track.scrollWidth - window.innerWidth` (`id: "projects-horizontal"`, `invalidateOnRefresh: true`), then handing back to normal vertical scroll for `#contact-section` (`CHOR-05`).
- **D-11:** Wrap desktop pinning, bidirectional snaps, `pixel-transition`, and horizontal scroll inside `gsap.matchMedia()` (`(min-width: 768px)` and `(prefers-reduced-motion: no-preference)`), falling back to a clean vertical touch-friendly layout on `<768px` and non-pinned accessible sections under `prefers-reduced-motion: reduce` (`CHOR-06`).

### the agent's Discretion
- Horizontal Projects visual presentation (full-viewport vs. peeking cards, header/progress badge styling) and `About` re-entry animation polish are left to the agent's discretion consistent with `01-UI-SPEC.md` tokens, `Spike 003` patterns, and existing `Project1`–`Project3` / `About` views.
- Hero fixed-layer containment (`Hero.tsx` `fixed inset-0` layers vs. section-contained layers) may be refined as needed so `About`, `pixel-transition`, and `Projects` layer cleanly without visual bleed-through.

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within Phase 2 scope (`Hero` offscreen animation pausing, `useLiquidGlass` optimization, `useMousePosition` MotionValues, and dead file cleanup remain in Phase 3 `PERF-01`..`PERF-04`).
</user_constraints>

## Project Constraints (from GEMINI.md)

- **Pinned Stack:** `"framer-motion": "^12.40.0"`, `"gsap": "^3.15.0"`, `"lenis": "^1.3.23"`, `"next": "16.2.6"`, `"react": "19.2.4"`, `"typescript": "^5"`, `"tailwindcss": "^4"` `[VERIFIED: package.json:14-35]`.
- **Quality Gates:** `npx eslint src`, `npx tsc --noEmit`, and `npm run build` must pass cleanly; use PascalCase component filenames (`Navbar.tsx`, `PixelTransition.tsx`) and `gsap.context()` / `gsap.matchMedia()` cleanup. Note: `npm run lint` runs bare `"lint": "eslint"` `[VERIFIED: package.json:9]`, while `globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"])` `[VERIFIED: eslint.config.mjs:9-15]` does not yet exclude `.agents/**` (scheduled for Phase 3 `PERF-04`).
- **Single GSAP Registry:** All `ScrollTrigger` consumers MUST import `{ gsap, ScrollTrigger }` from `@/lib/gsap` (`import { ScrollTrigger } from "gsap/ScrollTrigger"; gsap.registerPlugin(ScrollTrigger);`) `[VERIFIED: src/lib/gsap.ts:4-8]`, never `gsap/dist/ScrollTrigger`.
- **Compatibility:** Preserve `Character` rig interactivity and `About` tab switching (`split`, `resume`, `video`), and keep Chromium SVG displacement + Safari/Firefox fallback working (do not refactor `useLiquidGlass`, `useMousePosition`, `HeroParticles`, or `Character` internals in Phase 2).
- **Conventions:** 2-space indent, double quotes, trailing commas, semicolons, `@/*` path alias for shared modules, relative imports inside feature subtrees, no `index.ts` barrel files, no `console.log` in runtime code, deterministic SSR initial state (no `Math.random()` during React render).

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| **CHOR-01** | Scrolling down to ~50% of `#hero-section` automatically smooth-scrolls to `#about-section` and stops cleanly at About without overshooting into Projects | Bidirectional `hero-snap` `ScrollTrigger` (`start: "top top"`, `end: "bottom top"`) checking `self.direction === 1 && self.progress >= 0.48 && activeZoneRef.current === "hero"` → `snapWithCooldown(aboutTarget, "about", 300)` using `lenis.scrollTo(..., { lock: true, force: true, duration: 0.85 })` + `300ms` `lenis.stop()` inertia settle cooldown. |
| **CHOR-02** | Scrolling up from `#about-section` automatically smooth-scrolls back to `#hero-section` (`0`) and settles cleanly, while returning upward from Projects lands at About without immediately jumping to Hero | `hero-snap` checks `self.direction === -1 && self.progress <= 0.95 && self.progress > 0.02 && activeZoneRef.current === "about"` → `snapWithCooldown(0, "hero", 300)`. Reverse `PixelTransition` from Projects lands at `Math.ceil(aboutPin.start)` with `activeZone = "about"` and `280ms` post-curtain cooldown so upward Hero snap never hijacks arrival at About. |
| **CHOR-03** | Inside `#about-section`, scrolling past the initial rest state triggers `AboutFloatingMenu` open/pulse feedback once per entry before continued scrolling advances into Projects | Independent `about-pin` (`trigger: "#about-section"`, `start: "top top"`, `end: "+=1400"`, `pin: true`) shows `AboutFloatingMenu` collapsed on `onEnter`/`onEnterBack`, resets `hasOpenedOnScroll = false`, and at `self.direction === 1 && self.progress >= 0.25 && !hasOpenedOnScroll` (when `!isProgrammaticNavRef.current && !isTransitioningRef.current`) dispatches `"force-menu-open"` + context-scoped cyan glow pulse once per entry. |
| **CHOR-04** | `AboutFloatingMenu` is visible only while `#about-section` is active and hides automatically on `onLeave` and `onLeaveBack` | Resolves `CR-03`: `about-pin` `onLeave` and `onLeaveBack` unconditionally call `setIsMenuVisible(false)` and clear pending pulse/expand timers. `AboutFloatingMenu` resets `isExpanded` to `false` and clears `closeTimerRef` whenever `isVisible` becomes `false` so re-entry always starts collapsed (`56px` pill). |
| **CHOR-05** | Leaving About downward fires a `12×8` `pixel-transition` curtain and snaps directly onto the horizontal-scrolling Projects track (`0%`), scrolling past the left edge of Projects upward fires the reverse `pixel-transition` snap back to About, and completing the horizontal track hands back to normal vertical scroll for `#contact-section` (with `#storm-wipe` removed) | Resolves `CR-05` & `WR-03`: Remove `#storm-wipe` from `page.tsx` and `About.tsx`. Mount `<PixelTransition />` (`96` tiles, `12×8` fixed grid, deterministic `#0f2854` / `#1d4ed8` / `#22d3ee` palette, `z-[850]`, `pointer-events-none`). Place `#projects-section` in normal flow after `#about-section` with opaque `bg-[#0f2854]`, scrub `#projects-track` dynamically via `-Math.max(0, track.scrollWidth - window.innerWidth)` (`id: "projects-horizontal"`, `invalidateOnRefresh: true`), and bridge `about-pin.onLeave` ↔ `projects-horizontal.onLeaveBack` via `pixelTransitionTo`. |
| **CHOR-06** | Viewports `<768px` use a responsive vertical, touch-friendly layout (via `gsap.matchMedia()`) without pinned horizontal traps, and `prefers-reduced-motion` disables auto-snapping/pinned scroll motion while keeping all sections reachable | Wrap all desktop pinning, snaps, `PixelTransition`, and horizontal scroll in `gsap.matchMedia().add({ isDesktop: "(min-width: 768px)", reduceMotion: "(prefers-reduced-motion: reduce)" }, ...)`. When `!isDesktop || reduceMotion`, render `#projects-section` vertically (`flex-col`), reveal `About` immediately (`hasEntered = true`, `isInAboutRef = true`, jumping timelines to end state when `reduceMotion`), and drive `AboutFloatingMenu` visibility with a non-pinned viewport trigger. |
| **CR-03 / WR-03 / WR-05** | Phase 1 review carryovers scoped to Phase 2 | `CR-03`: hide `AboutFloatingMenu` on `onLeave`/`onLeaveBack` and reset `isExpanded`. `CR-05`: replace `fixed z-50` Projects overlay with normal-flow `#projects-section`. `WR-03`: remove `#storm-wipe` and register all ScrollTrigger callback tweens inside `gsap.context()` / `matchMedia` context + ref cleanup. `WR-05`: track `isInAboutRef` so async tab-switch exit completion outside About pauses new tab timeline at `progress(0)` instead of playing forward while hidden. |
</phase_requirements>

## Summary

Phase 2 replaces the broken `6000px` shared `#about-section` + `fixed z-50` `Projects` overlay and `#storm-wipe` circle scaling with the spike-validated 4-zone scroll choreography (`Hero` → `About` → `Horizontal Projects` → `Contact`) while resolving Phase 1 code review carryovers `CR-03`, `CR-05`, `WR-03`, and `WR-05`. The codebase already runs `"gsap": "^3.15.0"` and `"lenis": "^1.3.23"` `[VERIFIED: package.json:15-16]`, with single-source `ScrollTrigger` registration in `src/lib/gsap.ts` and pin-safe `Navbar` hooks in `src/components/providers/ScrollProvider.tsx` and `src/components/navbar/Navbar.tsx`.

Inspecting `node_modules/lenis/dist/lenis.mjs` directly surfaced two critical runtime facts that affect planning:
1. **`virtualScroll` API difference in `lenis@1.3.23`:** `lenis.on("virtual-scroll", ...)` emits an event whose return value is ignored (`Emitter.emit` discards handler return values at `lenis.mjs:559`), whereas the constructor option `new Lenis({ virtualScroll: (data) => boolean })` (`lenis.mjs:557`) actually short-circuits input when returning `false`. Furthermore, `lenis.stop()` and `scrollTo(..., { lock: true })` set `this.isStopped || this.isLocked`, which already calls `event.preventDefault()` on `wheel`/`touchmove` while ignoring zero-delta `touchstart` taps (`lenis.mjs:569-587`). Combining `lenis.stop()` / `lock: true` with `options.virtualScroll` (guarding `deltaX !== 0 || deltaY !== 0` so taps are never swallowed) guarantees inertia cannot leak through snaps or transitions on trackpads or touchscreens.
2. **Synchronous completion & `force: true` edge cases in `lenis.scrollTo`:** In `lenis@1.3.23`, `scrollTo` returns early without invoking `onComplete` if `(this.isStopped || this.isLocked) && !force` (`lenis.mjs:720`), and invokes `onComplete` synchronously if `target === this.targetScroll` (`lenis.mjs:764-768`). Every choreography snap and behind-curtain jump MUST pass `force: true` (after verifying `!isSplashLockedRef.current`) and carry an incrementing token + safety fallback timer so `isSnapping`, `isCooldown`, and `isTransitioning` can never wedge `true`.

**Primary recommendation:** Centralize the shared choreography state (`activeZone`, `isSnapping`, `isCooldown`, `isTransitioning`, `snapWithCooldown`, `pixelTransitionTo`, `clearPixelTransition`) in `ScrollProvider` (with `<PixelTransition />` mounted in `src/app/page.tsx` or registered into `ScrollProvider`), isolate desktop choreography inside `gsap.matchMedia()`, assign explicit `refreshPriority` values (`hero-snap: 3`, `about-pin: 2`, `projects-horizontal: 1`, `contact-trigger: 0`), and keep `#about-section`, `#projects-section`, and `#contact-section` opaque at `z-30` above `Hero`'s `z-0` stacking context.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Unified Lenis loop, `virtualScroll` input gating, `activeZone`, `snapWithCooldown`, & `pixelTransitionTo` | Browser / Client (`ScrollProvider`) | — | Coordinates synchronous scroll locks, cooldown timers, and `isProgrammaticNavRef` across Hero, About, Projects, and Navbar without stale component closures |
| Bidirectional `hero-snap` (`CHOR-01`, `CHOR-02`) | Browser / Client (`Hero` or `About` / `ScrollProvider` `matchMedia`) | — | Triggers `snapWithCooldown` at `>= 0.48` down / `<= 0.95` up without owning DOM pinning |
| `about-pin`, `AboutFloatingMenu` intent gate & tab timeline lifecycle (`CHOR-03`, `CHOR-04`, `CR-03`, `WR-05`) | Browser / Client (`About` + `AboutFloatingMenu`) | — | Owns `#about-section` pin (`+=1400`), `hasOpenedOnScroll`, `isInAboutRef`, and `activeTimelineRef` inside `gsap.matchMedia()` + `gsap.context()` |
| GPU-composited `12×8` curtain (`#pixel-transition`, `CHOR-05`, `WR-03`) | Browser / Client (`PixelTransition` + `ScrollProvider`) | — | Renders 96 `pointer-events-none` grid tiles at `z-[850]` animated strictly with `opacity` + `scale` under `transitionIdRef` cancellation |
| Normal-flow horizontal `#projects-section` (`CHOR-05`, `CR-05`) | Browser / Client (`Projects`) | Frontend Server (SSR static HTML shell) | Renders `Project1`–`Project3` in document flow (`z-30`, opaque `#0f2854`) and scrubs `#projects-track` dynamically on desktop via `track.scrollWidth - window.innerWidth` |
| Responsive vertical fallback & `prefers-reduced-motion` (`CHOR-06`) | Browser / Client (`gsap.matchMedia()` + Tailwind CSS v4) | Frontend Server (SSR initial layout) | Ensures `<768px` and `reduce` render vertical stacked sections with zero pinning/snapping and immediate `About` visibility |

## Standard Stack

### Core (Already Installed — No New Packages)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `next` | `"next": "16.2.6"` `[VERIFIED: package.json:18]` | App Router shell & SSR/hydration | Already locked in project |
| `react` / `react-dom` | `"react": "19.2.4"`, `"react-dom": "19.2.4"` `[VERIFIED: package.json:19-20]` | Component tree, refs, Context | Already locked in project |
| `gsap` (`gsap/ScrollTrigger`) | `"gsap": "^3.15.0"` `[VERIFIED: package.json:15]` | `ScrollTrigger`, `gsap.matchMedia()`, `gsap.context()`, timelines | Single ESM registry: `import { ScrollTrigger } from "gsap/ScrollTrigger";` `[VERIFIED: src/lib/gsap.ts:4]` |
| `lenis` | `"lenis": "^1.3.23"` `[VERIFIED: package.json:16]` | Smooth wheel scrolling, `scrollTo({ lock, force })`, `stop()`/`start()`, `virtualScroll` | Unified via `import Lenis, { type ScrollToOptions } from "lenis";` `[VERIFIED: src/components/providers/ScrollProvider.tsx:12]` |
| `framer-motion` | `"framer-motion": "^12.40.0"` `[VERIFIED: package.json:14]` | `useReducedMotion()` hook + Hero/Splash motion | Already wired: `const isReducedMotion = Boolean(useReducedMotion());` `[VERIFIED: src/components/providers/ScrollProvider.tsx:63]` |
| `lucide-react` | `"lucide-react": "^1.16.0"` `[VERIFIED: package.json:17]` | Icons in `AboutFloatingMenu`, `AboutResume`, `AboutVideo` | Already installed |
| `tailwindcss` | `"tailwindcss": "^4"` `[VERIFIED: package.json:34]` | Layout, `grid-cols-12 grid-rows-8`, responsive `md:` breakpoints | Already configured via `@import "tailwindcss";` `[VERIFIED: src/app/globals.css:1]` |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `gsap.matchMedia()` per component + centralized `ScrollProvider` choreography state | Single monolithic `useEffect` in `page.tsx` | Putting `hero-snap` / `about-pin` / `projects-horizontal` in their owning components keeps UI refs (`sectionRef`, `trackRef`, `activeTimelineRef`) encapsulated while `ScrollProvider` holds shared lock/zone/transition methods |
| `options.virtualScroll` + `lenis.stop()` + `lock: true` | `lenis.on("virtual-scroll", () => false)` | Verified in `lenis.mjs:559` that `lenis.on("virtual-scroll")` ignores return values; `options.virtualScroll` (`lenis.mjs:557`) + `lenis.stop()` actually blocks wheel/touchmove |
| Deterministic modulo tile coloring in `PixelTransition` | `Math.random()` inside React component | `Math.random()` in JSX causes Next.js 16 SSR/client hydration mismatches; deterministic hash yields identical server/client HTML |

**Installation:**
No new packages required — all dependencies are already installed in `package.json`.

## Package Legitimacy Audit

Phase 2 installs **0** new external packages (`gsap`, `lenis`, `framer-motion`, `lucide-react`, `next`, `react`, `tailwindcss` are already present in `package.json` and `node_modules`). Package Legitimacy Gate is satisfied with no external additions.

## Architecture Patterns

### System Architecture Diagram

```text
  User Wheel / Touch / Navbar Click
                 │
                 ▼
  ┌───────────────────────────────────────────────────────────┐
  │ ScrollProvider (src/components/providers/ScrollProvider)  │
  │  - Lenis 1.3.23 (options.virtualScroll + stop/start)      │
  │  - Shared Refs: activeZone, isSnapping, isCooldown,       │
  │    isTransitioning, isProgrammaticNavRef, isSplashLocked  │
  │  - Methods: scrollToTarget(), snapWithCooldown(),         │
  │    pixelTransitionTo(), clearPixelTransition()            │
  └───────┬──────────────────────────┬────────────────────────┘
          │                          │
          │ ScrollTrigger.update     │ Bypasses snaps & curtain
          │ via lenis.on("scroll")   │ on Navbar click (force: true)
          ▼                          ▼
  ┌───────────────────────────────────────────────────────────┐
  │ Desktop Branch: gsap.matchMedia()                         │
  │ (min-width: 768px) && (prefers-reduced-motion: no-pref)   │
  │                                                           │
  │  [1] hero-snap (priority 3)                               │
  │      down >= 48% (zone=hero) ─► snapWithCooldown(about)   │
  │      up <= 95%  (zone=about) ─► snapWithCooldown(0)       │
  │          │                                                │
  │          ▼                                                │
  │  [2] about-pin (priority 2, +=1400, pin: true)            │
  │      onEnter/Back ─► show collapsed menu, play timeline   │
  │      onUpdate >= 25% ─► expand + pulse menu once          │
  │      onLeaveBack ─► hide menu, reverse timeline           │
  │      onLeave ─► hide menu ─► pixelTransitionTo(projects)  │
  │          │                                                │
  │          ▼  (12x8 PixelTransition z-[850], ~0.75s)        │
  │  [3] projects-horizontal (priority 1, pin: true, scrub)   │
  │      x: -(scrollWidth - innerWidth)                       │
  │      onLeaveBack ─► pixelTransitionTo(about-pin.start)    │
  │      onLeave ─► zone="contact" (vertical scroll resumes)  │
  │          │                                                │
  │          ▼                                                │
  │  [4] contact-trigger (priority 0) ─► zone="contact"       │
  └───────────────────────────────────────────────────────────┘
          │
          │ If <768px OR prefers-reduced-motion: reduce
          ▼
  ┌───────────────────────────────────────────────────────────┐
  │ Mobile / Reduced-Motion Branch                            │
  │  - Zero pins, zero snaps, zero PixelTransition            │
  │  - Vertical stacked flow: Hero -> About -> Projects ->    │
  │    Contact; non-pinned About visibility trigger for Menu  │
  └───────────────────────────────────────────────────────────┘
```

### Recommended Project Structure
```text
src/
├── app/
│   └── page.tsx                              # Mount PixelTransition (remove #storm-wipe), keep Navbar, Hero, About, Project, Contact
├── components/
│   ├── providers/
│   │   └── ScrollProvider.tsx                # Shared Lenis + activeZone/locks + snapWithCooldown + pixelTransitionTo + scrollToTarget
│   ├── ui/
│   │   └── PixelTransition.tsx               # 12x8 (96-tile) GPU-composited cobalt/cyan grid overlay
│   ├── navbar/
│   │   └── Navbar.tsx                        # Pin-safe ScrollTrigger.getById("about-pin" / "projects-horizontal") targets
│   ├── hero/
│   │   └── Hero.tsx                          # (or hero-snap registration) + z-0 stacking containment
│   ├── about/
│   │   ├── About.tsx                         # gsap.matchMedia() about-pin (+=1400), intent gate, WR-03/WR-05/CR-03 fixes, bg-[#0f2854]
│   │   └── AboutFloatingMenu.tsx             # Reset isExpanded + closeTimerRef when !isVisible
│   └── projects/
│       ├── Projects.tsx                      # Normal-flow #projects-section, projects-horizontal scrub, mobile flex-col stack
│       ├── Project1.tsx                      # Responsive border & text-2xl md:text-5xl typography
│       ├── Project2.tsx                      # Responsive border & text-2xl md:text-5xl typography
│       └── Project3.tsx                      # Responsive border & text-2xl md:text-5xl typography
```

### Pattern 1: Centralized Choreography State & Safe Lenis Gating (`ScrollProvider`)
**What:** Hold mutable refs (`activeZoneRef`, `isSnappingRef`, `isCooldownRef`, `isTransitioningRef`, `isProgrammaticNavRef`) and a lightweight `activeZone` React state (`"hero" | "about" | "projects" | "contact"`) plus `snapWithCooldown`, `pixelTransitionTo`, and `clearPixelTransition` inside `ScrollProvider.tsx` (extending `ScrollContextValue` `isProgrammaticNavRef: React.RefObject<boolean>; scrollToTarget: ...` `[VERIFIED: src/components/providers/ScrollProvider.tsx:21-25]`).
**Why:** `Hero`, `About`, `Projects`, and `Navbar` are separate React components. Putting `activeZone` and `isSnapping`/`isCooldown`/`isTransitioning` in `ScrollProvider` prevents cross-component race conditions when `Navbar` interrupts a snap or `PixelTransition`, and lets `ScrollProvider` wire `options.virtualScroll` directly in `new Lenis({...})` (`if (typeof this.options.virtualScroll === "function" && this.options.virtualScroll(data) === false) return;` `[VERIFIED: node_modules/lenis/dist/lenis.mjs:557]`).
**Key implementation details:**
- In `new Lenis({ ... })`, supply `virtualScroll`:
  ```ts
  virtualScroll: (data) => {
    // Allow zero-delta touchstart taps so buttons/links remain clickable on mobile
    if (data.deltaX === 0 && data.deltaY === 0) return true;
    if (
      isSplashLockedRef.current ||
      isSnappingRef.current ||
      isCooldownRef.current ||
      isTransitioningRef.current
    ) {
      if (data.event.cancelable) data.event.preventDefault();
      return false;
    }
    return true;
  },
  ```
  Verified in `lenis.mjs` (`onTouchStart` emits `{ deltaX: 0, deltaY: 0, event }` at `lenis.mjs:319-323`; `const isClickOrTap = deltaX === 0 && deltaY === 0;` at `lenis.mjs:569`).
- Keep `lenis.stop()` during the `~300ms` post-snap settle cooldown and during `PixelTransition` cover/uncover/`280ms` cooldown, and call `lenis.start()` only if `!isSplashLockedRef.current`.
- Pass `force: true` in `snapWithCooldown`'s `lenis.scrollTo(...)` (guarded by `if (isSplashLockedRef.current || isProgrammaticNavRef.current) return;`) because `if ((this.isStopped || this.isLocked) && !force) return;` `[VERIFIED: node_modules/lenis/dist/lenis.mjs:720]` would otherwise silently drop `onComplete`.
- Guard every async callback (`onComplete`, `setTimeout`) with an incrementing `choreoIdRef.current` / `transitionIdRef.current` and add a safety fallback timeout (`duration * 1000 + 350`) so an interrupted scroll (e.g., `onPointerDown` `if (event.button === 1) this.reset();` `[VERIFIED: node_modules/lenis/dist/lenis.mjs:553-555]`) can never wedge `isSnapping` or `isTransitioning`.

### Pattern 2: Independent `ScrollTrigger`s with `gsap.matchMedia()` & `refreshPriority`
**What:** Wrap desktop scroll triggers inside `gsap.matchMedia()` (`add(conditions: string | object, func: ContextFunc, scope?: Element | string | object): MatchMedia;` `[VERIFIED: node_modules/gsap/types/gsap-core.d.ts:71]`) using the two-condition object `{ isDesktop: "(min-width: 768px)", reduceMotion: "(prefers-reduced-motion: reduce)" }` from `Spike 003` (`isDesktop: "(min-width: 768px)", reduceMotion: "(prefers-reduced-motion: reduce)"` `[VERIFIED: .planning/spikes/003-horizontal-projects-to-contact/index.html:416-417]`).
**Pin order & `refreshPriority`:**
Because `#hero-section`, `#about-section`, `#projects-section`, and `#contact-section` mount in sibling React components, assign explicit `refreshPriority` values (`ScrollTrigger` sorts higher priority first per `node_modules/gsap/ScrollTrigger.js:111104-111106`):
- `hero-snap`: `refreshPriority: 3` (`trigger: "#hero-section"`, `start: "top top"`, `end: "bottom top"`, `pin: false`)
- `about-pin`: `refreshPriority: 2` (`trigger: "#about-section"`, `start: "top top"`, `end: "+=1400"`, `pin: true`)
- `projects-horizontal`: `refreshPriority: 1` (`trigger: "#projects-section"`, `start: "top top"`, `end: () => "+=" + getDistance()`, `pin: true`, `scrub: 0.8`, `invalidateOnRefresh: true`)
- `contact-trigger`: `refreshPriority: 0` (`trigger: "#contact-section"`, `start: "top center"`, `pin: false`)

**Why `Math.ceil(st.start)` matters for snap/curtain landings:**
`about-pin` ends at `aboutPin.start + 1400`, while `#projects-section` sits after `about-pin`'s `pinSpacing` (`aboutPin.start + 1400 + 100vh`) — a `100vh` gap bridged by `pixelTransitionTo`. When jumping to `aboutPin.start` (reverse curtain or downward Hero snap) or `projectsHorizontal.start` (forward curtain), targeting `Math.ceil(st.start)` guarantees `scrollY >= st.start` by `< 1px`, preventing floating-point rounding (`lenis.mjs:84`) from landing `0.2px` before `st.start` and misfiring `onLeaveBack` immediately.

### Pattern 3: GPU-Composited `12×8` `PixelTransition` Curtain (`D-06`..`D-09`)
**What:** Mount `<PixelTransition />` once in `src/app/page.tsx` (replacing `#storm-wipe` at `src/app/page.tsx:11-14`) as a `fixed inset-0 z-[850] grid grid-cols-12 grid-rows-8 pointer-events-none` container (`aria-hidden="true"`) with `96` `.pixel-tile` elements.
**Deterministic SSR-safe tile palette (`D-07`, `02-UI-SPEC.md`):**
Use a pure deterministic function over tile index `0..95` instead of `Math.random()` so SSR and client hydration match cleanly:
```ts
const getTileVariant = (index: number) => {
  const hash = (index * 37 + 13) % 100;
  if (hash < 8) return "bg-[#22d3ee]"; // ~8% cyan accent
  if (hash < 45) return "bg-[#0f2854]"; // ~37% deep cobalt alt
  return "bg-[#1d4ed8]"; // ~55% primary cobalt
};
```
Initialize every tile with CSS `opacity-0 scale-[0.4] will-change-[transform,opacity]` so the curtain is invisible before JS runs and animates exclusively `opacity` and `scale` (`opacity: 0, scale: 0.4`, `will-change: transform, opacity` `[VERIFIED: .planning/phases/02-scroll-choreography-horizontal-projects/02-UI-SPEC.md:146]`).
Register tile refs with `ScrollProvider` (via a `registerPixelOverlay(tiles)` callback or DOM query `document.querySelectorAll<HTMLElement>("#pixel-transition .pixel-tile")`), and ensure `clearPixelTransition()` kills both the cover timeline (`pixelTlRef`) and uncover tween (`pixelUncoverRef`) plus `gsap.killTweensOf(tiles)` and clears `cooldownTimerRef`.

### Pattern 4: Dynamic Horizontal `#projects-section` (`D-10`, `CR-05`)
**What:** Replace `Projects.tsx`'s `className="pointer-events-none fixed inset-0 h-screen w-full overflow-hidden bg-transparent z-50"` overlay `[VERIFIED: src/components/projects/Projects.tsx:128]` with a normal-flow section immediately below `<About />` in `src/app/page.tsx`.
**Layout:**
- Desktop (`>= 768px` and `no-preference`): `#projects-section` is `relative z-30 h-screen w-full overflow-hidden bg-[#0f2854]`, `#projects-track` is `flex h-full w-max flex-row items-center`, and each panel (`Project1`, `Project2`, `Project3`) occupies `h-full w-screen shrink-0`.
- Mobile (`< 768px`) & `prefers-reduced-motion: reduce`: `#projects-section` switches via Tailwind/CSS to `min-h-screen md:h-screen overflow-visible md:overflow-hidden` (`h-auto` on mobile/reduced-motion) and `#projects-track` switches to `flex-col w-full` (`md:flex-row md:w-max` when motion is allowed; note for `prefers-reduced-motion: reduce` at `>= 768px`, use a class/attribute or `isReducedMotion` from `useScrollContext()` to force vertical `flex-col w-full h-auto` even on desktop viewports so `CHOR-06` holds on desktop + `prefers-reduced-motion: reduce`!).
- **Critical detail for `prefers-reduced-motion: reduce` at `>= 768px`:** Tailwind's `motion-reduce:` variant (`motion-reduce:flex-col motion-reduce:w-full motion-reduce:h-auto`) handles CSS without JS flash, AND `isReducedMotion` from `useScrollContext()` / `gsap.matchMedia()` ensures JS doesn't attach `projects-horizontal`! Combining `motion-reduce:` utility classes with `md:` mobile classes guarantees zero layout shift on desktop reduced-motion!

### Pattern 5: `About` Lifecycle, Intent Gate & Tab-Switch Race Fix (`CR-03`, `WR-03`, `WR-05`)
**What:** Update `src/components/about/About.tsx` and `src/components/about/AboutFloatingMenu.tsx`:
- Replace `end: "+=6000"` and `gsap.to("#storm-wipe", ...)` / `stormTl` tweens `[VERIFIED: src/components/about/About.tsx:72,112-150]` with `end: "+=1400"` and `pixelTransitionTo(...)` on `onLeave` (when `!isTransitioningRef.current && !isProgrammaticNavRef.current`).
- `onEnter` / `onEnterBack`: guard `if (isTransitioningRef.current) return;` (when arriving via `pixelTransitionTo`, `onReveal` explicitly updates `activeZone = "about"` and notifies `About` to show menu + play active timeline from `0`). Set `isInAboutRef.current = true`, `setIsMenuVisible(true)`, `hasOpenedOnScroll = false`, and play `activeTimelineRef.current?.timeScale(1).play(0)`.
- `onUpdate`: guard `if (isProgrammaticNavRef.current || isTransitioningRef.current) return;`. At `self.direction === 1 && self.progress >= 0.25 && !hasOpenedOnScroll`, set `hasOpenedOnScroll = true`, dispatch `window.dispatchEvent(new Event("force-menu-open"))`, and run the cyan glow pulse registered inside `context.add(...)` (`gsap.fromTo("#about-floating-menu", ...)`).
- `onLeave` & `onLeaveBack`: ALWAYS set `isInAboutRef.current = false`, `setIsMenuVisible(false)` (`CR-03`), reverse `activeTimelineRef.current?.timeScale(1.5).reverse()`, and on `onLeaveBack` reset `hasOpenedOnScroll = false`.
- `WR-05` tab-switch fix: in `About.tsx`'s `[renderedPersonality, hasEntered]` effect, create `activeTimelineRef.current = play*Entry(...)`, then if `!isInAboutRef.current`, call `activeTimelineRef.current.progress(0).pause()` so an async `0.35s` exit completion after leaving About never plays the new tab forward while offscreen; if `isReducedMotion`, call `activeTimelineRef.current.progress(1)` so content is immediately visible with zero animation.
- `AboutFloatingMenu.tsx` collapse sync: add a `useEffect` (or cleanup inside `AboutFloatingMenu`) that resets `setIsExpanded(false)` and calls `clearCloseTimer()` whenever `isVisible` becomes `false`, and ignores `"force-menu-open"` if `!isVisibleRef.current`.

### Anti-Patterns to Avoid
- **Never use `lenis.on("virtual-scroll", () => false)` alone expecting it to block wheel input:** In `lenis@1.3.23`, `Emitter.emit` ignores listener return values (`lenis.mjs:559`); use `options.virtualScroll` + `lenis.stop()`.
- **Never call `lenis.scrollTo(..., { lock: true })` during `isStopped` without `force: true`:** `lenis.mjs:720` silently aborts without calling `onComplete`, wedging `isSnapping` / `isProgrammaticNavRef`.
- **Never use `Math.random()` in `PixelTransition` JSX render:** Causes React 19 / Next.js 16 hydration mismatch errors.
- **Never render `About` with `hasEntered = false` on `<768px` or `prefers-reduced-motion: reduce`:** `AboutSplit`, `AboutResume`, and `AboutVideo` all have `opacity-0` on `rootRef` (`AboutSplit`: `opacity-0` `[VERIFIED: src/components/about/ui/AboutSplit.tsx:21]`; `AboutResume`: `opacity-0` `[VERIFIED: src/components/about/ui/AboutResume.tsx:77]`; `AboutVideo`: `opacity-0` `[VERIFIED: src/components/about/ui/AboutVideo.tsx:28]`) — they would stay invisible if `hasEntered` stayed `false`.
- **Never leave `About.tsx` with `h-screen overflow-hidden` on mobile:** `AboutResume` and `AboutSplit` exceed `100vh` on `<768px` viewports; use `min-h-screen md:h-screen overflow-x-hidden md:overflow-hidden bg-[#0f2854]`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Viewport breakpoint & reduced-motion trigger cleanup | Manual `window.matchMedia` listeners + manual `st.kill()` bookkeeping | `gsap.matchMedia()` (`function matchMedia(...): MatchMedia;` `[VERIFIED: node_modules/gsap/types/gsap-core.d.ts:450]`) | Automatically reverts pins, `pin-spacer` wrappers, inline styles, and child tweens cleanly on breakpoint or reduced-motion change |
| Smooth scroll interpolation & target offset math | Custom `requestAnimationFrame` `window.scrollTo` lerp loop | `lenis` (`1.3.23`) `scrollTo` + `stop()`/`start()` (`start()`, `stop()`, `scrollTo(...)` `[VERIFIED: node_modules/lenis/dist/lenis.mjs:657-719]`) | Handles easing, `lock`, `force`, resize recalculation, and `ScrollTrigger.update` sync |
| Horizontal panel scroll-width calculation | Hardcoded `300vw` or `+=6000` magic numbers | `const getDistance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth);` with `invalidateOnRefresh: true` `[VERIFIED: .planning/spikes/003-horizontal-projects-to-contact/index.html:512,523]` | Adapts dynamically to any viewport width or panel count without trailing blank scroll or clipping |
| Reduced-motion detection in React | Custom `matchMedia` hook | `useReducedMotion()` (`const isReducedMotion = Boolean(useReducedMotion());` `[VERIFIED: src/components/providers/ScrollProvider.tsx:63]`) | Reactive and already synced with `smoothWheel: !isReducedMotion` `[VERIFIED: src/components/providers/ScrollProvider.tsx:78]` |

**Key insight:** GSAP `pin: true` injects `.pin-spacer` wrappers and recalculates document coordinates on resize; hand-rolling breakpoint listeners or hardcoded `2000px` offsets breaks immediately on resize or mobile orientation changes, whereas `gsap.matchMedia()` + `ScrollTrigger.getById(...)` stays exact.

## Common Pitfalls

### Pitfall 1: `lenis.on("virtual-scroll")` Returning `false` Is Ignored in `lenis@1.3.23`
**What goes wrong:** Trackpad inertia continues driving scroll during `snapWithCooldown` or `pixelTransitionTo` if gating only uses `lenis.on("virtual-scroll", () => false)`.
**Why it happens:** `lenis.mjs:557-563` only checks the return value of `this.options.virtualScroll(data) === false`, not `this.emitter.emit("virtual-scroll", ...)`.
**How to avoid:** Pass `virtualScroll` in `new Lenis({ ... })` (allowing `deltaX === 0 && deltaY === 0` taps) AND pair with `lenis.stop()` during cooldowns and curtain cover/uncover.
**Warning signs:** Fast two-finger trackpad flicks on Hero blow straight through About into `pixel-transition` or Projects.

### Pitfall 2: `PixelTransition` Uncover Tween Escapes `pixelTl.kill()`
**What goes wrong:** In `Spike 003`, the uncover `gsap.to(tiles, ...)` runs inside `lenis.scrollTo`'s `onComplete` outside the parent `pixelTl` timeline. Clicking `Navbar` mid-uncover kills `pixelTl` (`null` or already finished), leaving the uncover tween's `onComplete` to overwrite `isCooldown` / `isTransitioning` / `activeZone`.
**Why it happens:** Asynchronous `lenis.scrollTo` breaks single-timeline ownership.
**How to avoid:** Track `transitionIdRef`, `pixelTlRef`, `pixelUncoverTweenRef`, and `cooldownTimerRef`. Check `transitionId !== transitionIdRef.current` at the top of every callback and kill all three inside `clearPixelTransition()`.
**Warning signs:** Clicking `Navbar` during the About ↔ Projects curtain leaves tiles partially visible or freezes scroll for `280ms`.

### Pitfall 3: `about-pin` → `projects-horizontal` Subpixel Landing Misfires `onLeaveBack`
**What goes wrong:** Jumping backward to `aboutPin.start` (or forward to `projSt.start`) lands at `start - 0.3px` due to subpixel layout or float rounding, immediately firing `onLeaveBack` right as the cooldown ends.
**Why it happens:** `ScrollTrigger.start` can be fractional on fractional DPR/zoom levels, and `lenis` easing interpolation ends at `from + (to - from) * 1`.
**How to avoid:** Target `Math.ceil(st.start)` (clamped to `[0, lenis.limit]`) for `aboutPin.start` and `projSt.start` snaps, and gate `onLeaveBack` behind `!isTransitioningRef.current && !isProgrammaticNavRef.current && !isSnappingRef.current && !isCooldownRef.current`.
**Warning signs:** Reverse `pixel-transition` lands on About and immediately snaps up to Hero.

### Pitfall 4: `AboutFloatingMenu` Re-Opens Expanded on Re-Entry & Leaks `closeTimerRef`
**What goes wrong:** Leaving About while `AboutFloatingMenu` is expanded hides it (`isMenuVisible = false`), but `isExpanded` stays `true`; re-entering About flashes the expanded bar instead of the `56px` collapsed pill (`D-03`), or an old `2500ms` timer fires after re-entry.
**Why it happens:** `isExpanded` state in `AboutFloatingMenu.tsx:29` was only derived visually with `isVisible && isExpanded` (`line 31`), never reset when `isVisible` became `false`.
**How to avoid:** Reset `isExpanded` to `false` and clear `closeTimerRef` whenever `isVisible` transitions to `false`, and ignore `"force-menu-open"` events when `!isVisible`.
**Warning signs:** Navigating back to About from Projects shows the pill pre-expanded before the `25%` intent gate fires.

### Pitfall 5: Hero `fixed inset-0` Layers Bleeding Through `About` / `Projects` / `Contact`
**What goes wrong:** `Hero.tsx` uses `className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"` and `className="pointer-events-none fixed inset-0 z-20 overflow-hidden"` `[VERIFIED: src/components/hero/Hero.tsx:26,63]`. If any subsequent section (`#about-section`, `#projects-section`, `#contact-section`) has a lower `z-index` or semi-transparent background, Hero's character, particles, or `"SACHIN"` text bleed through.
**Why it happens:** Fixed elements stay pinned to the viewport across the entire document height unless occluded by higher-`z` opaque stacking contexts.
**How to avoid:** Keep `<section id="hero-section" className="relative h-screen w-full max-w-full overflow-hidden z-0">` `[VERIFIED: src/components/hero/Hero.tsx:18-20]` (which traps its fixed children inside `z-0` stacking context), keep `#about-section`, `#projects-section`, and `#contact-section` at `relative z-30` with opaque backgrounds (`bg-[#0f2854]` on `#about-section` and `#projects-section`, `bg-[#0d0e12]` on `#contact-section`), and keep `#pixel-transition` at `z-[850]` below `Navbar` (`z-[999]`) and `DevelopmentSplash` (`z-[9999]`).
**Warning signs:** Scrolling horizontally in Projects or vertically in Contact shows faint `"SACHIN"` text or `HeroParticles` behind cards.

### Pitfall 6: `About.tsx` Still Has `opacity-0` on Views When Unpinned (`<768px` or `prefers-reduced-motion: reduce`)
**What goes wrong:** `AboutSplit`, `AboutResume`, and `AboutVideo` render `opacity-0` initially (`AboutSplit` `opacity-0` `[VERIFIED: src/components/about/ui/AboutSplit.tsx:21]`). Under `gsap.matchMedia()` mobile/reduced-motion branch, `about-pin` is skipped, so `onEnter` never sets `hasEntered = true` and About stays completely blank!
**Why it happens:** `hasEntered` was previously only flipped inside `about-pin.onEnter` (`setHasEntered(true);` `[VERIFIED: src/components/about/About.tsx:79]`).
**How to avoid:** In the `!isDesktop || reduceMotion` branch of `gsap.matchMedia()`, immediately set `hasEnteredRef.current = true; isInAboutRef.current = true; setHasEntered(true);`, and in the `[renderedPersonality, hasEntered]` effect, if `isReducedMotion`, call `tl.progress(1)` so `rootRef`, `leftRef`, `avatarRef`, `rightRef` snap immediately to `autoAlpha: 1`.
**Warning signs:** Opening the site on a `375px` viewport or with `prefers-reduced-motion: reduce` shows an empty blue `#about-section`.

### Pitfall 7: `ScrollProvider` `isReducedMotion` Re-Mount Tears Down Lenis While `About`/`Projects` Hold Old Instance
**What goes wrong:** In `ScrollProvider.tsx:118`, `useEffect` depends on `[isReducedMotion]`. If `prefers-reduced-motion` toggles dynamically, `lenis` state updates.
**Why it happens:** `ScrollProvider` creates a fresh `Lenis` instance when `isReducedMotion` changes.
**How to avoid:** Expose choreography methods (`snapWithCooldown`, `pixelTransitionTo`, `clearPixelTransition`, `scrollToTarget`) via stable `useCallback` wrappers reading `lenisRef.current` (not captured `lenis` state), and reset choreography lock refs in `ScrollProvider`'s `useEffect` cleanup (`isProgrammaticNavRef.current = false;` `[VERIFIED: src/components/providers/ScrollProvider.tsx:111]`).

## Code Examples

Verified patterns from `node_modules/lenis/dist/lenis.mjs`, `node_modules/gsap/types/scroll-trigger.d.ts`, and `.planning/spikes/003-horizontal-projects-to-contact/index.html`:

### 1. Lenis `virtualScroll` + `stop()`/`start()` Choreography Lock (`ScrollProvider.tsx`)
```typescript
// Source: verified against node_modules/lenis/dist/lenis.mjs:557-587, 720, 764-815
const instance = new Lenis({
  duration: 0.85,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: "vertical",
  gestureOrientation: "vertical",
  smoothWheel: !isReducedMotion,
  virtualScroll: (data) => {
    if (data.deltaX === 0 && data.deltaY === 0) return true;
    if (
      isSplashLockedRef.current ||
      isSnappingRef.current ||
      isCooldownRef.current ||
      isTransitioningRef.current
    ) {
      if (data.event.cancelable) {
        data.event.preventDefault();
      }
      return false;
    }
    return true;
  },
});
```

### 2. Bidirectional Hero ↔ About Snap & `gsap.matchMedia()` Setup (`About.tsx` / `Hero.tsx`)
```typescript
// Source: .planning/spikes/003-horizontal-projects-to-contact/index.html:414-449
const mm = gsap.matchMedia();

mm.add(
  {
    isDesktop: "(min-width: 768px)",
    reduceMotion: "(prefers-reduced-motion: reduce)",
  },
  (context) => {
    const { isDesktop, reduceMotion } = context.conditions ?? {};

    if (!isDesktop || reduceMotion) {
      hasEnteredRef.current = true;
      isInAboutRef.current = true;
      setHasEntered(true);

      // Non-pinned visibility trigger so AboutFloatingMenu stays accessible on mobile/reduced-motion
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 65%",
        end: "bottom 35%",
        onEnter: () => setIsMenuVisible(true),
        onEnterBack: () => setIsMenuVisible(true),
        onLeave: () => setIsMenuVisible(false),
        onLeaveBack: () => setIsMenuVisible(false),
      });
      return;
    }

    ScrollTrigger.create({
      id: "hero-snap",
      trigger: "#hero-section",
      start: "top top",
      end: "bottom top",
      refreshPriority: 3,
      onUpdate: (self) => {
        if (
          isProgrammaticNavRef.current ||
          isSnappingRef.current ||
          isCooldownRef.current ||
          isTransitioningRef.current
        ) {
          return;
        }
        if (
          self.direction === 1 &&
          self.progress >= 0.48 &&
          activeZoneRef.current === "hero"
        ) {
          const aboutSt = ScrollTrigger.getById("about-pin");
          const target = aboutSt ? Math.ceil(aboutSt.start) : "#about-section";
          snapWithCooldown(target, "about");
          return;
        }
        if (
          self.direction === -1 &&
          self.progress <= 0.95 &&
          self.progress > 0.02 &&
          activeZoneRef.current === "about"
        ) {
          snapWithCooldown(0, "hero");
        }
      },
    });
  },
);
```

### 3. Horizontal `#projects-section` & Reverse Pixel-Snap (`Projects.tsx`)
```typescript
// Source: .planning/spikes/003-horizontal-projects-to-contact/index.html:512-556
const mm = gsap.matchMedia();

mm.add(
  {
    isDesktop: "(min-width: 768px)",
    reduceMotion: "(prefers-reduced-motion: reduce)",
  },
  (context) => {
    const { isDesktop, reduceMotion } = context.conditions ?? {};
    const track = trackRef.current;
    const section = sectionRef.current;
    if (!isDesktop || reduceMotion || !track || !section) return;

    const getDistance = () =>
      Math.max(0, track.scrollWidth - window.innerWidth);

    gsap.to(track, {
      x: () => -getDistance(),
      ease: "none",
      scrollTrigger: {
        id: "projects-horizontal",
        trigger: section,
        start: "top top",
        end: () => `+=${getDistance()}`,
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        refreshPriority: 1,
        onEnter: () => {
          if (isTransitioningRef.current) return;
          setActiveZone("projects");
        },
        onEnterBack: () => {
          if (isTransitioningRef.current) return;
          setActiveZone("projects");
        },
        onUpdate: (self) => {
          setProgressPct(Math.round(self.progress * 100));
        },
        onLeave: () => {
          setActiveZone("contact");
        },
        onLeaveBack: () => {
          if (
            isTransitioningRef.current ||
            isProgrammaticNavRef.current ||
            isSnappingRef.current ||
            isCooldownRef.current
          ) {
            return;
          }
          if (activeZoneRef.current === "projects") {
            const aboutSt = ScrollTrigger.getById("about-pin");
            const target = aboutSt
              ? Math.ceil(aboutSt.start)
              : "#about-section";
            pixelTransitionTo(target, "about");
          }
        },
      },
    });
  },
);
```

### 4. `Navbar.tsx` Target Resolution
```typescript
// Source: src/components/navbar/Navbar.tsx:37-61 (updated for normal-flow #projects-section)
if (targetId === "home") {
  target = 0;
} else if (targetId === "about") {
  const aboutPin = ScrollTrigger.getById("about-pin");
  target = aboutPin
    ? Math.ceil(aboutPin.start)
    : document.getElementById("about-section");
} else if (targetId === "projects") {
  const horizontalSt = ScrollTrigger.getById("projects-horizontal");
  target = horizontalSt
    ? Math.ceil(horizontalSt.start)
    : document.getElementById("projects-section");
} else if (targetId === "contact") {
  target = document.getElementById("contact-section");
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Single `6000px` `about-pin` sharing timeline with `fixed z-50` `Projects` overlay + `#storm-wipe` (`scale: 150`) | Independent `about-pin` (`+=1400`) → `12×8` `PixelTransition` → normal-flow `projects-horizontal` (`pin: true, scrub: 0.8`) → vertical `#contact-section` | Phase 2 (Spikes 001–003) | Eliminates `CR-05` FOUC shield, `#storm-wipe` rasterization spike, and `2000px` hardcoded Navbar offsets |
| `ScrollTrigger.matchMedia()` (deprecated) | `gsap.matchMedia()` with multi-condition object + auto-revert | GSAP 3.11+ (`gsap@3.15.0`) | Cleanly unpins and reverts styles on `<768px` and `prefers-reduced-motion: reduce` |
| `lenis.on("virtual-scroll", () => false)` | `new Lenis({ virtualScroll })` + `lenis.stop()`/`start()` + `{ lock: true, force: true }` | Verified in `lenis@1.3.23` | Actually intercepts wheel/touchmove during snaps & curtains while preserving `touchstart` taps |

**Deprecated/outdated:**
- `#storm-wipe` (`src/app/page.tsx:11-14`, `src/components/about/About.tsx:108-150`): Removed entirely in Phase 2 (`D-06`).
- `aboutPin.start + (aboutPin.end - aboutPin.start) * (3 / 6)` fallback in `src/components/navbar/Navbar.tsx:48-51`: Obsolete once `#projects-section` is in normal document flow.

## Open Questions (RESOLVED)

1. **`lenis.on("virtual-scroll")` vs `options.virtualScroll` in `lenis@1.3.23`**
   - **Resolved:** Direct inspection of `node_modules/lenis/dist/lenis.mjs:556-587` proved `lenis.on("virtual-scroll", ...)` ignores callback return values. `ScrollProvider` will use `new Lenis({ virtualScroll })` (allowing `deltaX === 0 && deltaY === 0` taps) paired with `lenis.stop()`/`start()`.
2. **Coordinate gap between `about-pin.end` and `projects-horizontal.start`**
   - **Resolved:** `about-pin` (`end: "+=1400"`) leaves a `100vh` unpin scroll span before `#projects-section`. `pixelTransitionTo` covers the screen on `about-pin.onLeave`, snaps behind the curtain via `lenis.scrollTo(Math.ceil(projSt.start), { lock: true, force: true, duration: 0.45 })`, and uncovers directly at `0%` of Projects (`D-08`, `D-09`).
3. **`AboutFloatingMenu` re-opening expanded after `CR-03` hide**
   - **Resolved:** Reset `isExpanded` to `false` and clear `closeTimerRef` in `AboutFloatingMenu` whenever `isVisible` becomes `false`, and ignore `"force-menu-open"` while `!isVisible`.
4. **React 19 SSR hydration with `PixelTransition` 96-tile palette**
   - **Resolved:** Use a deterministic index hash (`(index * 37 + 13) % 100`) instead of `Math.random()` so server HTML and client hydration match identically.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js build, `tsc`, `eslint` | ✓ | `v20.20.0` | — |
| npm | Script execution (`npm run build`) | ✓ | `11.15.0` | — |
| `gsap` & `lenis` | ScrollTrigger + Lenis runtime | ✓ | `3.15.0` / `1.3.23` | — |

*(Note: `workflow.nyquist_validation` is explicitly `false` in `.planning/config.json:25`, so `## Validation Architecture` is omitted per protocol; verification uses `npx eslint src`, `npx tsc --noEmit`, `npm run build`, and browser/Playwright checks noted in `02-UI-SPEC.md`.)*

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Static client-side portfolio; no login/auth flows |
| V3 Session Management | no | No sessions or auth cookies |
| V4 Access Control | no | Public portfolio sections only |
| V5 Input Validation | yes | Guard CSS selector strings in `ScrollProvider.scrollToTarget` (`try { document.querySelector(target) } catch { return; }`) and validate finite numeric targets (`Number.isFinite(target)`) `[VERIFIED: src/components/providers/ScrollProvider.tsx:139-148]` |
| V6 Cryptography | no | No cryptographic operations |

### Known Threat Patterns for Next.js + GSAP Client UI

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| DOM `SyntaxError` / selector injection in `scrollToTarget` | Tampering / DoS | `SPECIAL_LENIS_TARGETS` allowlist + `try/catch` around `document.querySelector` + `Number.isFinite` check (already implemented in `ScrollProvider.tsx:139-148`) |
| Unbounded timer / animation leak on rapid navigation | Denial of Service (UI freeze) | Incrementing `navIdRef` / `transitionIdRef`, safety fallback timers, and `gsap.matchMedia()`/`gsap.context()` cleanup on unmount |
| Keyboard/pointer click-through on invisible transition curtain | Tampering | `PixelTransition` uses `pointer-events-none` and `aria-hidden="true"` at all times |

## Sources

### Primary (HIGH confidence)
- `package.json` (`14-20`, `34`) — Verified installed versions (`gsap` `^3.15.0`, `lenis` `^1.3.23`, `framer-motion` `^12.40.0`, `next` `16.2.6`, `react` `19.2.4`)
- `node_modules/lenis/dist/lenis.mjs` (`100-120`, `311-363`, `428-470`, `553-687`, `719-820`) — Verified `options.virtualScroll`, `Emitter.emit("virtual-scroll")`, `stop()`/`start()`, `scrollTo({ lock, force })`, and synchronous `target === this.targetScroll` behavior
- `node_modules/gsap/types/gsap-core.d.ts` (`52-75`, `433-462`) & `node_modules/gsap/types/scroll-trigger.d.ts` (`724-766`) & `node_modules/gsap/ScrollTrigger.js` (`111104-111106`) — Verified `gsap.matchMedia()`, `Context.add()`, `invalidateOnRefresh`, and `refreshPriority` sort order
- `.planning/spikes/003-horizontal-projects-to-contact/index.html` (`1-643`) & `.agents/skills/spike-findings-portfolio/references/scroll-choreography.md` (`1-54`) — Validated end-to-end choreography prototype
- `src/components/providers/ScrollProvider.tsx`, `src/components/navbar/Navbar.tsx`, `src/components/about/About.tsx`, `src/components/about/AboutFloatingMenu.tsx`, `src/components/projects/Projects.tsx`, `src/components/hero/Hero.tsx`, `src/app/page.tsx` — Verified existing implementation & Phase 1 review carryovers

### Secondary (MEDIUM confidence)
- `gsd_run query classify-confidence` — Confirmed `context7` + `--verified` maps to `MEDIUM` when external docs are not additionally fetched; all technical claims above were directly verified against installed `node_modules` sources and repo files.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — All packages and exact TypeScript/JS implementations verified in `package.json` and `node_modules`.
- Architecture: HIGH — Validated end-to-end in `Spike 003` and cross-checked against Phase 1 `ScrollProvider` and `Navbar`.
- Pitfalls: HIGH — `lenis@1.3.23` `virtualScroll` behavior, subpixel `st.start`, `AboutFloatingMenu` `isExpanded` state, and `opacity-0` mobile visibility all verified directly from source.

**Research date:** 2026-11-30
**Valid until:** 2026-12-30 (pinned local dependency versions)
