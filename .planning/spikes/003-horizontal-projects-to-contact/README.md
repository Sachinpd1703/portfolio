---
spike: 003
idea: scroll-choreography-rebuild
name: horizontal-projects-to-contact
type: standard
validates: "Given the user exits About into Projects, when they scroll continuously, then the page transitions directly into a horizontal track across all project panels and returns to vertical scroll for Contact, while Navbar jumps accurately from any scroll position."
verdict: PENDING
related: [001, 002]
tags: [gsap, scrolltrigger, horizontal-scroll, navbar, matchmedia, lenis]
---

# Spike 003: Horizontal Projects Track, Navbar Targets & Responsive Fallback

## What This Validates
Given the full 4-section flow (`Hero → About → Projects → Contact`), when the user exits `#about-section`, `#projects-section` pins and scrubs horizontally across dynamically measured project cards (`track.scrollWidth - window.innerWidth`), unpins cleanly into vertical `#contact-section`, supports accurate `Navbar` `lenis.scrollTo` jumps from any position (including pinned states), and falls back to vertical touch-friendly stacking below `768px` or when `prefers-reduced-motion: reduce` is enabled.

## Research
| Approach | Tool/Library | Pros | Cons | Status |
|----------|-------------|------|------|--------|
| `fixed inset-0` overlay synced to `#about-section` with hardcoded `6000px` / `+2000px` offsets | Legacy `Projects.tsx` | None | Breaks on adding 4th card, breaks Navbar while pinned, zero dwell on final panel | Rejected |
| Separate `#projects-section` in document flow with `pin: true`, `x: () => -(track.scrollWidth - innerWidth)`, `invalidateOnRefresh: true`, and `ScrollTrigger.getById(...).start` Navbar targets | `gsap/ScrollTrigger` + `lenis@1.3.23` | Scales automatically to any number of projects; Navbar never drifts while pinned; clean `gsap.matchMedia()` fallback for mobile & reduced motion | Requires `ScrollTrigger.refresh()` after dynamic content/font load | **Chosen** |

## How to Run
Open `c:/Users/sachi/Desktop/f/portfolio/.planning/spikes/003-horizontal-projects-to-contact/index.html` in a browser.

## What to Expect
1. Scrolling down past ~50% of Hero snaps and stops cleanly at About.
2. Continuing to scroll opens/pulses `AboutFloatingMenu`, then hides it on exit as `#projects-section` pins and scrolls horizontally (`0% → 100%`) across all 4 cards.
3. Passing `100%` unpins cleanly and resumes vertical scrolling into Contact.
4. Clicking `Home`, `About`, `Projects`, or `Contact` in the top Navbar from *any* section (even mid-pin) glides accurately without triggering the Hero 50% snap or miscalculating pinned `getBoundingClientRect().top`.
5. Resizing viewport `< 768px` (or enabling `prefers-reduced-motion`) switches Projects to clean vertical stacking.

## Observability
Forensic HUD shows active `Section`, `Proj Track` %, `Menu Vis`, responsive `Mode`, timestamped event log (`window.__SPIKE_003__.getEvents()`), and JSON export.

## Investigation Trail
- **Navbar jump bug solved:** Using `ScrollTrigger.getById("about-pin").start` and `ScrollTrigger.getById("projects-horizontal").start` gives exact document scroll offsets even while a section is pinned (`position: fixed`), eliminating the legacy `rect.top + scrollTop + 2000` drift bug.
- **Programmatic jump vs Hero snap:** Setting `isProgrammaticNav = true` while `lenis.scrollTo` is running prevents Hero's 50% `onUpdate` snap from intercepting a Navbar click to `Projects` or `Contact`.
- **Dynamic card scaling:** `track.scrollWidth - window.innerWidth` with `invalidateOnRefresh: true` handles 3, 4, or N project cards automatically.

## Results
- **Verdict:** PENDING — local `lenis@1.3.23` / `gsap@3.15.0` script paths and inline JS syntax verified; awaiting interactive browser feel-check from user.
- **Signal for real build:** Put `#projects-section` in document flow after `#about-section`, drive horizontal scrub via `track.scrollWidth - window.innerWidth`, wrap desktop choreography in `gsap.matchMedia()` (`(min-width: 768px)` + `(prefers-reduced-motion: no-preference)`), and drive Navbar via `ScrollTrigger.getById(...).start` + `lenis.scrollTo`.
