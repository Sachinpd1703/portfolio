# Spike Manifest

## Ideas

### scroll-choreography-rebuild
Rebuild the portfolio scroll choreography using unified `lenis` (`1.3.23`) + single ESM `gsap/ScrollTrigger`: bidirectional Hero ↔ About auto-snap (~50% down to About and stop; scroll up from About back to Hero and stop), scrolling further at About triggers `AboutFloatingMenu` open/pulse once before advancing through a `pixel-transition` into a horizontal Projects track, and returning to normal vertical scroll for Contact with accurate Navbar navigation.

**Requirements:**
- Downward Hero → About auto-scroll snap (~50% Hero scroll) that stops cleanly at About without overshooting into Projects
- Reverse upward About → Hero snap when scrolling up from About, settling cleanly at Hero top (without interfering when returning from Projects → About)
- Inside About, scrolling past initial rest state opens/pulses `AboutFloatingMenu` once per entry before continued scroll advances; `AboutFloatingMenu` hides whenever outside About
- GPU-composited `pixel-transition` (`12×8` grid overlay) when leaving About downward into Horizontal Projects, clearing deterministically on `onEnterBack`
- Horizontal-scrolling Projects track handing back to normal vertical scroll for Contact
- Navbar `lenis.scrollTo` jumps accurately to Home, About, Projects (horizontal start), and Contact even while pinned

## Spikes

| # | Idea | Name | Type | Validates | Verdict | Tags |
|---|------|------|------|-----------|---------|------|
| 001 | scroll-choreography-rebuild | hero-about-downward-snap | standard | Bidirectional Hero ↔ About snap (~50% down & upward return) with inertia cooldown | PENDING | lenis, gsap, scrolltrigger, snap, bidirectional, inertia |
| 002 | scroll-choreography-rebuild | about-menu-intent-gate | standard | Pinned About intent threshold opens/pulses AboutFloatingMenu once, hides on exit & fires pixel-transition | PENDING | gsap, scrolltrigger, about-floating-menu, pixel-transition, pin, lifecycle |
| 003 | scroll-choreography-rebuild | horizontal-projects-to-contact | standard | Full flow: bidirectional snap, pixel-transition exit, horizontal Projects, vertical Contact, Navbar jumps & matchMedia | PENDING | gsap, scrolltrigger, horizontal-scroll, pixel-transition, bidirectional, navbar, matchmedia, lenis |
