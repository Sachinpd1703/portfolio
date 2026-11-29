---
last_mapped_commit: 141cdbe515c976d39f25ba04c8c914a28bba281d
last_mapped_at: 2026-11-29
---
# Codebase Concerns

**Analysis Date:** 2026-11-29

## Tech Debt

**Duplicate & Deprecated Smooth-Scroll Packages:**
- Issue: Both `@studio-freight/lenis` (`^1.0.42`, deprecated package) and `lenis` (`^1.3.23`) are declared in `package.json`, while `ScrollProvider` imports from the deprecated `@studio-freight/lenis`.
- Files: `package.json`, `src/components/providers/ScrollProvider.tsx`
- Impact: Unnecessary dependency bloat, missed bug fixes from `lenis` v1.3.x, and confusion for contributors adding smooth-scroll controls.
- Fix approach: Uninstall `@studio-freight/lenis`, migrate `src/components/providers/ScrollProvider.tsx` to import `Lenis` from `lenis`, and expose the instance via React Context so components like `Navbar` can call `lenis.scrollTo(...)` instead of native `window.scrollTo`.

**Mixed GSAP ScrollTrigger Import Paths:**
- Issue: `ScrollTrigger` is imported from `gsap/ScrollTrigger` in `src/components/providers/ScrollProvider.tsx` and `src/components/about/About.tsx`, but from `gsap/dist/ScrollTrigger` (CJS/UMD distribution) in `src/components/projects/Projects.tsx`.
- Files: `src/components/providers/ScrollProvider.tsx`, `src/components/about/About.tsx`, `src/components/projects/Projects.tsx`
- Impact: Importing both ESM and `dist/` modules can bundle duplicate `ScrollTrigger` code and risk desynchronized plugin registries between `About` and `Projects` triggers.
- Fix approach: Standardize all imports on `gsap/ScrollTrigger` and register plugins once in a shared GSAP setup module or `ScrollProvider`.

**Root ESLint Command Fails on Ignored Tooling Directories:**
- Issue: Running `npm run lint` (`eslint`) fails with 1,681 problems (1,423 errors, 258 warnings) because `eslint.config.mjs` does not include `.agents/**` or `doc/**` in `globalIgnores`, whereas `npx eslint src` passes with 0 errors.
- Files: `eslint.config.mjs`, `package.json`
- Impact: CI pipelines or pre-commit hooks running `npm run lint` fail immediately on vendored/agent scripts rather than checking application code.
- Fix approach: Add `".agents/**"` and `"doc/**"` to `globalIgnores([...])` in `eslint.config.mjs` (or scope the `lint` script in `package.json` to `eslint src`).

**Orphaned, Duplicate, and Backup Files:**
- Issue: Multiple unused, duplicated, or leftover files remain in the repository:
  - `src/components/hero/Hero.tsx.bak` contains `(backup)`.
  - `src/components/hero/HeroClouds.tsx` is a broken duplicate of `src/components/hero/clouds/HeroClouds.tsx`.
  - `src/components/hero/ScrollIndicator.tsx` and the default export `HeroContent` in `src/components/hero/HeroContent.tsx` are never imported.
  - `playExitAnimation` in `src/components/about/animations/aboutAnimations.ts` is unused (`src/components/about/About.tsx` runs an inline `gsap.to` instead).
  - `src/assets/about-back-clouds.svg` and `src/components/hero/character/svg/character-master.svg` are unused since their paths were inlined into `src/components/about/BackgroundAbout.tsx` and `src/components/hero/character/CharacterSvg.tsx`.
  - Default `create-next-app` placeholder SVGs (`public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`) remain in `public/`.
- Files: `src/components/hero/Hero.tsx.bak`, `src/components/hero/HeroClouds.tsx`, `src/components/hero/ScrollIndicator.tsx`, `src/components/hero/HeroContent.tsx`, `src/components/about/animations/aboutAnimations.ts`, `src/assets/about-back-clouds.svg`, `src/components/hero/character/svg/character-master.svg`
- Impact: Increases repository noise, misleads developers/agents navigating the hero and about modules, and duplicates animation logic.
- Fix approach: Delete orphaned files and unused SVGs, remove dead exports or wire `playExitAnimation` into `src/components/about/About.tsx`.

**Unimported Stylesheet and Undefined CSS Token:**
- Issue: `src/components/about/About.tsx` applies `className="noise ..."` to `#about-section`, but `src/styles/noise.css` is never imported anywhere. Additionally, `src/app/globals.css` defines `.animate-scroll-clouds` referencing `var(--animation-scroll-clouds)`, which is never declared.
- Files: `src/styles/noise.css`, `src/components/about/About.tsx`, `src/app/globals.css`
- Impact: The intended grain overlay never renders. Note that importing `src/styles/noise.css` as written would break `#about-section` because `.noise` sets `position: absolute; inset: 0; opacity: 0.05; pointer-events: none;`, which would hide the entire section.
- Fix approach: Remove dead `.animate-scroll-clouds` from `src/app/globals.css`, and either apply noise via a dedicated child overlay `<div>` or `::after` pseudo-element using a self-hosted inline data URI instead of `src/styles/noise.css`.

**Turbopack vs. Webpack SVGR Configuration Divergence:**
- Issue: `next.config.ts` configures `webpack` with `{ dimensions: false, svgo: false }` and a `?url` resourceQuery exception, whereas `turbopack.rules["*.svg"]` only specifies `loaders: ["@svgr/webpack"]` without matching options or `?url` handling.
- Files: `next.config.ts`, `src/types/svg.d.ts`
- Impact: Dev (`next dev` using Turbopack in Next 16) and production (`next build` / webpack) can produce different SVG sizing, SVGO optimizations, or fail if `*.svg?url` imports (declared in `src/types/svg.d.ts`) are introduced.
- Fix approach: Align `turbopack.rules` loader options with the webpack `@svgr/webpack` options and explicitly test both `next dev` and `next build`.

**Repeated Google Font Instantiation:**
- Issue: `Capriola` from `next/font/google` is instantiated independently at module scope in three separate component files instead of a shared font module or `src/app/layout.tsx`.
- Files: `src/components/about/ui/AboutSplit.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`
- Impact: Duplicates font loader definitions and couples UI components to font configuration.
- Fix approach: Define fonts once in `src/lib/fonts.ts` or `src/app/layout.tsx` using CSS variables and consume via Tailwind or shared export.

**Inconsistent File Naming and Header Comments:**
- Issue: `src/components/navbar/navbar.tsx` uses lowercase filename casing while every other component uses PascalCase; `src/components/about/About.tsx` carries a stale comment `// src/components/about/about.tsx`; `src/components/hero/HeroClouds.tsx` carries `// src/components/hero/clouds/HeroClouds.tsx`.
- Files: `src/components/navbar/navbar.tsx`, `src/components/about/About.tsx`, `src/components/hero/HeroClouds.tsx`
- Impact: Breaks file naming predictability and causes import mismatches on case-sensitive filesystems (Linux CI/Vercel).
- Fix approach: Rename `src/components/navbar/navbar.tsx` to `Navbar.tsx` (updating `src/app/page.tsx`) and remove stale path comments.

## Known Bugs

**Floating About Menu Remains Visible Outside About Section:**
- Symptoms: Once the user enters `#about-section`, `isMenuVisible` is set to `true` in `onEnter` and `onEnterBack`, but `setIsMenuVisible(false)` is never called in `onLeave` (scrolling into Projects/Contact) or `onLeaveBack` (scrolling back to Hero).
- Files: `src/components/about/About.tsx`, `src/components/about/AboutFloatingMenu.tsx`
- Trigger: Scroll down into About, then scroll either back up to Hero or down to Projects/Contact; the `fixed bottom-8 left-8 z-50` floating menu pill stays pinned over other sections.
- Workaround: None in runtime UI.
- Fix approach: Call `setIsMenuVisible(false)` inside `onLeave` and `onLeaveBack` (and collapse `isExpanded` when `isVisible` becomes `false` in `src/components/about/AboutFloatingMenu.tsx`).

**Null `captionRef` Passed to GSAP in `AboutVideo`:**
- Symptoms: `playVideoEntry` animates `node(captionRef)` (`gsap.fromTo(null, ...)`), while `AboutVideo` ignores `captionRef` in its props and never attaches it to any DOM node.
- Files: `src/components/about/ui/AboutVideo.tsx`, `src/components/about/animations/aboutAnimations.ts`, `src/components/about/types/about.types.ts`
- Trigger: Switching the About floating menu to `"video"` fires GSAP target-not-found warnings and skips caption entrance motion.
- Workaround: None.
- Fix approach: Either attach `captionRef` to the caption/label wrapper inside `src/components/about/ui/AboutVideo.tsx` or remove `captionRef` from `AboutVideoProps` and `playVideoEntry`.

**Inverted Liquid Glass Border Inset on `AboutVideo`:**
- Symptoms: `useLiquidGlass` receives `border: 0.5` instead of `0.05` (matching the comment `// narrow border refraction`). In `makeMap`, `inset = 0.5 * Math.min(w, h)` makes the interior rounded rectangle width/height collapse to `0` vertically, distorting the entire video frame instead of only the edge rim.
- Files: `src/components/about/ui/AboutVideo.tsx`, `src/hooks/useLiquidGlass.ts`
- Trigger: Open the `"video"` tab on a Chromium browser where SVG `backdrop-filter` is active.
- Workaround: None.
- Fix approach: Change `border: 0.5` to `border: 0.05` in `src/components/about/ui/AboutVideo.tsx` and clamp `border` inside `makeMap` in `src/hooks/useLiquidGlass.ts`.

**Broken Import in Orphaned `HeroClouds` Component Masked by TypeScript:**
- Symptoms: `src/components/hero/HeroClouds.tsx` imports `HeroCloudsSvg from "./svg/hero-clouds.svg"`, which does not exist at `src/components/hero/svg/hero-clouds.svg` (the file lives at `src/components/hero/clouds/svg/hero-clouds.svg`). `npx tsc --noEmit` passes because `src/types/svg.d.ts` uses a wildcard `declare module "*.svg"`.
- Files: `src/components/hero/HeroClouds.tsx`, `src/types/svg.d.ts`
- Trigger: Any future import of `@/components/hero/HeroClouds` immediately fails the Next.js bundler.
- Workaround: `src/components/hero/Hero.tsx` currently imports from `./clouds/HeroClouds`.
- Fix approach: Delete `src/components/hero/HeroClouds.tsx`.

**Duplicate SVG DOM IDs in `BackgroundAbout`:**
- Symptoms: Both the primary and horizontally-mirrored `<svg>` blocks render `<path id="about-back-clouds" ... />`.
- Files: `src/components/about/BackgroundAbout.tsx`
- Trigger: Rendered on initial page load.
- Workaround: None needed unless queried by ID.
- Fix approach: Remove the `id="about-back-clouds"` attribute or use classes/distinct IDs.

**Uncleaned `setTimeout` Handles on Component Unmount:**
- Symptoms: `Contact` (`handleSubmit` 3-second reset timer) and `AboutResume` (`hoverTimeoutRef` 400ms timer) schedule timeouts without clearing them in a `useEffect` cleanup on unmount.
- Files: `src/components/contact/Contact.tsx`, `src/components/about/ui/AboutResume.tsx`
- Trigger: Unmounting `AboutResume` (e.g., switching tabs while hovering a card) or `Contact` within the timer window.
- Workaround: React 19 suppresses unmounted setState warnings, but stale callbacks still execute.
- Fix approach: Store the timeout ref in `Contact.tsx` and add `useEffect(() => () => clearTimeout(...), [])` in both components.

**User-Facing Copy Typo in `AboutResume`:**
- Symptoms: Skill chip renders `"Data Structure and Algorithum"` (misspelling of `"Algorithms"`).
- Files: `src/components/about/ui/AboutResume.tsx` (line 17)
- Trigger: Viewing the default `"resume"` tab in About.
- Workaround: Edit string literal.
- Fix approach: Correct to `"Data Structures and Algorithms"`.

**Scroll-Lock State Races Between Splash Shield, Lenis, and Global CSS:**
- Symptoms: `src/app/layout.tsx` applies `.splash-active` (`overflow: hidden !important` on `body`), `src/components/ui/DevelopmentSplash.tsx` imperatively mutates `document.body.style.overflow = "unset"`, and `src/components/providers/ScrollProvider.tsx` runs `ScrollTrigger.normalizeScroll(true)` and Lenis wheel hijacking unconditionally even while the splash overlay is open.
- Files: `src/app/layout.tsx`, `src/components/ui/DevelopmentSplash.tsx`, `src/components/providers/ScrollProvider.tsx`, `src/app/globals.css`
- Trigger: Scrolling with wheel/touch while `DevelopmentSplash` is visible, or dismissing the splash screen when `overflow: "unset"` overrides stylesheet rules.
- Workaround: `position: fixed` splash covers the viewport, though underlying Lenis scroll state can still drift or `normalizeScroll(true)` can interfere with native touch scrolling on mobile.
- Fix approach: Use a class toggle rather than `document.body.style.overflow = "unset"`, pause/start Lenis based on splash state, and clean up `ScrollTrigger.normalizeScroll(false)` on unmount if kept.

## Security Considerations

**Inline `dangerouslySetInnerHTML` Script & Style in Root Layout:**
- Risk: `src/app/layout.tsx` injects an inline `<script>` and `<style>` via `dangerouslySetInnerHTML`, which prevents enforcing a strict Content Security Policy (CSP) without `'unsafe-inline'` or per-request nonces/hashes.
- Files: `src/app/layout.tsx`
- Current mitigation: Script only reads `localStorage.getItem("devSplashData")` inside a `try/catch` with no user input interpolation.
- Recommendations: If CSP headers are introduced, move to nonce-based middleware injection or hash-allowlisted scripts, and configure standard security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) in `next.config.ts`.

**External Third-Party Background Asset Dependency:**
- Risk: `src/styles/noise.css` references `https://grainy-gradients.vercel.app/noise.svg` directly, introducing an external availability and third-party origin dependency if imported.
- Files: `src/styles/noise.css`
- Current mitigation: Currently unimported.
- Recommendations: Inline a small SVG data URI or host the noise SVG under `public/` instead of linking an external domain.

**Client-Only Contact Form Without Server Validation or Abuse Controls:**
- Risk: `src/components/contact/Contact.tsx` currently mocks form submission locally; when wired to an API route or email service, there is no schema validation, CSRF/origin check, or rate-limiting/bot protection. Also displays placeholder address `sachin@example.com`.
- Files: `src/components/contact/Contact.tsx`
- Current mitigation: HTML5 `required` and `type="email"` attributes only.
- Recommendations: Implement a validated server route (e.g., Zod validation, rate limiting, honeypot/anti-spam) before accepting submissions, and replace `sachin@example.com` with the real contact address.

**Mobile Viewport Zoom Restriction (Accessibility & Usability):**
- Risk: `src/app/layout.tsx` sets `viewport = { maximumScale: 1, userScalable: false }`, violating WCAG 2.1 SC 1.4.4 (Resize text) by blocking pinch-to-zoom on mobile devices.
- Files: `src/app/layout.tsx`
- Current mitigation: None.
- Recommendations: Remove `maximumScale: 1` and `userScalable: false` from `viewport` in `src/app/layout.tsx`.

## Performance Bottlenecks

**Full-Component React Re-Renders on Every `mousemove`:**
- Problem: `useMousePosition` calls `setMousePosition({ x, y })` on every native `mousemove` event without `requestAnimationFrame` throttling or Framer Motion `MotionValue` usage.
- Files: `src/hooks/useMousePosition.ts`, `src/components/hero/clouds/HeroClouds.tsx`, `src/components/hero/clouds/BackgroundClouds.tsx`
- Cause: `HeroClouds` (mounted twice: once in `Hero.tsx` and once in `About.tsx`) and `BackgroundClouds` re-render React trees and re-create `useEffect` spring updates on every mouse pixel movement.
- Improvement path: Refactor `useMousePosition` to return `useMotionValue` instances (matching the pattern already used in `src/components/hero/character/hooks/useEyeTracking.ts`) so cloud parallax updates bypass React reconciliation completely.

**Canvas Re-Allocation & PNG Encoding on Every Animation Frame in `useLiquidGlass`:**
- Problem: `useLiquidGlass` attaches a `ResizeObserver` that allocates an offscreen `<canvas>`, runs `ctx.filter = blur(...)`, and encodes a PNG via `canvas.toDataURL()` on every resize frame.
- Files: `src/hooks/useLiquidGlass.ts`, `src/components/about/AboutFloatingMenu.tsx`, `src/components/about/ui/AboutResume.tsx`, `src/components/about/ui/AboutVideo.tsx`
- Cause: `AboutFloatingMenu` uses a 500ms CSS `transition-all` width expansion (`w-14` to `w-[min(88vw,28rem)]`), and `AboutResume` transitions card heights inside `panelRef`. Every frame of those CSS transitions fires `ResizeObserver` → `makeMap()` → synchronous `canvas.toDataURL()` on the main thread.
- Improvement path: Debounce `ResizeObserver` updates or precompute/scale displacement maps instead of regenerating PNG data URLs during transitions, and avoid animating layout width/height on elements bound to `useLiquidGlass`.

**Heavy `tsparticles` Full Bundle & 120 FPS Fixed Canvas:**
- Problem: `HeroParticles` imports `loadFull` from `tsparticles` (loading all particle plugins and shapes) and configures `fpsLimit: 120` on a `fixed` layer that remains mounted underneath the entire document.
- Files: `src/components/hero/HeroParticles.tsx`, `src/components/hero/Hero.tsx`
- Cause: Simple 40-particle linked dots do not require `loadFull`, and `Hero.tsx` places particles inside a `fixed inset-0 -z-10` container that never pauses when scrolled offscreen.
- Improvement path: Replace `tsparticles` `loadFull` with `@tsparticles/slim` or `@tsparticles/basic`, cap `fpsLimit` at `60`, and pause/hide offscreen Hero animations when scrolled past `#hero-section`.

**Continuously Running Fixed Hero Animations & Large Inline SVG Filters:**
- Problem: `Hero.tsx` uses `fixed inset-0` layers containing `CharacterSvg` (941-line inline SVG with 11 SVG `<filter>` blur/drop-shadow nodes and 6 infinite Framer Motion loops) plus `useBlink` timers.
- Files: `src/components/hero/Hero.tsx`, `src/components/hero/character/Character.tsx`, `src/components/hero/character/CharacterSvg.tsx`, `src/components/hero/character/hooks/useBlink.ts`
- Cause: Fixed positioning keeps the Hero scene composited in GPU memory and running JS/animation frames even while the user is reading `About`, `Projects`, or `Contact`.
- Improvement path: Pause `HeroParticles`, `useBlink`, and `CharacterSvg` animations via IntersectionObserver / ScrollTrigger visibility callbacks when `#hero-section` is out of view.

**Unoptimized Static Assets:**
- Problem: `src/assets/about-avatar.png` (171 KB) and `src/assets/about-mini-avtar.jpeg` (137 KB) are PNG/JPEG rather than WebP/AVIF source assets, and `AboutSplit` sets `priority` on `aboutAvatar` even though it is below the fold inside `#about-section`.
- Files: `src/components/about/ui/AboutSplit.tsx`, `src/components/about/AboutFloatingMenu.tsx`, `src/assets/about-avatar.png`, `src/assets/about-mini-avtar.jpeg`
- Cause: Copy-pasted `priority` prop on a non-LCP image competes with Hero rendering for initial bandwidth.
- Improvement path: Remove `priority` from `aboutAvatar` in `src/components/about/ui/AboutSplit.tsx` and convert source assets to WebP/AVIF.

## Fragile Areas

**Cross-Component ScrollTrigger Pin & Hardcoded Magic Offsets:**
- Files: `src/components/about/About.tsx`, `src/components/projects/Projects.tsx`, `src/components/navbar/navbar.tsx`, `src/app/page.tsx`
- Why fragile: Four separate components coordinate a single 6000px pinned sequence via global DOM IDs (`#about-section`, `#hero-section`, `#storm-wipe`, `#about-floating-menu`), custom window events (`force-menu-open`), and duplicated constants:
  - `About.tsx` pins `#about-section` with `end: "+=6000"`.
  - `Projects.tsx` attaches a second ScrollTrigger to `#about-section` with `end: "+=6000"`, timeline durations `2 + 1 + 1 + 1 + 1` (6 units), and hardcoded snap points `[0.333, 0.5, 0.667, 0.833, 1.0]`.
  - `Navbar.tsx` hardcodes `top: aboutTop + 2000` to jump to Projects and uses native `window.scrollTo({ behavior: "smooth" })`, bypassing Lenis.
  - `About.tsx` `onLeave` and `onEnterBack` drive `#storm-wipe` (`div` in `src/app/page.tsx`) with `scale: 150`, assuming viewport geometry covers the screen.
- Safe modification: Any change to pin distance, project count, or `About` entry timing requires updating all four files simultaneously and recalculating normalized `[0..1]` snap fractions.
- Test coverage: Zero automated tests; must be manually verified across desktop and mobile viewports after any change.

**GSAP vs. React Inline `style.transform` Collision in `AboutResume`:**
- Files: `src/components/about/ui/AboutResume.tsx`, `src/components/about/animations/aboutAnimations.ts`
- Why fragile: `AboutResume.tsx` sets `style={{ transform: "scale(0.9) translate(0px, -40px)" }}` on `panelRef`, while `playResumeEntry` animates `panelRef` to `{ y: -40, scale: 0.9 }`. Any React re-render (such as hovering Experience/Skills cards via `setExpandedCard`) can cause React to re-apply the `style.transform` string and overwrite GSAP's decomposed transform state.
- Safe modification: Keep transform properties exclusively controlled by either GSAP or CSS classes, not both.
- Test coverage: None.

**Global `<svg><defs>` Singleton & UA Sniffing in `useLiquidGlass`:**
- Files: `src/hooks/useLiquidGlass.ts`
- Why fragile: `useLiquidGlass` appends a shared hidden `<svg><defs>` node to `document.body` (`svgDefs` module singleton) that is never cleaned up when all consumers unmount, increments a global `uid` counter, and relies on fragile `navigator.userAgent` regexes (`/Safari/`, `/Firefox/`) to branch between SVG displacement filters and CSS blur fallback.
- Safe modification: Test changes in Chromium, Firefox, and Safari, and avoid SSR assumptions (`typeof window === "undefined"`).
- Test coverage: None.

**Imperative ID Coupling in `CharacterSvg`:**
- Files: `src/components/hero/character/CharacterSvg.tsx`, `src/components/hero/character/types.ts`
- Why fragile: `CharacterSvg` embeds a 746-line `<CharacterRig />` SVG and queries 20+ hardcoded `id` selectors (`pupil-left`, `eye-mid-left`, `mouth-angry`, etc.) via `rootRef.current?.querySelector` instead of React refs. Renaming or regenerating the SVG silently breaks eye tracking, blinking, or expression changes.
- Safe modification: Keep every ID listed in `CharacterSvgGroupId` (`src/components/hero/character/types.ts`) present inside `<CharacterRig />`.
- Test coverage: None.

## Scaling Limits

**Hardcoded Project Stack & Fixed 6-Unit Scroll Timeline:**
- Current capacity: Fixed at exactly 3 project slots (`Project1`, `Project2`, `Project3`).
- Limit: Adding a 4th project or removing a project breaks the 6-unit timeline math (`2 + 1 + 1 + 1 + 1`), hardcoded `snapTo` points `[0.333, 0.5, 0.667, 0.833, 1.0]`, and `Navbar.tsx` `+ 2000` scroll offset.
- Scaling path: Drive projects from a typed data array (`src/data/projects.ts`) and compute timeline stages, `end` distance, and `snapTo` points dynamically from `projects.length`.

**Hardcoded Resume & Skill Data in Component JSX:**
- Current capacity: Static inline arrays (`skills`, `fullSkillsList`) and hardcoded Education/Experience blocks inside `src/components/about/ui/AboutResume.tsx`.
- Limit: Updating experience entries or adding categories requires editing component layout JSX and risks overflowing the fixed `max-h-[460px]` right-column container.
- Scaling path: Extract profile/resume data into a typed data module and allow flexible card height or scroll containers without clipping.

**Monolithic Single-Route Client Hydration:**
- Current capacity: All sections (`Hero`, `About`, `Projects`, `Contact`, `DevelopmentSplash`) load eagerly in `src/app/page.tsx`.
- Limit: As rich project media, videos, and interactive demos are added to `Project1`–`Project3` and `AboutVideo`, initial JS bundle size and memory footprint will grow linearly.
- Scaling path: Lazy-load `AboutResume`, `AboutVideo`, `Projects`, and `Contact` with `next/dynamic` and separate project routes (`/projects/[slug]`) if case studies grow.

## Dependencies at Risk

**`@studio-freight/lenis` (`^1.0.42`):**
- Risk: Deprecated package maintained alongside its successor `lenis` (`^1.3.23`) in `package.json`.
- Impact: Duplicate smooth-scroll packages in `node_modules` and reliance on an unmaintained package in `src/components/providers/ScrollProvider.tsx`.
- Migration plan: Remove `@studio-freight/lenis` and update `ScrollProvider.tsx` to import `Lenis` from `lenis`.

**`tsparticles` (`^3.0.0`):**
- Risk: `HeroParticles` calls `loadFull(engine)` from the monolithic `tsparticles` package.
- Impact: Pulls unnecessary particle presets and plugins into the client bundle for a simple background effect.
- Migration plan: Switch to `@tsparticles/slim` (`loadSlim`) or remove `tsparticles` in favor of a lightweight custom `<canvas>` particle loop.

**Overlapping Animation Libraries (`framer-motion` `^12.40.0` + `gsap` `^3.15.0`):**
- Risk: Both heavy animation runtimes are bundled on the main route (`Hero` and `DevelopmentSplash` use `framer-motion`; `About` and `Projects` use `gsap`).
- Impact: Larger initial client bundle and competing scroll/RAF loops (`gsap.ticker` + Lenis + Framer Motion springs).
- Migration plan: Consolidate simple UI transitions (e.g., `DevelopmentSplash`) onto CSS/one runtime or clearly isolate GSAP to scroll-pinned sections only.

## Missing Critical Features

**Mobile Navigation & Touch Accessibility:**
- Problem: `src/components/navbar/navbar.tsx` hides `<nav className="hidden items-center gap-10 md:flex">` on viewports `< 768px` with no mobile menu/drawer. In `src/components/about/ui/AboutResume.tsx`, Experience and Skills cards only expand on `onMouseEnter`/`onMouseLeave`, leaving touch and keyboard users unable to open them. `src/components/ui/DevelopmentSplash.tsx` explicitly warns users to `"adjust screen size for better experience"`, and `src/app/layout.tsx` disables pinch-zoom (`userScalable: false`).
- Blocks: Usable mobile/tablet navigation, touch-screen exploration of resume details, and accessibility compliance.

**Functional Contact Submission Backend:**
- Problem: `src/components/contact/Contact.tsx` simulates submission with a 3-second `setTimeout` and displays placeholder email `sachin@example.com`.
- Blocks: Visitors cannot actually send messages or reach the site owner.

**Real Project Case Studies & Video Intro Content:**
- Problem: `src/components/projects/Project1.tsx` (`FocusFlow`), `Project2.tsx` (`Suggapanchhi`), and `Project3.tsx` (`MetaGuard`) are 8-line heading-only placeholders; `src/components/about/ui/AboutVideo.tsx` renders a non-functional placeholder play button with `"glass intro"` / `"video mode"`.
- Blocks: Portfolio cannot showcase work, live links, repositories, tech stacks, or the video introduction.

**SEO Metadata, Social Cards & Next.js Route Boundaries:**
- Problem: `src/app/layout.tsx` defines minimal metadata (`title: "Sachin Prasad"`, `description: "Sachin's Portfolio"`) without OpenGraph/Twitter metadata, `metadataBase`, or icons config, and `src/app/` lacks `error.tsx`, `not-found.tsx`, or `loading.tsx`.
- Blocks: Link previews on LinkedIn/GitHub/X and graceful error recovery.

## Test Coverage Gaps

**Entire Application (0% Automated Test Coverage):**
- What's not tested: All components, hooks, animations, and build/lint gates (`package.json` has no `test` script and no testing packages installed).
- Files: `src/app/**`, `src/components/**`, `src/hooks/**`
- Risk: High regression risk when modifying scroll-pin offsets, splash lock timing, liquid-glass canvas generation, or SVG character rigging; broken imports (such as `src/components/hero/HeroClouds.tsx`) or regressions in `useLiquidGlass` / `About` state transitions go undetected.
- Priority: High (start with smoke/E2E Playwright tests for scroll flow + splash dismissal + `AboutFloatingMenu` visibility, and Vitest unit tests for `useBlink`, `useEyeTracking`, `useLiquidGlass`, and `Contact` form submission).

---

*Concerns audit: 2026-11-29*
