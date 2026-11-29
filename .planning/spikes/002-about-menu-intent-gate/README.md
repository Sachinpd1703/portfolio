---
spike: 002
idea: scroll-choreography-rebuild
name: about-menu-intent-gate
type: standard
validates: "Given the user is stopped at About, when they scroll further downward past the intent threshold, then AboutFloatingMenu opens and pulses once before continued scroll advances to Projects, and hides cleanly whenever outside About."
verdict: PENDING
related: [001]
tags: [gsap, scrolltrigger, about-floating-menu, pin, lifecycle]
---

# Spike 002: AboutFloatingMenu Scroll-Intent Gate & Lifecycle

## What This Validates
Given a pinned `#about-section` (`+=1400px`) decoupled from `Projects`, when a user rests at About and then scrolls downward past `25%` pin progress, `AboutFloatingMenu` expands and pulses once (`hasOpenedOnScroll`), continued scrolling exits cleanly into `#projects-section`, and both `onLeave` and `onLeaveBack` immediately hide and collapse the floating menu.

## Research
| Approach | Tool/Library | Pros | Cons | Status |
|----------|-------------|------|------|--------|
| Shared `6000px` About+Projects pin with `window` event & no `onLeave` hide | Legacy `About.tsx` | Zero refactor | Menu stayed stuck outside About; Projects overlap math broke | Rejected |
| Dedicated `#about-section` pin (`+=1400`) + direct React/callback visibility state (`onLeave` / `onLeaveBack` cleanup) | `gsap/ScrollTrigger` | Clean separation from Projects; deterministic hide/reset on both exits; auto-collapses after 2.5s | Needs `ScrollTrigger.refresh()` if About tab heights change | **Chosen** |

## How to Run
Open `c:/Users/sachi/Desktop/f/portfolio/.planning/spikes/002-about-menu-intent-gate/index.html` in a browser.

## What to Expect
1. In `#hero-section`, `Menu Vis` is `false`.
2. Entering `#about-section` sets `Menu Vis: true` (collapsed pill).
3. Scrolling past `25%` of the About pin fires `[MENU_INTENT_OPEN]`, expands the tabs, and pulses once before auto-collapsing after `2.5s` while continued scrolling advances to `#projects-section`.
4. Both `onLeave` (into Projects) and `onLeaveBack` (into Hero) set `Menu Vis: false` and `Expanded: false`.

## Observability
Forensic HUD tracks `About Prog`, `Menu Vis`, `Expanded`, `Active Tab`, and timestamped events (`window.__SPIKE_002__.getEvents()`).

## Investigation Trail
- **Key fix over legacy code:** Decoupling About's pin (`+=1400`) from Projects' horizontal pin eliminates the hardcoded `2000px / 6000px` coupling and guarantees `AboutFloatingMenu` can never leak into Hero or Projects.
- **Re-entry edge case:** Resetting `hasOpenedOnScroll = false` in `onEnter`, `onEnterBack`, and `onLeaveBack` ensures scrolling back into About from Projects still cleanly displays and re-arms the menu.

## Results
- **Verdict:** PENDING — local `lenis@1.3.23` / `gsap@3.15.0` script paths and inline JS syntax verified; awaiting interactive browser feel-check from user.
- **Signal for real build:** Keep About's pin independent from Projects (`+=1200–1600`), hide and collapse `AboutFloatingMenu` on both `onLeave` and `onLeaveBack`, and clear any collapse timers on unmount.
