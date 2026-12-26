// src/components/about/About.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useScrollContext } from "@/components/providers/ScrollProvider";
import HeroClouds from "@/components/hero/clouds/HeroClouds";
import BackgroundAbout from "./BackgroundAbout";
import AboutFloatingMenu from "./AboutFloatingMenu";
import {
  playResumeEntry,
  playSplitEntry,
  playVideoEntry,
} from "./animations/aboutAnimations";
import type { AboutPersonality } from "./types/about.types";
import AboutResume from "./ui/AboutResume";
import AboutSplit from "./ui/AboutSplit";
import AboutVideo from "./ui/AboutVideo";

export default function About() {
  const {
    isProgrammaticNavRef,
    isTransitioningRef,
    isReducedMotion,
    setActiveZone,
    pixelTransitionTo,
  } = useScrollContext();
  const [activePersonality, setActivePersonality] =
    useState<AboutPersonality>("split");
  const [renderedPersonality, setRenderedPersonality] =
    useState<AboutPersonality>("split");
  const [hasEntered, setHasEntered] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const hasEnteredRef = useRef(false);
  const isInAboutRef = useRef(false);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const splitLeftRef = useRef<HTMLDivElement>(null);
  const splitAvatarRef = useRef<HTMLDivElement>(null);
  const splitRightRef = useRef<HTMLDivElement>(null);
  const resumePanelRef = useRef<HTMLDivElement>(null);
  const resumeDetailsRef = useRef<HTMLDivElement>(null);
  const videoFrameRef = useRef<HTMLDivElement>(null);
  const videoCaptionRef = useRef<HTMLDivElement>(null);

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
        if (!sectionRef.current) return;

        // Mobile (<768px) or reduced-motion: unpinned vertical flow with immediate reveal
        if (!isDesktop || reduceMotion) {
          hasEnteredRef.current = true;
          isInAboutRef.current = true;
          setHasEntered(true);

          ScrollTrigger.create({
            trigger: sectionRef.current,
            start: "top 65%",
            end: "bottom 35%",
            onEnter: () => {
              setIsMenuVisible(true);
              setActiveZone("about");
            },
            onEnterBack: () => {
              setIsMenuVisible(true);
              setActiveZone("about");
            },
            onLeave: () => setIsMenuVisible(false),
            onLeaveBack: () => setIsMenuVisible(false),
          });
          return;
        }

        // Desktop motion branch: independent pin (+=1400) + 25% scroll-intent menu gate
        let hasOpenedOnScroll = false;

        const handleEnterAbout = () => {
          isInAboutRef.current = true;
          hasOpenedOnScroll = false;
          if (!isProgrammaticNavRef.current) {
            setActiveZone("about");
          }
          setIsMenuVisible(true);

          if (!hasEnteredRef.current) {
            hasEnteredRef.current = true;
            setHasEntered(true);
          } else if (
            !activeTimelineRef.current ||
            activeTimelineRef.current.progress() === 0 ||
            activeTimelineRef.current.reversed()
          ) {
            activeTimelineRef.current?.timeScale(1).play(0);
          }
        };

        ScrollTrigger.create({
          id: "about-pin",
          trigger: sectionRef.current,
          start: "top top",
          end: "+=1400",
          pin: true,
          refreshPriority: 2,
          onEnter: handleEnterAbout,
          onEnterBack: handleEnterAbout,
          onUpdate: (self) => {
            if (isProgrammaticNavRef.current || isTransitioningRef.current) {
              return;
            }

            if (
              self.direction === 1 &&
              self.progress >= 0.25 &&
              !hasOpenedOnScroll
            ) {
              hasOpenedOnScroll = true;
              window.dispatchEvent(new Event("force-menu-open"));
              context.add(() => {
                gsap.killTweensOf("#about-floating-menu");
                gsap.fromTo(
                  "#about-floating-menu",
                  { boxShadow: "0px 0px 0px rgba(34,211,238,0)" },
                  {
                    boxShadow: "0px 0px 32px rgba(34,211,238,0.85)",
                    yoyo: true,
                    repeat: 3,
                    duration: 0.18,
                    ease: "power2.out",
                    clearProps: "boxShadow",
                  },
                );
              });
            }
          },
          onLeave: () => {
            isInAboutRef.current = false;
            setIsMenuVisible(false);
            activeTimelineRef.current?.timeScale(1.5).reverse();

            if (!isTransitioningRef.current && !isProgrammaticNavRef.current) {
              const projSt = ScrollTrigger.getById("projects-horizontal");
              const target = projSt
                ? Math.ceil(projSt.start)
                : "#projects-section";
              pixelTransitionTo(target, "projects");
            }
          },
          onLeaveBack: () => {
            isInAboutRef.current = false;
            setIsMenuVisible(false);
            hasOpenedOnScroll = false;
            activeTimelineRef.current?.timeScale(1.5).reverse();
          },
        });
      },
    );

    return () => {
      activeTimelineRef.current?.kill();
      gsap.killTweensOf("#about-floating-menu");
      gsap.set("#about-floating-menu", { clearProps: "boxShadow" });
      mm.revert();
    };
  }, [
    isProgrammaticNavRef,
    isTransitioningRef,
    pixelTransitionTo,
    setActiveZone,
  ]);

  // --- TAB SWITCHING EXIT ANIMATION ---
  useEffect(() => {
    if (activePersonality === renderedPersonality) {
      if (hasEntered && rootRef.current) {
        gsap.killTweensOf(rootRef.current);
        gsap.set(rootRef.current, {
          autoAlpha: 1,
          clearProps: "transform,filter",
        });
      }
      return;
    }

    let isCancelled = false;

    // Swap immediately if About hasn't entered, reduced-motion is active, or rootRef is missing
    if (!hasEntered || isReducedMotion || !rootRef.current) {
      setRenderedPersonality(activePersonality);
      return;
    }

    const currentRoot = rootRef.current;

    gsap.to(currentRoot, {
      y: 40,
      opacity: 0,
      scale: 0.95,
      filter: "blur(8px)",
      duration: 0.35,
      ease: "power2.in",
      onComplete: () => {
        if (!isCancelled) {
          setRenderedPersonality(activePersonality);
        }
      },
    });

    return () => {
      isCancelled = true;
      gsap.killTweensOf(currentRoot);
    };
  }, [activePersonality, renderedPersonality, hasEntered, isReducedMotion]);

  useEffect(() => {
    if (!hasEntered) return;

    activeTimelineRef.current?.kill();

    if (renderedPersonality === "split") {
      activeTimelineRef.current = playSplitEntry({
        rootRef,
        leftRef: splitLeftRef,
        avatarRef: splitAvatarRef,
        rightRef: splitRightRef,
      });
    } else if (renderedPersonality === "resume") {
      activeTimelineRef.current = playResumeEntry({
        rootRef,
        panelRef: resumePanelRef,
        detailsRef: resumeDetailsRef,
      });
    } else if (renderedPersonality === "video") {
      activeTimelineRef.current = playVideoEntry({
        rootRef,
        frameRef: videoFrameRef,
        captionRef: videoCaptionRef,
      });
    }

    if (isReducedMotion) {
      activeTimelineRef.current?.progress(1);
    } else if (!isInAboutRef.current) {
      // WR-05: Prevent async exit completion outside About from playing new tab forward while hidden
      activeTimelineRef.current?.progress(0).pause();
    }

    return () => {
      activeTimelineRef.current?.kill();
    };
  }, [renderedPersonality, hasEntered, isReducedMotion]);

  const renderPersonality = () => {
    if (renderedPersonality === "resume") {
      return (
        <AboutResume
          rootRef={rootRef}
          panelRef={resumePanelRef}
          detailsRef={resumeDetailsRef}
        />
      );
    }

    if (renderedPersonality === "video") {
      return (
        <AboutVideo
          rootRef={rootRef}
          frameRef={videoFrameRef}
          captionRef={videoCaptionRef}
        />
      );
    }

    return (
      <AboutSplit
        rootRef={rootRef}
        leftRef={splitLeftRef}
        avatarRef={splitAvatarRef}
        rightRef={splitRightRef}
      />
    );
  };

  return (
    <section
      id="about-section"
      ref={sectionRef}
      className="noise relative z-30 flex h-auto min-h-screen items-center justify-center overflow-x-hidden bg-[#0f2854] md:motion-safe:h-screen md:motion-safe:overflow-hidden"
    >
      <BackgroundAbout />
      <HeroClouds placement="top" active={isMenuVisible} />
      {renderPersonality()}
      <AboutFloatingMenu
        activePersonality={activePersonality}
        isVisible={isMenuVisible}
        setActivePersonality={setActivePersonality}
      />
    </section>
  );
}
