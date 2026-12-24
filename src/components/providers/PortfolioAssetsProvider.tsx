// src/components/providers/PortfolioAssetsProvider.tsx
"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  DEFAULT_RESUME_CONTENT,
  DEFAULT_RESUME_PDF_URL,
} from "@/lib/portfolioDefaults";
import type { PublicPortfolioAssets } from "@/lib/portfolioAssets";

const defaultAssets: PublicPortfolioAssets = {
  resumeUrl: DEFAULT_RESUME_PDF_URL,
  resumeContent: DEFAULT_RESUME_CONTENT,
  mediaBySlot: {},
};

const PortfolioAssetsContext =
  createContext<PublicPortfolioAssets>(defaultAssets);

export function PortfolioAssetsProvider({
  initialAssets,
  children,
}: {
  initialAssets: PublicPortfolioAssets;
  children: ReactNode;
}) {
  return (
    <PortfolioAssetsContext.Provider value={initialAssets}>
      {children}
    </PortfolioAssetsContext.Provider>
  );
}

export function usePortfolioAssets() {
  return useContext(PortfolioAssetsContext);
}
