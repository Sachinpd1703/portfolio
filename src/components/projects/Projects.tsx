// src/components/projects/Projects.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useScrollContext } from "@/components/providers/ScrollProvider";
import Project1 from "./Project1";
import Project2 from "./Project2";
import Project3 from "./Project3";

const projectPanels = [
  { id: "focusflow", Component: Project1 },
  { id: "suggapanchhi", Component: Project2 },
  { id: "metaguard", Component: Project3 },
];

export default function Projects() {
  const {
    activeZoneRef,
    isCooldownRef,
    isProgrammaticNavRef,
    isSnappingRef,
    isTransitioningRef,
    pixelTransitionTo,
    setActiveZone,
  } = useScrollContext();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        reduceMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions ?? {};

        if (!isDesktop || reduceMotion) {
          setProgressPct(0);
          if (sectionRef.current) {
            ScrollTrigger.create({
              id: "projects-mobile-zone",
              trigger: sectionRef.current,
              start: "top 65%",
              end: "bottom 35%",
              onEnter: () => {
                if (!isProgrammaticNavRef.current) {
                  setActiveZone("projects");
                }
              },
              onEnterBack: () => {
                if (!isProgrammaticNavRef.current) {
                  setActiveZone("projects");
                }
              },
              onLeaveBack: () => {
                if (!isProgrammaticNavRef.current) {
                  setActiveZone("about");
                }
              },
            });
          }

          ScrollTrigger.create({
            id: "contact-trigger",
            trigger: "#contact-section",
            start: "top center",
            onEnter: () => {
              if (
                !isProgrammaticNavRef.current &&
                !isTransitioningRef.current
              ) {
                setActiveZone("contact");
              }
            },
            onEnterBack: () => {
              if (
                !isProgrammaticNavRef.current &&
                !isTransitioningRef.current
              ) {
                setActiveZone("contact");
              }
            },
          });
          return;
        }

        const section = sectionRef.current;
        const track = trackRef.current;
        if (!section || !track) return;

        const getDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth);

        gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            id: "projects-horizontal",
            trigger: section,
            start: "top top",
            end: () => `+=${getDistance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            onEnter: () => {
              if (
                !isTransitioningRef.current &&
                !isProgrammaticNavRef.current
              ) {
                setActiveZone("projects");
              }
            },
            onEnterBack: () => {
              if (
                !isTransitioningRef.current &&
                !isProgrammaticNavRef.current
              ) {
                setActiveZone("projects");
              }
            },
            onUpdate: (self) => {
              setProgressPct(Math.round(self.progress * 100));
            },
            onLeave: () => {
              if (isProgrammaticNavRef.current || isTransitioningRef.current) {
                return;
              }
              setActiveZone("contact");
            },
            onLeaveBack: () => {
              if (
                isTransitioningRef.current ||
                isProgrammaticNavRef.current ||
                isSnappingRef.current ||
                isCooldownRef.current
              ) {
                return;
              }
              if (activeZoneRef.current === "projects") {
                const aboutSt = ScrollTrigger.getById("about-pin");
                const target = aboutSt
                  ? Math.ceil(aboutSt.start)
                  : "#about-section";
                pixelTransitionTo(target, "about");
              }
            },
          },
        });

        ScrollTrigger.create({
          id: "contact-trigger",
          trigger: "#contact-section",
          start: "top center",
          refreshPriority: 0,
          onEnter: () => {
            if (!isProgrammaticNavRef.current && !isTransitioningRef.current) {
              setActiveZone("contact");
            }
          },
          onEnterBack: () => {
            if (!isProgrammaticNavRef.current && !isTransitioningRef.current) {
              setActiveZone("contact");
            }
          },
        });
      },
    );

    return () => mm.revert();
  }, [
    activeZoneRef,
    isCooldownRef,
    isProgrammaticNavRef,
    isSnappingRef,
    isTransitioningRef,
    pixelTransitionTo,
    setActiveZone,
  ]);

  return (
    <section
      id="projects-section"
      ref={sectionRef}
      className="relative z-30 h-auto min-h-screen w-full overflow-visible bg-[#0f2854] md:motion-safe:h-screen md:motion-safe:overflow-hidden"
    >
      <div className="pointer-events-none relative z-10 flex items-center justify-between px-4 pt-24 pb-4 md:px-6 md:motion-safe:absolute md:motion-safe:top-0 md:motion-safe:right-0 md:motion-safe:left-0 md:motion-safe:pb-0">
        <span className="text-sm tracking-widest text-white/70 uppercase">
          PROJECTS
        </span>
        <span className="hidden items-center rounded-full border border-[#22d3ee]/30 bg-[#0f2854]/80 px-3 py-1 text-sm text-[#22d3ee] md:motion-safe:inline-flex">
          {progressPct}%
        </span>
      </div>

      {projectPanels.length > 0 ? (
        <div
          ref={trackRef}
          id="projects-track"
          className="flex h-auto w-full flex-col md:motion-safe:h-full md:motion-safe:w-max md:motion-safe:flex-row md:motion-safe:items-center"
        >
          {projectPanels.map(({ id, Component }) => (
            <div
              key={id}
              className="flex h-auto min-h-[50vh] w-full shrink-0 md:motion-safe:h-full md:motion-safe:w-screen"
            >
              <Component />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center text-white">
          <h2 className="text-2xl font-bold md:text-5xl">
            No projects available
          </h2>
          <p className="mt-4 max-w-md text-base text-white/70">
            Project showcase cards could not be loaded. Scroll down to Contact
            or reload the page to restore the showcase.
          </p>
        </div>
      )}
    </section>
  );
}
