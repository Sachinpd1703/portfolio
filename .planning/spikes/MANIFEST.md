# Spike Manifest

## Ideas

### scroll-choreography-rebuild
Rebuild the portfolio scroll choreography using unified `lenis` (`1.3.23`) + single ESM `gsap/ScrollTrigger`: bidirectional Hero ↔ About auto-snap (~50% down to About and stop; scroll up from About back to Hero and stop), scrolling further at About triggers `AboutFloatingMenu` open/pulse once before exiting via a bidirectional `pixel-transition` snap (covering the screen and auto-snapping straight onto Horizontal Projects forward, or back to About when scrolling up from Projects), and returning to normal vertical scroll for Contact with accurate Navbar navigation.

**Requirements:**
- Downward Hero → About auto-scroll snap (~50% Hero scroll) that stops cleanly at About without overshooting into Projects
- Reverse upward About → Hero snap when scrolling up from About, settling cleanly at Hero top (without interfering when returning from Projects → About)
- Inside About, scrolling past initial rest state opens/pulses `AboutFloatingMenu` once per entry before continued scroll advances; `AboutFloatingMenu` hides whenever outside About
- Bidirectional GPU-composited `pixel-transition` (`12×8` grid overlay) coupled with automatic `lenis.scrollTo` snaps behind the curtain (`About → Projects` on exit, and `Projects → About` when scrolling upward past Projects start)
- Horizontal-scrolling Projects track handing back to normal vertical scroll for Contact
- Navbar `lenis.scrollTo` jumps accurately to Home, About, Projects (horizontal start), and Contact even while pinned

## Spikes

| # | Idea | Name | Type | Validates | Verdict | Tags |
|---|------|------|------|-----------|---------|------|
| 001 | scroll-choreography-rebuild | hero-about-downward-snap | standard | Bidirectional Hero ↔ About snap (~50% down & upward return) with inertia cooldown | VALIDATED | lenis, gsap, scrolltrigger, snap, bidirectional, inertia |
| 002 | scroll-choreography-rebuild | about-menu-intent-gate | standard | Pinned About intent threshold opens/pulses AboutFloatingMenu once & bidirectional pixel-transition snap (`About ↔ Projects`) | VALIDATED | gsap, scrolltrigger, about-floating-menu, pixel-transition, snap, bidirectional, lifecycle |
| 003 | scroll-choreography-rebuild | horizontal-projects-to-contact | standard | Full flow: bidirectional Hero↔About snap, bidirectional pixel-transition snap About↔Projects, horizontal Projects, vertical Contact, Navbar jumps & matchMedia | VALIDATED | gsap, scrolltrigger, horizontal-scroll, pixel-transition, bidirectional, navbar, matchmedia, lenis |
