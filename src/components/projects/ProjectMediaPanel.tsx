// src/components/projects/ProjectMediaPanel.tsx
"use client";

import Image from "next/image";
import { usePortfolioAssets } from "@/components/providers/PortfolioAssetsProvider";

interface ProjectMediaPanelProps {
  slotKey: "project_1" | "project_2" | "project_3";
  title: string;
  className: string;
}

export default function ProjectMediaPanel({
  slotKey,
  title,
  className,
}: ProjectMediaPanelProps) {
  const { mediaBySlot } = usePortfolioAssets();
  const media = mediaBySlot[slotKey];

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {media && (
        <div className="absolute inset-0 opacity-35">
          {media.mimeType.startsWith("video/") ? (
            <video
              src={media.url}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <Image
              src={media.url}
              alt={media.title || title}
              fill
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover"
            />
          )}
        </div>
      )}
      <h2 className="relative z-10 text-center text-2xl font-bold text-white drop-shadow-md md:text-5xl">
        {title}
      </h2>
    </div>
  );
}
