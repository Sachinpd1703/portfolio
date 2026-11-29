---
phase: 01-scroll-foundation-navigation
reviewed: 2026-11-30T03:24:00Z
depth: deep
files_reviewed: 8
files_reviewed_list:
  - src/lib/gsap.ts
  - src/components/providers/ScrollProvider.tsx
  - src/app/layout.tsx
  - src/components/ui/DevelopmentSplash.tsx
  - src/components/navbar/Navbar.tsx
  - src/app/page.tsx
  - src/components/about/About.tsx
  - src/components/projects/Projects.tsx
findings:
  critical: 5
  warning: 8
  info: 4
  total: 17
  necessity: 1
status: issues_found
---

# Phase 1: Code Review Report

**Reviewed:** 2026-11-30T03:24:00Z
**Depth:** deep
**Files Reviewed:** 8
**Status:** issues_found

## Summary

Deep cross-file review of all 8 Phase 1 files across Wave 1 (`d789c04`) and Wave 2 (`251b56d`), cross-referenced against `lenis@1.3.23` (`node_modules/lenis/dist/lenis.mjs`), `gsap@3.15.0` (`node_modules/gsap/ScrollTrigger.js`), `src/hooks/useLiquidGlass.ts`, `src/components/about/AboutFloatingMenu.tsx`, and `src/components/hero/Hero.tsx`. Static checks (`npx eslint src` and `npx tsc --noEmit`) pass with exit code `0`, and `src/lib/gsap.ts` cleanly consolidates client-side `ScrollTrigger` registration.

However, adversarial tracing revealed **5 Critical** runtime/choreography defects, **8 Warnings** (including **1 necessity** finding), and **4 Info** items:
- `ScrollProvider.scrollToTarget` can permanently wedge `isProgrammaticNavRef.current = true` on interruption (`stop()`, middle-click `reset()`, `isReducedMotion` re-init, or `options.force: false`), clears `isProgrammaticNavRef.current` before ScrollTrigger's delayed `snap` callbacks fire, and allows programmatic scrolling behind the locked splash screen.
- `Navbar` targets `2/6` (`0.333`) for `Projects`, landing at the end of Stage 1 where `Projects` is still `autoAlpha: 0` and Panel 1 is off-screen at `x: "100vw"`.
- `AboutFloatingMenu` visibility (`isMenuVisible`) is never reset in `About.tsx`'s `onLeave` or `onLeaveBack`, leaving the fixed menu floating visibly over Hero.
- `DevelopmentSplash` passes a conditional `<motion.button ref={buttonRef}>` to `useLiquidGlass`, which never attaches because `useLiquidGlass` does not re-run when `isInitialized` flips `true`.
- `Projects` mounts an opaque `z-50 pointer-events-auto` overlay until `useEffect` sets `autoAlpha: 0`.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: `isProgrammaticNavRef` can get permanently stuck `true` and clears before ScrollTrigger snap timers settle

**File:** `src/components/providers/ScrollProvider.tsx:118-156` (verified against `node_modules/lenis/dist/lenis.mjs:99-101, 553-555, 647-653, 680-687, 719-720, 804-813`)
**Issue:**
1. `scrollToTarget` sets `isProgrammaticNavRef.current = true` (line 138) and only resets it inside `instance.scrollTo`'s `onComplete` callback (lines 147-150). In `lenis@1.3.23`, `onComplete` is **never called** if:
   - The animation is aborted by `instance.stop()`, middle-click (`onPointerDown` `button === 1` -> `this.reset()` -> `this.animate.stop()`), or `instance.destroy()` (e.g., if `isReducedMotion` toggles mid-scroll).
   - A caller passes `options = { force: false }` while `instance.isStopped || instance.isLocked` is `true` (e.g., while another `lock: true` programmatic scroll is running or splash is locked), because `...options` overrides `force: true` and `lenis.scrollTo` returns early at `lenis.mjs:720`.
   Once `onComplete` is skipped, `isProgrammaticNavRef.current` stays `true` permanently, disabling all ScrollTrigger snapping in `About.tsx:60` and `Projects.tsx:46` as well as `#storm-wipe` in `About.tsx:123`.
2. Even on normal completion, `lenis.mjs:806-807` calls `this.emit()` (which triggers `ScrollTrigger.update()`) immediately before `onComplete?.(this)` sets `isProgrammaticNavRef.current = false`. ScrollTrigger's snap timers run after `delay: 0.1` (`About.tsx:62`) and `delay: 0.05` (`Projects.tsx:56`), by which time `isProgrammaticNavRef.current` is already `false`, allowing post-navigation snapping to fire unexpectedly.
3. Because `force: true` is passed unconditionally without checking `isSplashLockedRef.current`, keyboard-activated links behind the splash dialog can scroll the locked document.

**Fix:**
```ts
if (isSplashLockedRef.current) return;

if (typeof target === "string" && !SPECIAL_LENIS_TARGETS.has(target)) {
  try {
    if (!document.querySelector(target)) return;
  } catch {
    return;
  }
}

const effectiveForce = options?.force ?? true;
if ((instance.isStopped || instance.isLocked) && !effectiveForce) {
  return;
}

const navId = ++navIdRef.current;
isProgrammaticNavRef.current = true;
ScrollTrigger.getAll().forEach((st) => st.getTween(true)?.kill());

const releaseNavLock = () => {
  if (navId === navIdRef.current) {
    isProgrammaticNavRef.current = false;
  }
};

instance.scrollTo(target, {
  lock: true,
  force: true,
  duration: 1.0,
  immediate: isReducedMotion,
  ...options,
  onComplete: (inst) => {
    // Wait past ScrollTrigger snap delays (0.05s-0.1s) before re-enabling snap
    window.setTimeout(releaseNavLock, 150);
    options?.onComplete?.(inst);
  },
});
// Also reset isProgrammaticNavRef.current = false in ScrollProvider's useEffect cleanup
// and via a safety fallback timer exceeding duration.
```

---

### CR-02: Navbar `Projects` link scrolls to `2/6` (`0.333`) where `Projects` is invisible (`autoAlpha: 0`)

**File:** `src/components/navbar/Navbar.tsx:43-56` (cross-referenced with `src/components/projects/Projects.tsx:49-71, 126`)
**Issue:** In `Projects.tsx`, the 6-unit timeline spends `t = 0..2` (`0..0.333`) waiting during the About interaction window (`duration: 2`). Stage 2 fades `sectionRef` from `autoAlpha: 0 -> 1` and slides `panel1Ref` from `x: "100vw" -> 0` over `t = 2..3` (`0.333..0.5`). As documented in `Projects.tsx:49-50`, `0.333` is `"About ends"` and `0.5` (`3/6`) is `"Panel 1 active"`. `Navbar.tsx:50` targets `aboutPin.start + (aboutPin.end - aboutPin.start) * (2 / 6)`, which lands at `t = 2.0` where `Projects` is still hidden (`autoAlpha: 0`) and Panel 1 is off-screen (and due to CR-01's snap delay race, `Projects.tsx` snaps 2px back to `0.333`). Additionally, the fallback selector `#projects-section` at `Navbar.tsx:53` does not exist anywhere in `Projects.tsx`.

**Fix:**
```ts
} else if (targetId === "projects") {
  const horizontalSt = ScrollTrigger.getById("projects-horizontal");
  if (horizontalSt) {
    target = horizontalSt.start;
  } else {
    const aboutPin = ScrollTrigger.getById("about-pin");
    if (aboutPin) {
      // 3/6 (0.5) corresponds to Panel 1 fully slid in and Projects visible
      target = aboutPin.start + (aboutPin.end - aboutPin.start) * (3 / 6);
    } else {
      target =
        document.getElementById("projects-section") ??
        document.getElementById("about-section");
    }
  }
}
```
And add `id="projects-section"` to `<section ref={sectionRef} ...>` in `src/components/projects/Projects.tsx:126` if the fallback selector is kept.

---

### CR-03: `AboutFloatingMenu` is never hidden in `onLeave` / `onLeaveBack`, leaving it floating over Hero

**File:** `src/components/about/About.tsx:75-156` (cross-referenced with `src/components/about/AboutFloatingMenu.tsx:90-100`, `src/components/hero/Hero.tsx:20`)
**Issue:** `about-pin` calls `setIsMenuVisible(true)` in `onEnter` (line 76) and `onEnterBack` (line 104), but never calls `setIsMenuVisible(false)` in `onLeave` (line 119) or `onLeaveBack` (line 152). Once the user visits or scrolls past `#about-section`, `isMenuVisible` stays `true` permanently. Because `#about-section` has `z-30` (`About.tsx:272`) while `#hero-section` has `z-0` (`Hero.tsx:20`), scrolling back up to Hero leaves the `fixed bottom-8 left-8 z-50` `AboutFloatingMenu` visibly rendered and clickable on top of the Hero section.

**Fix:**
```ts
onEnter: () => {
  if (!isProgrammaticNavRef.current) {
    setIsMenuVisible(true);
  }
  ...
},
onEnterBack: () => {
  if (!isProgrammaticNavRef.current) {
    setIsMenuVisible(true);
  }
  ...
},
onLeave: () => {
  setIsMenuVisible(false);
  activeTimelineRef.current?.timeScale(1.5).reverse();
  ...
},
onLeaveBack: () => {
  setIsMenuVisible(false);
  activeTimelineRef.current?.timeScale(1.5).reverse();
  hasPulsed = false;
},
```

---

### CR-04: `DevelopmentSplash` "Enter Portfolio" button never receives `useLiquidGlass` effect due to conditional mount

**File:** `src/components/ui/DevelopmentSplash.tsx:13-20, 116-145` (cross-referenced with `src/hooks/useLiquidGlass.ts:203-269`)
**Issue:** `DevelopmentSplash` initializes `buttonRef = useLiquidGlass(...)` unconditionally at the top level (lines 13-20), while `<motion.button ref={buttonRef}>` is conditionally rendered inside `{isInitialized && (...)}` (lines 116-145). On initial mount `isInitialized` is `false`, so `buttonRef.current` is `null`. Inside `useLiquidGlass.ts:204-205`, `useEffect` returns early when `!elementRef.current`, and its dependency array `[elementRef, ...]` does not re-trigger when `isInitialized` changes to `true`. As a result, neither Chromium SVG displacement nor Safari/Firefox `fallbackBlur` is ever applied to the Enter button.

**Fix:** Move `useLiquidGlass` and `<motion.button>` into a dedicated child component (e.g. `SplashContent`) rendered inside `{isInitialized && <SplashContent ... />}` so `useLiquidGlass`'s mount effect runs when the `<button>` DOM node actually exists:
```tsx
function SplashEnterButton({ onEnter }: { onEnter: () => void }) {
  const buttonRef = useLiquidGlass({
    scale: -80,
    chroma: 4,
    border: 0.1,
    blur: 3,
    saturate: 1.5,
    fallbackBlur: 8,
  }) as React.RefObject<HTMLButtonElement>;

  return (
    <motion.button ref={buttonRef} onClick={onEnter} ...>
      Enter Portfolio
    </motion.button>
  );
}
```

---

### CR-05: `Projects` renders an opaque `z-50 pointer-events-auto` full-screen shield before `useEffect` runs

**File:** `src/components/projects/Projects.tsx:25, 126-135`
**Issue:** `<section ref={sectionRef}>` has `fixed inset-0 ... z-50` with no initial CSS `invisible` or `opacity-0` class, relying solely on `gsap.set(sectionRef.current, { autoAlpha: 0 })` inside `useEffect` (line 25) to hide itself. Meanwhile, its child `<div ref={slideContainerRef}>` has `pointer-events-auto h-full w-full bg-[#0f2854]` (line 134). During SSR and initial paint prior to hydration/`useEffect` (directly visible to repeat visitors when `DevelopmentSplash` is skipped), `Projects` paints an opaque `#0f2854` full-viewport shield over Hero at `z-50` and captures pointer events.

**Fix:**
```tsx
<section
  id="projects-section"
  ref={sectionRef}
  className="invisible pointer-events-none fixed inset-0 z-50 h-screen w-full overflow-hidden bg-transparent opacity-0"
>
```

---

## Warnings

### WR-01: `DevelopmentSplash` `role="dialog" aria-modal="true"` lacks focus management and focus trapping

**File:** `src/components/ui/DevelopmentSplash.tsx:102-150`
**Issue:** While `DevelopmentSplash` declares `role="dialog"` and `aria-modal="true"`, it neither moves focus into the dialog when initialized nor traps `Tab` / `Shift+Tab` inside the modal. Keyboard users can tab out of the dialog onto underlying `Navbar` links (`z-[999]`) and trigger navigation behind the splash overlay.
**Fix:** Focus the `"Enter Portfolio"` button (or dialog container) once `isInitialized && isVisible`, trap `Tab`/`Shift+Tab` between focusable controls within `shieldRef.current`, or toggle `inert` on `<main>` while `isSplashLocked` is `true`.

### WR-02: `<head>` inline script skips adding `splash-active` if `localStorage` throws or `devSplashData` is `"null"` / invalid JSON

**File:** `src/app/layout.tsx:24-41`
**Issue:** `document.documentElement.classList.add('splash-active')` (lines 38-40) sits inside the same `try { ... } catch (e) {}` block as `localStorage.getItem` and `const { timestamp } = JSON.parse(visitData)`. If storage access throws (e.g., restricted browser privacy settings) or `devSplashData` holds `"null"` or malformed JSON, execution jumps to `catch (e) {}` and skips adding `splash-active`, causing a pre-hydration flash of underlying content.
**Fix:** Scope the `try/catch` strictly around `localStorage` reading and `JSON.parse` (with a non-null object check `parsed && typeof parsed === "object"`), and execute `if (shouldShow) { document.documentElement.classList.add('splash-active'); }` outside the `try/catch`.

### WR-03: `About.tsx` ScrollTrigger callback tweens/timelines are outside `gsap.context()` and can leak or conflict

**File:** `src/components/about/About.tsx:89-99, 108-117, 128-149, 159-162`
**Issue:** `gsap.fromTo("#about-floating-menu", ...)` in `onUpdate`, `gsap.to("#storm-wipe", ...)` in `onEnterBack`, and `stormTl = gsap.timeline()` in `onLeave` are created inside callbacks after `gsap.context(() => { ... }, sectionRef)` finishes, so `context.revert()` on unmount does not revert or kill them (and `#storm-wipe` is outside `sectionRef`). Additionally, `onLeave` does not call `gsap.killTweensOf("#storm-wipe")` before starting `stormTl`, so a rapid `onEnterBack` -> `onLeave` sequence produces competing `#storm-wipe` tweens.
**Fix:** Register callback-spawned animations via `context.add(...)` or store refs to them and kill them (`stormTl?.kill()`, `gsap.killTweensOf("#storm-wipe")`, `gsap.killTweensOf("#about-floating-menu")`) in `useEffect` cleanup and before starting conflicting `#storm-wipe` animations.

### WR-04: `About.tsx` `onUpdate` fires `force-menu-open` and pulse during programmatic Navbar scrolling

**File:** `src/components/about/About.tsx:84-101`
**Issue:** Unlike `#hero-section` `snapTo` (line 60) and `onLeave` (line 123), `onUpdate` does not check `isProgrammaticNavRef.current`. Clicking `Projects` or `Contact` in `Navbar` from `Home` scrolls through `progress > 0.15` of `about-pin`, dispatching `"force-menu-open"` and playing the cyan glow pulse in transit.
**Fix:** Add `if (isProgrammaticNavRef.current) return;` at the top of `onUpdate`.

### WR-05: `About.tsx` tab-switching exit animation races with `onLeave` / `onLeaveBack`

**File:** `src/components/about/About.tsx:119-121, 152-154, 166-200, 202-235`
**Issue:** Switching tabs while scrolling out of `#about-section` starts a `0.35s` `gsap.to(currentRoot, ...)` exit tween while `onLeave` / `onLeaveBack` simultaneously reverses `activeTimelineRef.current`. When the `0.35s` tween finishes, `setRenderedPersonality(activePersonality)` triggers `play*Entry(...)` in the `[renderedPersonality, hasEntered]` effect, playing the new tab's entry timeline forward even though the user has left About.
**Fix:** Track whether `about-pin` is currently active in a ref (`isInAboutRef`) and skip or defer playing the entry timeline forward when `!isInAboutRef.current`.

### WR-06: `ScrollProvider.tsx` `scrollToTarget` throws an uncaught `DOMException` on invalid CSS selector strings

**File:** `src/components/providers/ScrollProvider.tsx:129-135`
**Issue:** `document.querySelector(target)` is called unguarded for any string not in `SPECIAL_LENIS_TARGETS`. Passing an empty string `""` or invalid selector syntax (e.g., `"#123"` or `"[bad"`) throws `SyntaxError` (`DOMException`).
**Fix:** Wrap `document.querySelector(target)` in `try { ... } catch { return; }`.

### WR-07: `DevelopmentSplash` defers `lenis?.resize()` and `ScrollTrigger.refresh()` by 0.8s until `onExitComplete`

**File:** `src/components/ui/DevelopmentSplash.tsx:63-76, 94-99`
**Issue:** `handleEnter` unlocks scroll (`html.splash-active` removal and `setSplashLocked(false)`) immediately, allowing scrolling during the `0.8s` fade-out, while `lenis?.resize()` and `ScrollTrigger.refresh()` wait until `AnimatePresence`'s `onExitComplete`. Users who scroll immediately after clicking `"Enter Portfolio"` or pressing `Escape` may scroll against unrefreshed dimensions.
**Fix:** Trigger `lenis?.resize()` and `ScrollTrigger.refresh()` inside `requestAnimationFrame` right after `setSplashLocked(false)` in `handleEnter` (and keep `onExitComplete` for `setHasExited(true)`).

### WR-08: Phantom requirement — dead `ScrollTrigger.normalizeScroll(false)` cleanup in `ScrollProvider.tsx`

**File:** `src/components/providers/ScrollProvider.tsx:100`
**Category:** necessity
**Issue:** `ScrollProvider`'s cleanup calls `ScrollTrigger.normalizeScroll(false)` (`node_modules/gsap/ScrollTrigger.js:2663-2676`), which tears down GSAP's `_normalizer`. However, `ScrollTrigger.normalizeScroll(true)` was removed in Wave 1 and `normalizeScroll` is never enabled anywhere in `src/` (verified across all files in `src/`). The guarded state (an active GSAP scroll normalizer) cannot occur in this repository.
**Fix:** Remove `ScrollTrigger.normalizeScroll(false);` from `ScrollProvider.tsx`'s cleanup function.

---

## Info

### IN-01: Dead `!isVisible` class conditional inside `{isVisible && ...}` in `DevelopmentSplash.tsx`

**File:** `src/components/ui/DevelopmentSplash.tsx:101, 111-113`
**Issue:** Inside `{isVisible && (<motion.div ... />)}`, `isVisible` is always `true`, making `!isVisible ? " pointer-events-none" : ""` dead code (pointer passthrough during exit is already handled by `shieldRef.current?.classList.add("pointer-events-none")` and `exit={{ opacity: 0, pointerEvents: "none" }}`).
**Fix:** Remove the unreachable `${!isVisible ? " pointer-events-none" : ""}` expression.

### IN-02: Unused `slideContainerRef` animation target in `Projects.tsx`

**File:** `src/components/projects/Projects.tsx:14, 26, 133`
**Issue:** `gsap.set(slideContainerRef.current, { x: 0 })` sets `x: 0` on `slideContainerRef`, which is never animated or modified elsewhere in the file.
**Fix:** Remove the redundant `gsap.set(slideContainerRef.current, { x: 0 })` call (and the unused ref if not needed until Phase 2).

### IN-03: `DevelopmentSplash.tsx` entry/exit animations ignore `isReducedMotion`

**File:** `src/components/ui/DevelopmentSplash.tsx:10, 108-121`
**Issue:** `ScrollProvider` exposes `isReducedMotion` from `useReducedMotion()`, yet `DevelopmentSplash` animates `y: 20 -> 0` and a `0.8s` fade even when `prefers-reduced-motion: reduce` is enabled.
**Fix:** Destructure `isReducedMotion` from `useScrollContext()` and set `duration: 0` / omit the `y` offset when `isReducedMotion` is `true`.

### IN-04: Minor copy spacing typo in `DevelopmentSplash.tsx`

**File:** `src/components/ui/DevelopmentSplash.tsx:132`
**Issue:** Missing space after comma in `</strong>,but`.
**Fix:** Update to `</strong>, but`.

---

_Reviewed: 2026-11-30T03:24:00Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: deep_
