---
phase: "1"
slug: "scroll-foundation-navigation"
status: approved
reviewed_at: "2026-11-30"
shadcn_initialized: false
preset: none
created: "2026-11-30"
---

# Phase 1 — UI Design Contract

> Visual and interaction contract for Phase 1: Scroll Foundation & Navigation. Preserves existing portfolio visual styling while locking the Lenis + GSAP ScrollTrigger Context contract, Navbar smooth-scroll targeting (`SCRL-03`), and DevelopmentSplash scroll-lock state (`SCRL-04`).

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none (manual custom Tailwind CSS v4 design system) |
| Preset | not applicable |
| Component library | none (custom React 19 components + `framer-motion` `12.40.0` + `useLiquidGlass`) |
| Icon library | `lucide-react` (`1.16.0`) |
| Font | System sans-serif stack (Tailwind v4 default in `Navbar` & `DevelopmentSplash`; `Capriola` scoped to `About` sub-views) |

---

## Visual Hierarchy & Focal Points

1. **Splash Gate Screen (`DevelopmentSplash`, `z-[9999]` when active):**
   - **Primary visual anchor:** Centered `"Still in development"` display heading (`48px` desktop / `24px` mobile) paired directly beneath with the `"Enter Portfolio"` liquid-glass CTA button (`#3b82f6` rim accent).
   - **Hierarchy:** Full-viewport `#111827` backdrop suppresses underlying Hero/Navbar motion and traps scroll until dismissed; muted `#9ca3af` explanatory body copy supports the headline; `#4b5563` copyright footer sits anchored at the bottom edge (`bottom-10`).
2. **Persistent Navigation Chrome (`Navbar`, `z-[999]`):**
   - **Primary visual anchor:** Top-right `"Let's Talk"` liquid-glass pill CTA and top-left `"SACHIN"` wordmark frame the header bar without occluding the centered Hero character focal point.
   - **Hierarchy:** Centered horizontal nav links (`Home`, `About`, `Projects`, `Contact`) sit at `text-white/80` (`14px`) and brighten to `text-white` on hover/active/focus; all Phase 1 interactive controls carry explicit visible text labels (no icon-only actions).

---

## Spacing Scale

Declared values (multiples of 4 only):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Tight inline icon/label gaps |
| sm | 8px | Vertical pill padding (`py-2` on Navbar CTA), compact control gaps |
| md | 16px | Splash viewport edge padding (`p-4`), default stack spacing |
| lg | 24px | Navbar container padding (`px-6 py-6`), Navbar CTA horizontal padding (`px-6`), Splash stack gap (`gap-6`) |
| xl | 32px | Splash CTA horizontal padding (`px-8`), desktop nav link separation |
| 2xl | 48px | Major vertical breathing room above/below section headers |
| 3xl | 64px | Page-level vertical section clearance |

Exceptions: `44px` minimum interactive touch-target height for `Navbar` links/CTA and `DevelopmentSplash` `"Enter Portfolio"` button (WCAG 2.5.5 touch accessibility); existing `Navbar` desktop nav gap (`40px` / `gap-10`) preserved visually where already implemented.

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Label | 14px | 400 | 1.4 |
| Body | 16px | 400 | 1.5 |
| Heading | 24px | 700 | 1.2 |
| Display | 48px | 700 | 1.2 |

Notes:
- Declares exactly 4 sizes (`14px`, `16px`, `24px`, `48px`) and 2 weights (`400` Regular, `700` Bold) for Phase 1 UI chrome.
- Preserves existing Tailwind utility classes on `Navbar` (`SACHIN` wordmark at `24px`, nav links & `Let's Talk` at `14px`) and `DevelopmentSplash` (`Still in development` at `48px` desktop / `24px` mobile via `text-2xl md:text-5xl`, body copy at `16px` desktop / `14px` mobile) without introducing additional font tokens.

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | `#111827` | Splash modal backdrop (`#critical-splash-shield`), dark portfolio canvas (`#0f0f14` base with `#4c1ae4` → `#123173` → `#505082` radial depth) |
| Secondary (30%) | `#1e293b` | Frosted/liquid-glass surfaces (`Navbar` `"Let's Talk"` pill, elevated translucent containers) |
| Accent (10%) | `#3b82f6` | Splash CTA border/glow/focus ring and active navigation focus/section highlight |
| Destructive | `#ef4444` | Destructive actions only (none present in Phase 1) |

Accent reserved for:
1. `DevelopmentSplash` `"Enter Portfolio"` CTA border tint (`border-blue-500/20`), radial glass glow, and keyboard `:focus-visible` ring (`focus-visible:ring-blue-500`)
2. `Navbar` keyboard `:focus-visible` indicator ring (`focus-visible:ring-2 focus-visible:ring-white/50` or `#3b82f6` outline) and active nav item state
3. Dialog interactive focus boundary while `DevelopmentSplash` is mounted

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Primary CTA | `Enter Portfolio` (dismisses `DevelopmentSplash`, persists 10-minute `devSplashData` timestamp, and unlocks Lenis scroll); Header CTA: `Let's Talk` (smooth-scrolls to `#contact-section`) |
| Empty state heading | `Portfolio sections unavailable` (fallback only if section anchors fail to mount on `/`) |
| Empty state body | `Scroll down or reload the page to restore the Hero, About, Projects, and Contact sections.` |
| Error state | `Unable to scroll to the requested section. Use the page scrollbar or reload the page to reset navigation targets.` (For `localStorage` errors in `DevelopmentSplash`: fail silently in-memory and still dismiss on click.) |
| Destructive confirmation | `None in Phase 1 — navigation links and splash dismissal perform non-destructive client-side scroll and preference persistence only.` |

---

## Interaction & State Contracts (Phase 1 Scope)

### 1. `ScrollProvider` (`src/components/providers/ScrollProvider.tsx`)
- **Single Smooth-Scroll Engine (`SCRL-01`):** Instantiates `Lenis` from `lenis` (`^1.3.23`), uninstalling `@studio-freight/lenis`. Exposes `{ lenis, isSplashLocked, setSplashLocked, isReducedMotion }` (or equivalent `useLenis()` context API) to all descendants.
- **Single GSAP Registry (`SCRL-02`):** Imports `ScrollTrigger` exclusively from `gsap/ScrollTrigger` (migrating `src/components/projects/Projects.tsx` off `gsap/dist/ScrollTrigger` and deduplicating `src/components/about/About.tsx`), calling `gsap.registerPlugin(ScrollTrigger)` once.
- **Ticker Bridge & Cleanup:** Binds `lenis.on("scroll", ScrollTrigger.update)` and `gsap.ticker.add((time) => lenis.raf(time * 1000))` with `gsap.ticker.lagSmoothing(0)`. Unmount cleanup removes the ticker callback, destroys the `Lenis` instance, and resets `ScrollTrigger.normalizeScroll(false)` (avoiding global `normalizeScroll(true)` conflicts with splash/mobile touch).
- **Reduced Motion (`prefers-reduced-motion: reduce`):** When reduced motion is active, programmatic `lenis.scrollTo` calls execute with `immediate: true` (and wheel smoothing is bypassed or instant) while still providing a working Context API to `Navbar`.

### 2. `Navbar` (`src/components/navbar/Navbar.tsx`, renamed from `navbar.tsx`)
- **Smooth-Scroll Targeting (`SCRL-03`):**
  - `Home` (`targetId: "home"`): Calls `lenis.scrollTo(0, ...)` (never native `window.scrollTo`).
  - `About` (`targetId: "about"`): Resolves `ScrollTrigger.getById("about-pin")?.start` when pinned/registered, falling back to `#about-section` DOM element if unpinned.
  - `Projects` (`targetId: "projects"`): Resolves `ScrollTrigger.getById("projects-horizontal")?.start` when registered, falling back to `#about-section` + calculated offset or `#projects-section` DOM element so jumps succeed accurately even while sections are pinned (eliminating stale `getBoundingClientRect().top + scrollY + 2000`).
  - `Contact` & `Let's Talk` (`targetId: "contact"`): Calls `lenis.scrollTo("#contact-section", ...)` (or resolved element offset) cleanly past any pinned triggers.
- **Pin-Safe Programmatic Jump:** Uses `lenis.scrollTo(target, { force: true })` (and coordinates `isProgrammaticNav` / `onComplete` with `ScrollTrigger.refresh()` if needed) so active ScrollTrigger snaps never fight a user-initiated Navbar click.
- **Accessibility:** Semantic `<header>` + `<nav aria-label="Primary navigation">`; visible `:focus-visible` rings on brand link, nav links, and `Let's Talk` button; `hidden md:flex` preserved on `<768px` (mobile drawer deferred to v2 `A11Y-01`).

### 3. `DevelopmentSplash` (`src/components/ui/DevelopmentSplash.tsx`) & Root Layout (`src/app/layout.tsx`)
- **Race-Free Scroll Lock (`SCRL-04`):**
  - Pre-hydration inline script in `src/app/layout.tsx` sets `document.documentElement.classList.add("splash-active")` when `devSplashData` is absent or expired (`> 10 minutes`).
  - Body lock is controlled **exclusively** via the `.splash-active body { overflow: hidden !important; }` CSS rule + `ScrollProvider` calling `lenis.stop()` while `isSplashLocked === true` and `lenis.start()` when dismissed.
  - **Prohibited:** Do NOT write `document.body.style.overflow = "hidden"` or `document.body.style.overflow = "unset"` imperatively, which races with `.splash-active` and CSS rules.
- **Dismissal Lifecycle:** Clicking `"Enter Portfolio"` stores `{ timestamp }` in `localStorage` (wrapped in `try/catch`), removes `"splash-active"` from `document.documentElement.classList`, sets `isSplashLocked(false)` so `lenis.start()` resumes smooth scroll immediately, and triggers `ScrollTrigger.refresh()` once exit animation finishes.
- **Dialog & Viewport Accessibility:** Add `role="dialog"`, `aria-modal="true"`, and `aria-labelledby="splash-title"` to `#critical-splash-shield`; support `Escape` key dismissal; remove `maximumScale: 1` and `userScalable: false` from `export const viewport` in `src/app/layout.tsx` so pinch-to-zoom remains enabled (WCAG 2.1 SC 1.4.4).

---

## UI Considerations

Applicable state considerations resolved: 7 covered, 1 backstop, 0 unresolved

| Category | Element(s) | Status | Resolution / Reason |
|----------|------------|--------|---------------------|
| loading | `DevelopmentSplash`, `ScrollProvider` | ✅ covered | Pre-hydration inline script applies `.splash-active` on `<html>` before first paint so repeat visitors (`<= 10m`) never flash the splash and first-time visitors start locked with `lenis.stop()` until `Enter Portfolio` is clicked. |
| populated | `Navbar` (`Home`, `About`, `Projects`, `Contact`, `Let's Talk`) | ✅ covered | All 4 nav links + `SACHIN` brand link + `Let's Talk` CTA resolve accurate Lenis/ScrollTrigger targets from any scroll position, including pinned sections. |
| empty | Section target fallback (`Navbar` click) | ✅ covered | If a target element or `ScrollTrigger.getById(...)` is missing, handler aborts safely without throwing and renders/preserves the documented fallback state copy without trapping scroll. |
| error | `DevelopmentSplash` `localStorage` & scroll target failure | ✅ covered | `localStorage` access is wrapped in `try/catch` (in-memory fallback allows dismissal even in restricted storage mode); missing target fallback avoids console/runtime errors and documents scrollbar recovery in Copywriting Contract. |
| overflow | `Navbar` mobile viewport (`<768px`) & `html`/`body` | ✅ covered | `overflow-x: hidden` prevents horizontal page overflow; `SACHIN` and `Let's Talk` remain visible without clipping while desktop links stay `hidden md:flex` (mobile drawer deferred to v2 `A11Y-01`). |
| long-text | `DevelopmentSplash` heading & body copy | ✅ covered | `max-w-md` and responsive `text-2xl md:text-5xl` / `text-sm md:text-base` wrap cleanly inside `p-4` centered flex layout without clipping the `"Enter Portfolio"` CTA. |
| zero-one-many | `Navbar` nav items (fixed 4-item list) | ✅ covered | Static 4-link primary navigation (`Home`, `About`, `Projects`, `Contact`) with uniform `gap-10` desktop spacing; not a dynamic collection. |
| loading | `DevelopmentSplash` exit → `lenis.start()` + `ScrollTrigger.refresh()` timing | 🧪 backstop | Verify visually and via browser automation that dismissing `DevelopmentSplash` immediately restores wheel/touch scroll and leaves zero stuck `.splash-active` or `overflow` lock across first-visit and repeat-visit reloads. |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| none (manual Tailwind CSS v4) | none — Phase 1 uses existing custom portfolio components only | not applicable |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS
- [ ] Dimension 7 Inventory Provenance: PASS

**Approval:** pending
