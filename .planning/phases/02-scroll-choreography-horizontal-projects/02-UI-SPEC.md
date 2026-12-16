---
phase: "2"
slug: "scroll-choreography-horizontal-projects"
status: approved
reviewed_at: "2026-11-30"
shadcn_initialized: false
preset: none
created: "2026-11-30"
---

# Phase 2 — UI Design Contract

> Visual and interaction contract for Phase 2: Scroll Choreography & Horizontal Projects. Establishes the bidirectional Hero ↔ About snap, About intent-gated `AboutFloatingMenu` lifecycle, GPU-composited `12×8` `pixel-transition` curtain between About ↔ Projects, normal-flow horizontal `#projects-section` track handing off to `#contact-section`, and responsive `<768px` / `prefers-reduced-motion: reduce` vertical behavior.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none (manual custom Tailwind CSS v4 design system, matching `01-UI-SPEC.md`) |
| Preset | not applicable |
| Component library | none (custom React 19 components + `gsap` `3.15.0` `ScrollTrigger` + `lenis` `1.3.23` + `framer-motion` `12.40.0` + `useLiquidGlass`) |
| Icon library | `lucide-react` (`1.16.0`) |
| Font | System sans-serif stack (Tailwind v4 default across `Projects`, `PixelTransition`, and `AboutFloatingMenu`; `Capriola` preserved on `About` sub-view headings) |

---

## Visual Hierarchy & Focal Points

1. **Hero → About Snap & About Stage (`#hero-section` → `#about-section`, `z-30`):**
   - **Primary visual anchor:** Centered `About` split/resume/video composition (`AboutSplit` `"designer."` / avatar / `"<coder>"` or active tab view) framed above `BackgroundAbout` and `HeroClouds`.
   - **Secondary floating anchor (`AboutFloatingMenu`, `z-50` at `bottom-8 left-8`):** Starts visible as a compact `56px` (`h-14 w-14`) circular avatar pill upon arrival in About, pulses with a cyan glow (`rgba(34,211,238,0.85)`) and expands once at `>= 25%` downward pin progress to reveal the three view switches (`Who I Am`, `Resume`, `Video Intro`), then auto-collapses after `2500ms` if unhovered and hides completely outside `#about-section`.
2. **Inter-Section `PixelTransition` Curtain (`#pixel-transition`, `z-[850]`):**
   - **Hierarchy:** Fixed `12×8` (`96`-tile) cobalt-and-cyan grid sitting above section content (`z-30`) and `AboutFloatingMenu` (`z-50`) but below `Navbar` (`z-[999]`) and `DevelopmentSplash` (`z-[9999]`). Tiles are `pointer-events-none` and visible only during the `~0.75s` About ↔ Projects cover/uncover snap.
3. **Horizontal Projects Showcase (`#projects-section`, `z-30` normal document flow):**
   - **Primary visual anchor:** Full-height (`100vh`) horizontal `#projects-track` containing `Project1` (`FocusFlow`), `Project2` (`Suggapanchhi`), and `Project3` (`MetaGuard`), paired with a minimal fixed-to-section header row (`pt-24 px-6`, clearing the `Navbar`) showing section badge `PROJECTS` and live horizontal scroll progress (`0%`–`100%`).
   - **Hierarchy:** Active project card title (`48px` bold desktop / `24px` bold mobile) commands the center focal area while subtle `1px` `border-white/10` dividers separate panels without fixed-overlay z-index traps; exiting the right edge unpins cleanly into vertical `#contact-section`.

---

## Spacing Scale

Declared values (multiples of 4 only, aligned with `01-UI-SPEC.md`):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Compact inline gap (`gap-1`) inside `AboutFloatingMenu` tab row |
| sm | 8px | Pill padding (`px-2`, `gap-2`), progress badge horizontal/vertical padding (`px-3 py-1`), card inner header gap |
| md | 16px | Mobile card stack spacing (`gap-4`), mobile section horizontal padding (`px-4`), card inner element spacing |
| lg | 24px | Section edge padding (`px-6`), desktop card internal padding (`p-6`), `AboutFloatingMenu` viewport offset (`bottom-8 left-8` = `32px`) |
| xl | 32px | Desktop card gap (`gap-8`) inside `#projects-track`, `AboutFloatingMenu` bottom/left inset (`32px`) |
| 2xl | 48px | Mobile section vertical clearance (`py-12`) |
| 3xl | 64px | Desktop `#projects-section` header top clearance below `Navbar` (`pt-24` = `96px`, built on `64px + 32px`) and section vertical padding (`py-16`) |

Exceptions:
- `44px` minimum interactive touch-target height for `AboutFloatingMenu` toggle button and tab buttons (`min-h-[44px]`), and `56px` (`h-14 w-14`) collapsed pill container diameter (WCAG 2.5.5 touch accessibility).
- Viewport-relative dimensions (`100vh` section height, `100vw` / `min(82vw, 960px)` horizontal card widths) used for full-bleed scroll stage geometry on desktop (`>= 768px`).

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Label | 14px | 400 | 1.4 |
| Body | 16px | 400 | 1.5 |
| Heading | 24px | 700 | 1.2 |
| Display | 48px | 700 | 1.2 |

Notes:
- Strictly preserves the 4 sizes (`14px`, `16px`, `24px`, `48px`) and 2 weights (`400` Regular, `700` Bold) from `01-UI-SPEC.md`.
- Usage mapping in Phase 2:
  - `Label` (`14px` / `400` / `1.4`): `#projects-section` header badge (`PROJECTS`), live progress readout (`0%`–`100%`), project index tags (`01 / 03`), and `AboutFloatingMenu` tab labels (`Who I Am`, `Resume`, `Video Intro`, using `font-bold` `700` only when active or preserving `400`/`700` parity).
  - `Body` (`16px` / `400` / `1.5`): Project card descriptions, reduced-motion / mobile section helper copy, and fallback state messages.
  - `Heading` (`24px` / `700` / `1.2`): Project card titles on mobile (`<768px` via `text-2xl md:text-5xl`) and sub-section headings.
  - `Display` (`48px` / `700` / `1.2`): Desktop project panel titles (`Project 1: FocusFlow`, `Project 2: Suggapanchhi`, `Project 3: MetaGuard` via `text-2xl md:text-5xl font-bold`).

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | `#0f2854` | `#about-section` and `#projects-section` primary background canvas (`bg-[#0f2854]`), `pixel-transition` alternate grid tiles (`.pixel-tile--alt`), and deep cobalt backdrop |
| Secondary (30%) | `#17243e` | Elevated project card surfaces (`Project1`/`Project3` `#17243e`, `Project2` `#1e2d4a`), `AboutFloatingMenu` translucent slate/cobalt pill container, and `#1d4ed8` primary `pixel-transition` tiles |
| Accent (10%) | `#22d3ee` | Reserved cyan highlight for `pixel-transition` accent tiles (~8% of grid), `AboutFloatingMenu` scroll-intent pulse glow & active focus border, and `#projects-section` progress pill readout |
| Destructive | `#ef4444` | Destructive actions only (none present in Phase 2) |

Accent reserved for:
1. `PixelTransition` (`#pixel-transition`) ~8% accent tiles (`#22d3ee`) distributed across the `12×8` `#0f2854` / `#1d4ed8` tile grid.
2. `AboutFloatingMenu` (`#about-floating-menu`) one-shot scroll-intent pulse glow (`boxShadow: "0px 0px 32px rgba(34,211,238,0.85)"`), collapsed avatar ring (`border-cyan-100/50`), and keyboard `:focus-visible` ring (`focus-visible:ring-cyan-200`).
3. `#projects-section` horizontal progress indicator badge (`#22d3ee` text/border tint over `#0f2854` surface).

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Primary CTA | `Explore Projects` (Projects section entry/scroll cue); `Toggle about menu` (`AboutFloatingMenu` toggle `aria-label`, controlling `Who I Am`, `Resume`, `Video Intro`) |
| Empty state heading | `No projects available` |
| Empty state body | `Project showcase cards could not be loaded. Scroll down to Contact or reload the page to restore the showcase.` |
| Error state | `Scroll choreography could not initialize. Use the page scrollbar or select Home, About, Projects, or Contact in the top navigation bar.` |
| Destructive confirmation | `None in Phase 2 — bidirectional scroll snaps, pixel transitions, and About tab switches are non-destructive navigation states.` |

---

## Interaction & State Contracts (Phase 2 Scope)

### 1. Responsive & Reduced-Motion Choreography Mode (`gsap.matchMedia()`)
- **Desktop Interactive Mode (`(min-width: 768px)` and `(prefers-reduced-motion: no-preference)`):**
  - Activates bidirectional Hero ↔ About snap, `#about-section` `about-pin`, `AboutFloatingMenu` scroll-intent gate, bidirectional `12×8` `PixelTransition` curtain between About ↔ Projects, and pinned horizontal `#projects-section` track (`projects-horizontal`).
- **Mobile & Reduced-Motion Mode (`<768px` OR `(prefers-reduced-motion: reduce)`):**
  - Zero pinned sections (`pin: false`), zero auto-snapping, zero horizontal scroll-jacking, and zero `pixel-transition` curtain animations (`CHOR-06`).
  - `#hero-section`, `#about-section` (`min-h-screen`), `#projects-section` (`height: auto`, `#projects-track` stacked vertically with `flex-col`), and `#contact-section` flow natively in vertical document order.
  - `About` content initializes visible immediately (`hasEntered = true` when unpinned/reduced-motion) so visitors never hit an invisible `opacity-0` `AboutSplit` view, and a non-pinned visibility trigger shows `AboutFloatingMenu` only while `#about-section` intersects the viewport so tab switching (`Who I Am`, `Resume`, `Video Intro`) remains accessible on mobile and reduced-motion devices.
  - `Hero.tsx` fixed background/foreground layers (`fixed inset-0`) must remain strictly layered behind `z-30` normal-flow sections (`#about-section`, `#projects-section`, `#contact-section`) with opaque section backgrounds (`bg-[#0f2854]` on `#about-section` and `#projects-section`, `bg-[#0d0e12]` on `#contact-section`) so Hero layers never bleed through during vertical or horizontal scrolling.

### 2. Shared Scroll Choreography State & Inertia Gating (`ScrollProvider` + Section Triggers)
- **Active Zone & Transition Guards:**
  - Coordinate `activeZone` (`"hero" | "about" | "projects" | "contact"`), `isSnapping`, `isCooldown`, `isTransitioning`, and `isProgrammaticNavRef` across Hero, About, Projects, and Navbar.
  - Gate user wheel/touch-scroll input through Lenis `virtual-scroll` listener (`if (isSnapping || isCooldown || isTransitioning) return false`) so trackpad momentum never overrides an active snap or pixel curtain.
  - All programmatic `Navbar` jumps (`scrollToTarget`) set `isProgrammaticNavRef.current = true`, clear any active `PixelTransition`, cancel in-flight snaps, and arrive directly at the target (`0`, `about-pin.start`, `projects-horizontal.start`, or `#contact-section`) without triggering intermediate snaps or the pixel curtain.

### 3. Bidirectional Hero ↔ About Snap (`CHOR-01`, `CHOR-02`)
- **Trigger:** `#hero-section` (`id: "hero-snap"`, `start: "top top"`, `end: "bottom top"`).
- **Downward Snap (`CHOR-01`):** When `self.direction === 1 && self.progress >= 0.48 && activeZone === "hero"` (and not programmatic/snapping/cooldown/transitioning), invoke `lenis.scrollTo(aboutPin?.start ?? "#about-section", { lock: true, duration: 0.85 })`, then set `activeZone = "about"` and enforce a `300ms` (`300–320ms`) `lenis.stop()` → `lenis.start()` inertia settle cooldown on `onComplete` so momentum never overshoots into Projects.
- **Upward Snap (`CHOR-02`):** When `self.direction === -1 && self.progress <= 0.95 && self.progress > 0.02 && activeZone === "about"`, invoke `lenis.scrollTo(0, { lock: true, duration: 0.85 })`, set `activeZone = "hero"`, and apply the same `300ms` inertia settle cooldown.
- **No-Bounce Guarantee from Projects:** Returning upward from Projects into About via reverse `PixelTransition` sets `activeZone = "about"` at `about-pin.start` and enforces the `280ms` post-curtain cooldown so the upward Hero snap does not hijack arrival at About.

### 4. About Pin, Intent Gate & `AboutFloatingMenu` Lifecycle (`CHOR-03`, `CHOR-04`, `CR-03`, `WR-04`, `WR-05`)
- **Independent Pin:** `#about-section` pins via `ScrollTrigger` (`id: "about-pin"`, `start: "top top"`, `end: "+=1400"`, `pin: true`) inside `gsap.matchMedia()`.
- **Entry (`onEnter` & `onEnterBack`):**
  - Mark `isInAboutRef.current = true`, `activeZone = "about"`, `setIsMenuVisible(true)` (menu starts in collapsed `56px` pill state), reset `hasOpenedOnScroll = false`, and play/resume the active `About` view timeline cleanly inside `gsap.context()`.
- **Scroll-Intent Menu Gate (`onUpdate`):**
  - Guard at top: `if (isProgrammaticNavRef.current || isTransitioning) return;`.
  - When `self.direction === 1 && self.progress >= 0.25 && !hasOpenedOnScroll`, set `hasOpenedOnScroll = true`, dispatch `"force-menu-open"` (expanding `AboutFloatingMenu` with `2500ms` auto-collapse timer unless hovered/focused), and run a context-registered cyan glow pulse (`boxShadow: "0px 0px 32px rgba(34,211,238,0.85)"`, `yoyo: true, repeat: 3, duration: 0.18`) on `#about-floating-menu`.
- **Exit (`onLeave` & `onLeaveBack` — resolving `CR-03`, `WR-05`):**
  - Mark `isInAboutRef.current = false`, immediately call `setIsMenuVisible(false)` (and force-collapse `isExpanded = false`), clear any pending collapse timer, and reverse `activeTimelineRef.current`.
  - When `renderedPersonality` finishes an exit tween after `isInAboutRef.current` has become `false`, swap `renderedPersonality` without playing the new tab's entry timeline forward until `About` is re-entered.
  - On `onLeave` (when `!isTransitioning && !isProgrammaticNavRef.current`), trigger forward `PixelTransition` to `projects-horizontal.start` (`activeZone = "projects"`).
  - On `onLeaveBack`, reset `hasOpenedOnScroll = false` and set `activeZone = "hero"`.

### 5. `PixelTransition` Curtain (`#pixel-transition`, `CHOR-05`, `D-06`..`D-09`, `WR-03`)
- **Replacement of `#storm-wipe`:** Remove `#storm-wipe` from `src/app/page.tsx` and all `#storm-wipe` tweens from `About.tsx`. Mount `<PixelTransition />` once in `src/app/page.tsx` (or `ScrollProvider`/root wrapper) as a `fixed inset-0 z-[850] grid grid-cols-12 grid-rows-8 pointer-events-none` container (`aria-hidden="true"`) containing `96` `.pixel-tile` nodes (`~8%` `#22d3ee`, `~37%` `#0f2854`, `~55%` `#1d4ed8`), initialized at `opacity: 0, scale: 0.4` (`will-change: transform, opacity`, GPU-composited `transform`/`opacity` properties only).
- **Bidirectional Transition Sequence (`~0.75s` cover/uncover + `280ms` cooldown):**
  1. Lock scroll (`isTransitioning = true; isSnapping = true; lenis.stop()`).
  2. Cover: `gsap.fromTo(tiles, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.14, stagger: { amount: 0.22, from: "random" }, ease: "power2.out" })`.
  3. Behind-curtain snap: `lenis.start()`, `lenis.scrollTo(target, { lock: true, force: true, duration: 0.45 })`.
  4. Reveal: update `activeZone` (`"projects"` or `"about"`) and `setIsMenuVisible(nextZone === "about")`, `lenis.stop()`, uncover tiles (`opacity: 0, scale: 0.4, duration: 0.16, stagger: { amount: 0.24, from: "random" }, ease: "power2.in"`).
  5. Post-curtain cooldown: `isSnapping = false; isCooldown = true`, wait `280ms`, then `isCooldown = false; isTransitioning = false; lenis.start()`.
- **Safety Cleanup:** Kill any active `pixelTl` and reset tiles to `opacity: 0, scale: 0.4` on unmount, on `gsap.matchMedia()` revert, and when `Navbar` triggers `isProgrammaticNav`.

### 6. Horizontal Projects Section (`#projects-section`, `CHOR-05`, `CR-05`)
- **Document Flow & Initial Paint (`CR-05` fix):** `#projects-section` is a normal-flow `<section id="projects-section" className="relative z-30 h-screen w-full overflow-hidden bg-[#0f2854]">` positioned directly after `#about-section` in `src/app/page.tsx`. No `fixed inset-0 z-50` overlay and no `autoAlpha: 0` FOUC shield.
- **Desktop Horizontal Scrub (`id: "projects-horizontal"`):**
  - `#projects-track` lays out `Project1`, `Project2`, and `Project3` horizontally (`flex h-full w-max items-center` with full-viewport `w-screen h-full` or generous `min(82vw, 960px)` panels — preserving `Project1..3` components cleanly).
  - Scrubbed tween: `gsap.to(track, { x: () => -Math.max(0, track.scrollWidth - window.innerWidth), ease: "none", scrollTrigger: { id: "projects-horizontal", trigger: "#projects-section", start: "top top", end: () => "+=" + Math.max(0, track.scrollWidth - window.innerWidth), pin: true, scrub: 0.8, invalidateOnRefresh: true } })`.
  - `onUpdate`: updates the Projects progress readout (`0%`–`100%`).
  - `onLeave` (past right edge): sets `activeZone = "contact"` and hands off smoothly to vertical `#contact-section`.
  - `onLeaveBack` (scrolling up past `0%` left edge): when `!isTransitioning && !isProgrammaticNavRef.current && !isSnapping && !isCooldown && activeZone === "projects"`, runs reverse `PixelTransition` back to `ScrollTrigger.getById("about-pin")?.start ?? "#about-section"` (`activeZone = "about"`).

---

## UI Considerations

Applicable state considerations resolved: 7 covered, 2 backstop, 0 unresolved

| Category | Element(s) | Status | Resolution / Reason |
|----------|------------|--------|---------------------|
| loading | `PixelTransition`, `About` entry timelines | ✅ covered | `PixelTransition` mounts at `opacity: 0, pointer-events: none` (`aria-hidden="true"`) so initial paint never occludes Hero/Splash; `Projects` mounts in normal document flow (`#projects-section`) without a `z-50` shield; mobile/reduced-motion immediately reveals `About` (`hasEntered = true`). |
| populated | `#projects-section` (`Project1`, `Project2`, `Project3`), `AboutFloatingMenu` | ✅ covered | Desktop renders 3 horizontal project panels scrubbed dynamically via `track.scrollWidth - window.innerWidth` with live `0%–100%` readout; `AboutFloatingMenu` shows `Who I Am`, `Resume`, and `Video Intro` inside `#about-section` only. |
| empty | `#projects-track` card list | ✅ covered | If zero project panels render inside `#projects-track`, `getDistance()` clamps safely to `0` (`Math.max(0, ...)`), preventing negative scroll pinning, and displays the documented `No projects available` empty state copy. |
| error | `ScrollTrigger` / `lenis` missing target or aborted transition | ✅ covered | `scrollToTarget` and snap/curtain callbacks guard missing DOM refs, wrap `PixelTransition` timelines with unmount/programmatic-nav kill & reset, and fail safely to native vertical scrolling with documented error recovery guidance. |
| overflow | `#projects-track` horizontal width & `<768px` mobile layout | ✅ covered | Desktop `overflow-hidden` on `#projects-section` prevents horizontal page scrollbar leakage (`html { overflow-x: hidden }`); viewports `<768px` switch `#projects-track` to `flex-col` (`w-full`, `height: auto`) with no horizontal overflow. |
| zero-one-many | `#projects-track` dynamic width calculation | ✅ covered | `end: () => "+=" + Math.max(0, track.scrollWidth - window.innerWidth)` with `invalidateOnRefresh: true` scales automatically whether 1, 3, or N project panels are rendered (at `<= 1` panel fitting `100vw`, horizontal distance is `0` with no empty trailing scroll). |
| long-text | Project titles & `AboutFloatingMenu` tab labels | ✅ covered | Project titles use responsive `text-2xl md:text-5xl` wrapping inside padded containers; `AboutFloatingMenu` expanded pill uses `w-[min(88vw,28rem)]` with `min-w-0 truncate` labels so text never clips or breaks pill geometry. |
| populated | Bidirectional Hero ↔ About snap & `AboutFloatingMenu` exit hiding (`CR-03`) | 🧪 backstop | Verify via Playwright/browser scroll sweep that scrolling `>= 48%` down Hero settles cleanly at About without overshooting into Projects, scrolling up from About returns cleanly to `0`, and `AboutFloatingMenu` is hidden whenever outside `#about-section`. |
| loading | `12×8` `PixelTransition` forward/reverse snap + `<768px` / `prefers-reduced-motion` fallback | 🧪 backstop | Verify visually across desktop (`>= 768px`), mobile (`< 768px`), and `prefers-reduced-motion: reduce` that About ↔ Projects plays the `~0.75s` cobalt/cyan pixel curtain cleanly while mobile and reduced-motion navigate vertically without pinned traps. |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| none (manual Tailwind CSS v4) | none — Phase 2 uses existing custom portfolio components + GSAP ScrollTrigger + Lenis | not applicable |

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
