---
phase: 02-scroll-choreography-horizontal-projects
reviewed: 2026-11-30T02:07:00Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - src/components/providers/ScrollProvider.tsx
  - src/components/ui/PixelTransition.tsx
  - src/app/page.tsx
  - src/components/hero/Hero.tsx
  - src/components/navbar/Navbar.tsx
  - src/components/about/About.tsx
  - src/components/about/AboutFloatingMenu.tsx
  - src/components/projects/Projects.tsx
  - src/components/projects/Project1.tsx
  - src/components/projects/Project2.tsx
  - src/components/projects/Project3.tsx
findings:
  critical: 3
  warning: 8
  info: 5
  total: 16
  necessity: 0
status: issues_found
---

# Phase 2: Code Review Report

**Reviewed:** 2026-11-30T02:07:00Z
**Depth:** standard
**Files Reviewed:** 11
**Status:** issues_found

## Summary

Reviewed all 11 Phase 2 source files changed across Wave 1 (`541d7bb`) and Wave 2 (`650c8ee`), cross-checking Lenis `1.3.23` runtime behavior (`node_modules/lenis/dist/lenis.mjs`), GSAP `ScrollTrigger` ordering, React 19 state/effect lifecycles, and the compiled Tailwind CSS v4 output (`.next/static/chunks/04.tj4op5mzp_.css`). `npx tsc --noEmit` and `npx eslint src` both pass with zero errors, and the desktop core scroll choreography (`ScrollProvider`, `PixelTransition`, `refreshPriority` ordering, `Navbar` target resolution) is well-structured.

However, **3 Critical** defects and **8 Warnings** were found:
1. **Desktop `prefers-reduced-motion: reduce` completely hides Projects 2 and 3** due to Tailwind v4 `@media` rule ordering (`md:*` rules are emitted after `motion-reduce:*` rules and override them).
2. **Interrupted About tab switching** (`split` → `resume` → `split` within 350ms) kills the exit tween without resetting styles, leaving the active tab stuck invisible/blurred.
3. **`AboutFloatingMenu` `onFocus` + `onClick` conflict** breaks tap-to-open on touch devices.

No necessity findings (`necessity: 0`) were identified after checking against `.agents/gsd-core/references/necessity-review.md` and `GEMINI.md` conventions.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: Desktop `prefers-reduced-motion: reduce` clips Project 2 and Project 3 off-screen

**File:** `src/components/projects/Projects.tsx:144,150,159,164` (also `src/components/projects/Project1.tsx:4`, `src/components/projects/Project2.tsx:4`, `src/components/projects/Project3.tsx:4`)
**Issue:** In the compiled Tailwind CSS v4 stylesheet (`.next/static/chunks/04.tj4op5mzp_.css`), `@media (prefers-reduced-motion:reduce)` is emitted at byte ~43,920 **before** `@media (min-width:48rem)` (`md:`) at byte ~44,850, with equal selector specificity `(0, 1, 0)`. Consequently, on desktop (`>= 768px`) with `prefers-reduced-motion: reduce` enabled:
- `md:h-screen` and `md:overflow-hidden` override `motion-reduce:h-auto` and `motion-reduce:overflow-visible` (`Projects.tsx:144`)
- `md:h-full`, `md:w-max`, and `md:flex-row` override `motion-reduce:h-auto`, `motion-reduce:w-full`, and `motion-reduce:flex-col` (`Projects.tsx:159`)
- `md:w-screen` overrides `motion-reduce:w-full` (`Projects.tsx:164`)
- `md:inline-flex` overrides `motion-reduce:hidden` (`Projects.tsx:150`)
- `md:h-full md:min-h-full md:border-r md:border-b-0` overrides `motion-reduce:min-h-[70vh] motion-reduce:border-r-0 motion-reduce:border-b` (`Project1.tsx:4`, `Project2.tsx:4`, `Project3.tsx:4`)

Because `Projects.tsx:44-47` also skips GSAP horizontal pinning when `reduceMotion` is `true`, the three project panels render horizontally inside a `100vh` `overflow: hidden` container with no scrolling mechanism—making **Project 2: Suggapanchhi** and **Project 3: MetaGuard** completely invisible and unreachable.
**Fix:** Use combined variant classes (`motion-reduce:md:...` or `md:motion-reduce:...` / `motion-safe:md:...`) or drive the reduced-motion layout classes from `isReducedMotion`:
```tsx
// src/components/projects/Projects.tsx
<section
  id="projects-section"
  ref={sectionRef}
  className="relative z-30 min-h-screen w-full overflow-visible bg-[#0f2854] motion-safe:md:h-screen motion-safe:md:overflow-hidden"
>
  ...
  <span className="hidden items-center rounded-full border border-[#22d3ee]/30 bg-[#0f2854]/80 px-3 py-1 text-sm text-[#22d3ee] motion-safe:md:inline-flex">
    {progressPct}%
  </span>
  ...
  <div
    ref={trackRef}
    id="projects-track"
    className="flex w-full flex-col motion-safe:md:h-full motion-safe:md:w-max motion-safe:md:flex-row motion-safe:md:items-center"
  >
    {projectPanels.map(({ id, Component }) => (
      <div
        key={id}
        className="flex min-h-[70vh] w-full shrink-0 motion-safe:md:h-full motion-safe:md:w-screen"
      >
        <Component />
      </div>
    ))}
  </div>
</section>
```
Apply the same `motion-safe:md:...` pattern to `Project1.tsx:4`, `Project2.tsx:4`, and `Project3.tsx:4`.

### CR-02: Interrupted About tab switch leaves content stuck invisible and blurred

**File:** `src/components/about/About.tsx:183-214`
**Issue:** When switching from tab A to tab B, the effect at lines 183-214 starts a `0.35s` exit tween on `rootRef.current` (`opacity: 0, y: 40, scale: 0.95, filter: "blur(8px)"`). If the user clicks back to tab A before `0.35s` elapses:
1. Effect cleanup runs `isCancelled = true` and `gsap.killTweensOf(currentRoot)`, freezing `rootRef.current` mid-tween (partially or fully transparent and blurred).
2. The re-executed effect hits `if (activePersonality === renderedPersonality) return;` and exits early.
3. The entry effect at line 216 only depends on `[renderedPersonality, hasEntered, isReducedMotion]`, so it does not re-run.

The active About view stays frozen at partial/zero opacity and blurred, and re-clicking the active tab button has no effect.
**Fix:** Restore `rootRef.current` (or replay the entry state) when `activePersonality === renderedPersonality` after a cancelled exit tween:
```tsx
// src/components/about/About.tsx
useEffect(() => {
  if (activePersonality === renderedPersonality) {
    if (hasEntered && rootRef.current) {
      gsap.killTweensOf(rootRef.current);
      gsap.set(rootRef.current, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
      });
    }
    return;
  }
  // ...existing exit tween...
}, [activePersonality, renderedPersonality, hasEntered, isReducedMotion]);
```

### CR-03: `onFocus` + `onClick` conflict prevents opening `AboutFloatingMenu` by tap on touch devices

**File:** `src/components/about/AboutFloatingMenu.tsx:126,130-140`
**Issue:** The wrapper `<div id="about-floating-menu">` registers `onFocus={openMenu}` (`line 126`), while the avatar toggle `<button>` inside it registers `onClick={() => setIsExpanded((value) => !value)}` (`line 138`). On touch devices (where `onMouseEnter` does not precede a tap) or when clicking the collapsed button before hovering the container, browsers dispatch `focus` before `click`:
1. `onFocus` bubbles to the wrapper and calls `openMenu()` → `setIsExpanded(true)`.
2. Immediately afterward, `onClick` runs `setIsExpanded((value) => !value)` against the newly `true` state and flips `isExpanded` right back to `false`.

Tapping the floating pill on mobile/tablet flashes or leaves it collapsed instead of opening the tab switcher.
**Fix:** Distinguish pointer/touch activation from keyboard focus (`:focus-visible` or `pointerDown` ref), or only auto-expand via `onFocus` when the focus event originated from keyboard navigation rather than a pointer tap on the toggle button:
```tsx
// Track pointer interaction so touch/click focus doesn't pre-open before onClick toggles
const isPointerFocusRef = useRef(false);

// On wrapper div:
onPointerDown={() => {
  isPointerFocusRef.current = true;
}}
onFocus={() => {
  if (!isPointerFocusRef.current) {
    openMenu();
  }
  isPointerFocusRef.current = false;
}}
```

## Warnings

### WR-01: `About` section clips under `prefers-reduced-motion: reduce` on shorter desktop viewports

**File:** `src/components/about/About.tsx:289`
**Issue:** Identical Tailwind CSS v4 `@media` ordering issue as `CR-01`: `md:h-screen md:overflow-hidden` overrides `motion-reduce:h-auto motion-reduce:overflow-visible` at `>= 768px`. On shorter desktop viewports (e.g., 720px height) with `prefers-reduced-motion: reduce`, unpinned content in `AboutResume` (`min-h-[460px]` + `paddingTop: 180px`) or `AboutSplit` can be clipped vertically.
**Fix:** Use `motion-safe:md:h-screen motion-safe:md:overflow-hidden` on `#about-section`:
```tsx
className="noise relative z-30 flex min-h-screen items-center justify-center overflow-x-hidden bg-[#0f2854] motion-safe:md:h-screen motion-safe:md:overflow-hidden"
```

### WR-02: Fast upward scroll or `Home`/`PageUp` to top of Hero leaves `activeZone` stuck at `"about"`

**File:** `src/components/hero/Hero.tsx:40-75`
**Issue:** In `hero-snap`, the upward snap branch checks `self.progress <= 0.95 && self.progress > 0.02 && activeZoneRef.current === "about"`. If a visitor at `About` (`activeZoneRef.current === "about"`) presses `Home`/`PageUp`, drags the scrollbar, or flicks fast enough to land at `scroll <= 0.02 * heroHeight` (`0–18px` on a 900px screen), `self.progress > 0.02` is `false` and `hero-snap` has no `onLeaveBack` callback. `activeZoneRef.current` stays `"about"` while at `scroll = 0`, which breaks the downward `Hero → About` auto-snap (`activeZoneRef.current === "hero"` is `false`) until the user scrolls all the way to `#about-section`.
**Fix:** Add `onLeaveBack` (or reset `activeZone` when `progress <= 0.02` while `direction === -1`):
```tsx
ScrollTrigger.create({
  id: "hero-snap",
  trigger: sectionRef.current,
  start: "top top",
  end: "bottom top",
  refreshPriority: 3,
  onLeaveBack: () => {
    if (
      !isProgrammaticNavRef.current &&
      !isSnappingRef.current &&
      !isTransitioningRef.current
    ) {
      setActiveZone("hero");
    }
  },
  onUpdate: (self) => { ... },
});
```

### WR-03: 5% upward scroll dead zone between `About` and `Hero` hides `About` content prematurely

**File:** `src/components/hero/Hero.tsx:66-73` (and `src/components/about/About.tsx:160-165`)
**Issue:** `about-pin.onLeaveBack` fires as soon as scroll moves `1px` above `#about-section` (`< 900px` on a 900px viewport), immediately hiding `AboutFloatingMenu` and reversing `activeTimelineRef` to `autoAlpha: 0`. However, `hero-snap` waits until `self.progress <= 0.95` (`<= 855px`) before snapping back to `Hero`. If a user stops a gentle upward scroll in that `856–899px` band, `#about-section` fills >95% of the viewport as an empty dark-blue backdrop with the menu hidden and `activeZone` still `"about"`.
**Fix:** Either raise the upward snap threshold in `Hero.tsx` closer to `0.98–0.99` (or trigger `snapWithCooldown(0, "hero", 300)` when `about-pin.onLeaveBack` fires outside transitions/programmatic nav), or delay reversing `activeTimelineRef` until `Hero` snap starts.

### WR-04: `#about-floating-menu` pulse tween permanently removes its Tailwind box-shadow

**File:** `src/components/about/About.tsx:131-145`
**Issue:** `gsap.fromTo("#about-floating-menu", { boxShadow: "0px 0px 0px rgba(34,211,238,0)" }, { boxShadow: "0px 0px 32px rgba(34,211,238,0.85)", yoyo: true, repeat: 3, ... })` ends on the reverse pass (`0px 0px 0px rgba(34,211,238,0)`) and leaves that inline `box-shadow` style attached to `#about-floating-menu`. This permanently overrides the Tailwind `shadow-[0_4px_34px_rgba(34,211,238,0.35),inset_...]` styling after the first scroll pulse.
**Fix:** Add `clearProps: "boxShadow"` in the `to` vars (and in cleanup if killed mid-tween):
```tsx
gsap.fromTo(
  "#about-floating-menu",
  { boxShadow: "0px 0px 0px rgba(34,211,238,0)" },
  {
    boxShadow: "0px 0px 32px rgba(34,211,238,0.85)",
    yoyo: true,
    repeat: 3,
    duration: 0.18,
    ease: "power2.out",
    clearProps: "boxShadow",
  },
);
```

### WR-05: Hidden `AboutFloatingMenu` keeps focusable buttons inside an `aria-hidden="true"` container

**File:** `src/components/about/AboutFloatingMenu.tsx:111,130-178`
**Issue:** When `isVisible` is `false` (throughout `Hero`, `Projects`, and `Contact`), `#about-floating-menu` sets `aria-hidden="true"` and `pointer-events-none opacity-0`, but its four `<button>` descendants remain in the document tab order (`tabIndex` is not `-1` and `inert` is not set). Keyboard and screen-reader users can tab into invisible buttons inside an `aria-hidden` region (WCAG 4.1.2 / ARIA violation).
**Fix:** Add `inert={!isVisible}` on the container `div` (supported in React 19) and/or `tabIndex={isVisible ? 0 : -1}` on the buttons:
```tsx
<div
  ref={containerRef}
  id="about-floating-menu"
  aria-hidden={!isVisible}
  inert={!isVisible}
  ...
>
```

### WR-06: `Navbar` hides navigation links on `< 768px` with no mobile menu fallback

**File:** `src/components/navbar/Navbar.tsx:84-98`
**Issue:** `<nav aria-label="Primary navigation" className="hidden items-center gap-10 md:flex">` hides `Home`, `About`, `Projects`, and `Contact` on mobile viewports (`< 768px`) without providing a mobile menu/drawer toggle, leaving mobile visitors with no navigation links to `About` or `Projects`.
**Fix:** Render a responsive compact nav row or accessible mobile menu button on `< 768px` that invokes `handleScroll` for all four destinations.

### WR-07: `ScrollProvider` effect cleanup resets `activeZoneRef` without resetting `activeZone` state

**File:** `src/components/providers/ScrollProvider.tsx:129,177-276`
**Issue:** `useReducedMotion()` from `framer-motion` starts as `null` (`false`) on initial render and flips to `true` after hydration when reduced motion is enabled, causing `useEffect(..., [isReducedMotion])` to destroy and recreate `Lenis` on mount (or whenever OS reduced-motion preference toggles mid-session). Cleanup line 268 resets `activeZoneRef.current = "hero"` without calling `setActiveZoneState("hero")`, leaving `activeZone` React state out of sync with `activeZoneRef.current` if toggled while in another zone.
**Fix:** Either keep `isReducedMotion` in a ref read inside `Lenis` callbacks / `ScrollProvider` methods (avoiding destroying `Lenis` on `isReducedMotion` toggle, or syncing `lenis.options.smoothWheel = !isReducedMotion` in a lightweight effect), or sync `setActiveZoneState("hero")` alongside `activeZoneRef.current = "hero"` if full teardown is kept.

### WR-08: Unchecked `isProgrammaticNavRef` in `Projects` `onLeave`/`contact-trigger` and missing mobile zone sync

**File:** `src/components/projects/Projects.tsx:44-47,87-89,115-124`
**Issue:**
1. `projects-horizontal`'s `onLeave` (`lines 87-89`) calls `setActiveZone("contact")` unconditionally, and `contact-trigger` (`lines 115-124`) only checks `!isTransitioningRef.current`, omitting the `!isProgrammaticNavRef.current` guard used by `onEnter`, `onEnterBack`, and `onLeaveBack`.
2. On mobile (`< 768px`) or `prefers-reduced-motion: reduce`, `Projects.tsx:44-47` returns early without creating any zone-tracking `ScrollTrigger`, so `activeZone` remains `"about"` when scrolling through `Projects` and `Contact`.
**Fix:** Guard `onLeave` and `contact-trigger` with `!isProgrammaticNavRef.current && !isTransitioningRef.current`, and add lightweight unpinned `ScrollTrigger` zone listeners in the mobile/reduced-motion branch (mirroring `About.tsx:69-83`).

## Info

### IN-01: Mobile `AboutSplit` entry animation plays immediately on mount off-screen

**File:** `src/components/about/About.tsx:64-85`
**Issue:** On mobile (`< 768px`) with `prefers-reduced-motion: reduce` off, `About.tsx:65-67` sets `hasEnteredRef.current = true`, `isInAboutRef.current = true`, and `setHasEntered(true)` immediately on mount. This runs the 2-second `playSplitEntry` animation while the user is still at Hero (or behind `DevelopmentSplash`) rather than when `#about-section` enters the viewport.
**Fix:** Trigger `setHasEntered(true)` inside the mobile `ScrollTrigger` `onEnter` callback (just like desktop) or snap `.progress(1)` on mobile if immediate visibility is intended.

### IN-02: Unreachable empty-state fallback in `Projects`

**File:** `src/components/projects/Projects.tsx:155-180`
**Issue:** `projectPanels` (`lines 11-15`) is a hardcoded 3-element module-private constant (`[Project1, Project2, Project3]`), so `projectPanels.length > 0` is always `true` and the empty-state JSX (`lines 170-180`) is unreachable dead code.
**Fix:** Remove the unreachable ternary fallback or wire `projectPanels` as a prop/data input if dynamic empty states are planned.

### IN-03: Multiple `<h1>` headings across Hero and Project panels

**File:** `src/components/projects/Project1.tsx:5` (also `src/components/projects/Project2.tsx:5`, `src/components/projects/Project3.tsx:5`)
**Issue:** Each project panel renders an `<h1>` heading alongside `Hero.tsx:110` (`<h1>SACHIN</h1>`), creating four `<h1>` elements on the page and weakening landmark heading hierarchy.
**Fix:** Change the project card titles from `<h1>` to `<h2>` (while preserving styling).

### IN-04: Avatar spin animation in `AboutFloatingMenu` ignores `prefers-reduced-motion`

**File:** `src/components/about/AboutFloatingMenu.tsx:147`
**Issue:** `animate-spin` runs continuously on the mini avatar even when the visitor has enabled `prefers-reduced-motion: reduce`.
**Fix:** Add `motion-reduce:animate-none` to the `<Image>` class list.

### IN-05: Minor type-cast and import naming inconsistencies

**File:** `src/components/navbar/Navbar.tsx:29` (also `src/components/about/AboutFloatingMenu.tsx:50`, `src/app/page.tsx:6`)
**Issue:** `useLiquidGlass<T>` is already generic, so `useLiquidGlass<HTMLButtonElement>(...)` / `useLiquidGlass<HTMLDivElement>(...)` avoids manual `as React.RefObject<...>` casts. In `src/app/page.tsx:6`, `Projects` is imported under the singular alias `Project`.
**Fix:** Pass explicit type parameters to `useLiquidGlass<HTMLButtonElement>` / `useLiquidGlass<HTMLDivElement>` and import `Projects` consistently.

---

_Reviewed: 2026-11-30T02:07:00Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
