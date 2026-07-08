"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";

export default function DevelopmentSplash() {
  const buttonRef = useLiquidGlass({
    scale: -80, // balanced displacement scale
    chroma: 4, // subtle chromatic aberration
    border: 0.1, // edge refraction boundary
    blur: 3, // background blur
    saturate: 1.5, // saturation boost
    fallbackBlur: 8, // fallback blur
  }) as React.RefObject<HTMLButtonElement>;

  // Start as true so it's part of the initial HTML/Server-side render
  const [isVisible, setIsVisible] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const checkVisit = () => {
      const visitData = localStorage.getItem("devSplashData");
      const TEN_MINUTES = 10 * 60 * 1000;
      let shouldShow = false;

      if (visitData) {
        try {
          const { timestamp } = JSON.parse(visitData);
          const now = new Date().getTime();
          if (now - timestamp > TEN_MINUTES) {
            shouldShow = true;
          }
        } catch {
          shouldShow = true;
        }
      } else {
        shouldShow = true;
      }

      if (!shouldShow) {
        setIsVisible(false);
      }
      setIsInitialized(true);
    };

    checkVisit();
  }, []);

  // Handle Scroll Lock
  useEffect(() => {
    // Only lock scroll if it's actually visible AND we've finished checking localStorage
    if (isVisible && isInitialized) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isVisible, isInitialized]);

  const handleEnter = () => {
    const visitData = {
      timestamp: new Date().getTime(),
    };
    localStorage.setItem("devSplashData", JSON.stringify(visitData));
    setIsVisible(false);
    // Remove the class so the site becomes visible and scrollable
    document.documentElement.classList.remove("splash-active");
  };

  // If we've checked and it shouldn't be visible, don't render anything
  if (!isVisible && isInitialized) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          id="critical-splash-shield"
          initial={false}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#111827] p-4 text-center text-white"
        >
          {/* Only show content once we've confirmed it's a first visit to avoid flashing text for repeat users */}
          {isInitialized && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center gap-6"
            >
              <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
                Still in development
              </h1>
              <p className="max-w-md text-sm text-gray-400 md:text-base">
                I&apos;m currently crafting this experience. Some sections might be
                incomplete,{" "}
                <strong>adjust screen size for better experience</strong>,but
                feel free to explore the progress.
              </p>
              <motion.button
                ref={buttonRef}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleEnter}
                className="mt-4 rounded-full border border-blue-500/20 bg-gradient-to-b from-blue-500/10 to-blue-600/5 px-8 py-3 font-medium text-white shadow-[0_4px_24px_rgba(37,99,235,0.25),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-4px_10px_rgba(255,255,255,0.05),inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-colors duration-300 hover:from-blue-500/20 hover:to-blue-600/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                Enter Portfolio
              </motion.button>
            </motion.div>
          )}

          <div className="absolute bottom-10 text-[10px] tracking-[0.2em] text-gray-600 uppercase">
            © 2026 Sachin Prasad
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
