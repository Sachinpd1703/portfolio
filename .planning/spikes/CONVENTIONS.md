# Spike Conventions

Patterns and stack choices established across spike sessions. New spikes follow these unless the question requires otherwise.

## Stack
- Self-contained HTML demos referencing local `node_modules/lenis/dist/lenis.min.js`, `node_modules/gsap/dist/gsap.min.js`, and `node_modules/gsap/dist/ScrollTrigger.min.js` so experiments run directly in any browser without extra build tooling.

## Structure
- Each spike lives in `.planning/spikes/NNN-descriptive-name/` with `index.html` and `README.md`.
- Every interactive scroll spike includes an on-screen Forensic Scroll HUD (`window.__SPIKE_NNN__.getEvents()`) with ISO timestamps and JSON export.

## Patterns
- Single `Lenis` instance wired to `ScrollTrigger.update` and `gsap.ticker.add(...)` with `gsap.ticker.lagSmoothing(0)`.
- Bidirectional Hero ↔ About auto-snap via `activeZone` state (`"hero" | "about" | "projects" | "contact"`), `lenis.scrollTo(..., { lock: true })`, and `320ms` inertia settle cooldown; bypassed during programmatic Navbar jumps.
- GPU-composited `12×8` `pixel-transition` grid overlay (`transform` + `opacity` random stagger) on About exit, cleared deterministically on `onEnterBack` / `onLeaveBack`.
- Desktop pinned/horizontal choreography gated inside `gsap.matchMedia()` (`(min-width: 768px)` and `(prefers-reduced-motion: no-preference)`).

## Tools & Libraries
- `lenis` `^1.3.23` (preferred; avoid deprecated `@studio-freight/lenis`)
- `gsap` `^3.15.0` (`gsap/ScrollTrigger` single registration; avoid `gsap/dist/ScrollTrigger` mixed imports)
