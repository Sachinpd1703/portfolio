// src/components/projects/Projects.tsx
"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useScrollContext } from "@/components/providers/ScrollProvider";
import Project1 from "./Project1";
import Project2 from "./Project2";
import Project3 from "./Project3";

export default function Projects() {
  const { isProgrammaticNavRef } = useScrollContext();
  const sectionRef = useRef<HTMLDivElement>(null);
  const slideContainerRef = useRef<HTMLDivElement>(null);
  
  // Refs for each project panel
  const panel1Ref = useRef<HTMLDivElement>(null);
  const panel2Ref = useRef<HTMLDivElement>(null);
  const panel3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Use gsap.context for safe React cleanup
    const ctx = gsap.context(() => {
      // Initial state: hidden and container in place
      gsap.set(sectionRef.current, { autoAlpha: 0 });
      gsap.set(slideContainerRef.current, { x: 0 });

      // Position panels: all panels start off-screen to the right
      gsap.set(panel1Ref.current, { x: "100vw", scale: 1, opacity: 1, transformOrigin: "left center" });
      gsap.set(panel2Ref.current, { x: "100vw", scale: 1, opacity: 1, transformOrigin: "left center" });
      gsap.set(panel3Ref.current, { x: "100vw", scale: 1, opacity: 1, transformOrigin: "left center" });

      // Master timeline for the entire Projects sequence
      // We use the same trigger as About to stay perfectly in sync
      const tl = gsap.timeline({
        scrollTrigger: {
          id: "projects-sequence",
          trigger: "#about-section", // Target the About section trigger
          start: "top top",
          pin: false, // About component handles the pin
          scrub: 1,
          // Match the About section end (6000px)
          end: "+=6000", 
          snap: {
            snapTo: (value) => {
              if (isProgrammaticNavRef.current || value < 0.333) {
                return value; // Bypass snap during programmatic nav or About tabs window
              }
              // Snapping thresholds: 0.333 (About ends), 0.5 (Panel 1 active), 0.667 (Panel 2 active), 0.833 (Panel 3 active), 1.0 (Fade out ends)
              const points = [0.333, 0.5, 0.667, 0.833, 1.0];
              return points.reduce((prev, curr) => 
                Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev
              );
            },
            duration: { min: 0.25, max: 0.5 },
            delay: 0.05,
            ease: "power2.out",
          }
        },
      });

      // Stage 1: Interaction Window (Wait 2000px)
      tl.to({}, { duration: 2 }); 

      // Stage 2: Fade the Projects container in and slide Panel 1 in from the right (1000px)
      tl.to(sectionRef.current, { autoAlpha: 1, duration: 0.2 })
        .to(panel1Ref.current, {
          x: 0,
          ease: "none",
          duration: 1, 
        }, "-=0.2");

      // Stage 3: Transition Panel 1 -> Panel 2 (1000px)
      // Panel 1 shrinks a little bit while Panel 2 slides on top of it
      tl.addLabel("panel2_enter")
        .to(panel1Ref.current, {
          scale: 0.92,
          opacity: 0.6,
          ease: "none",
          duration: 1,
        }, "panel2_enter")
        .to(panel2Ref.current, {
          x: 0,
          ease: "none",
          duration: 1,
        }, "panel2_enter");

      // Stage 4: Transition Panel 2 -> Panel 3 (1000px)
      // Panel 2 shrinks a little bit while Panel 3 slides on top of it.
      // Panel 1 recedes further and fades out.
      tl.addLabel("panel3_enter")
        .to(panel2Ref.current, {
          scale: 0.92,
          opacity: 0.6,
          ease: "none",
          duration: 1,
        }, "panel3_enter")
        .to(panel1Ref.current, {
          scale: 0.85,
          opacity: 0,
          ease: "none",
          duration: 1,
        }, "panel3_enter")
        .to(panel3Ref.current, {
          x: 0,
          ease: "none",
          duration: 1, 
        }, "panel3_enter");

      // Stage 5: Fade Projects section out completely (1000px)
      // This ensures Projects is hidden before the About pin ends and Contact is scrolled to
      tl.to(sectionRef.current, {
        autoAlpha: 0,
        ease: "none",
        duration: 1,
      });

    }, sectionRef);

    return () => ctx.revert(); // Cleanup on unmount
  }, [isProgrammaticNavRef]);

  return (
    // 1. The Pinned Container: Fixed inset-0 to stay on top of the pinned About section.
    // Initial invisible/autoAlpha handled by GSAP.
    <section 
      ref={sectionRef} 
      className="pointer-events-none fixed inset-0 h-screen w-full overflow-hidden bg-transparent z-50"
    >
      {/* 2. The Entrance Slide Container: Starts off-screen to the right. 
          pointer-events-auto restores interaction once this layer slides in. */}
      <div 
        ref={slideContainerRef}
        className="pointer-events-auto h-full w-full bg-[#0f2854] relative overflow-hidden"
      >
        
        {/* Panel 1 */}
        <div 
          ref={panel1Ref}
          className="absolute inset-0 h-full w-full transform-gpu"
        >
          <Project1 />
        </div>

        {/* Panel 2 */}
        <div 
          ref={panel2Ref}
          className="absolute inset-0 h-full w-full transform-gpu"
        >
          <Project2 />
        </div>

        {/* Panel 3 */}
        <div 
          ref={panel3Ref}
          className="absolute inset-0 h-full w-full transform-gpu"
        >
          <Project3 />
        </div>

      </div>
    </section>
  );
}