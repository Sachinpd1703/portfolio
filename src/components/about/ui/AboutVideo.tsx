// src/components/about/ui/AboutVideo.tsx
"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { Capriola } from "next/font/google";
import { useLiquidGlass } from "@/hooks/useLiquidGlass";
import { usePortfolioAssets } from "@/components/providers/PortfolioAssetsProvider";
import type { AboutVideoProps } from "../types/about.types";

const capriola = Capriola({
  weight: "400",
  subsets: ["latin"],
});

export default function AboutVideo({
  rootRef,
  frameRef,
}: AboutVideoProps) {
  useLiquidGlass({
    scale: -140,      // strong cinematic magnification bulge
    chroma: 10,       // rich chromatic aberration prism fringe
    border: 0.5,      // narrow border refraction
    blur: 4,          // background blur
    saturate: 1.8,    // high saturation boost for video background
    fallbackBlur: 20, // robust fallback for Firefox/Safari
  }, frameRef);

  const { mediaBySlot } = usePortfolioAssets();
  const introVideo = mediaBySlot.intro_video;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = () => {
    if (!videoRef.current) return;
    void videoRef.current.play();
    setIsPlaying(true);
  };

  return (
    <div
      ref={rootRef}
      className="relative z-30 mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center justify-center px-4 pt-28 opacity-0 md:px-8"
    >
      <div
        ref={frameRef}
        className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-[2rem] border border-cyan-300/20 bg-slate-950/15 shadow-[0_30px_100px_rgba(8,47,73,0.38),inset_0_1px_1px_rgba(255,255,255,0.45),inset_0_-8px_20px_rgba(255,255,255,0.06),inset_0_0_0_1px_rgba(255,255,255,0.12)]"
      >
        {introVideo ? (
          <>
            <video
              ref={videoRef}
              src={introVideo.url}
              controls={isPlaying}
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="h-full w-full object-cover"
            />
            {!isPlaying && (
              <button
                aria-label="Play intro video"
                onClick={handlePlay}
                className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/35 backdrop-blur-xs transition hover:bg-slate-950/20"
                type="button"
              >
                <span className="grid h-20 w-20 place-items-center rounded-full border border-cyan-100/50 bg-cyan-200/20 text-cyan-50 shadow-[0_0_38px_rgba(103,232,249,0.35)] backdrop-blur-xl transition hover:scale-105 hover:bg-cyan-200/30">
                  <Play className="ml-1 h-9 w-9 fill-current" />
                </span>
                <p className="mt-4 text-xs font-bold tracking-[0.3em] text-cyan-100 uppercase">
                  {introVideo.title}
                </p>
              </button>
            )}
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(103,232,249,0.28),transparent_34%),linear-gradient(135deg,rgba(15,23,42,0.52),rgba(14,116,144,0.22),rgba(30,41,59,0.62))]" />
            <div className="relative flex h-full flex-col items-center justify-center p-6 text-center">
              <button
                aria-label="Video intro placeholder"
                className="grid h-20 w-20 place-items-center rounded-full border border-cyan-100/50 bg-cyan-200/20 text-cyan-50 shadow-[0_0_38px_rgba(103,232,249,0.35)] backdrop-blur-xl transition hover:scale-105 hover:bg-cyan-200/30"
                type="button"
              >
                <Play className="ml-1 h-9 w-9 fill-current" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
