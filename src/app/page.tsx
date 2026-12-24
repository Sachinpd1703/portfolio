// src/app/page.tsx
import PixelTransition from "@/components/ui/PixelTransition";
import Navbar from "@/components/navbar/Navbar";
import Hero from "@/components/hero/Hero";
import About from "@/components/about/About";
import Project from "@/components/projects/Projects";
import Contact from "@/components/contact/Contact";
import { PortfolioAssetsProvider } from "@/components/providers/PortfolioAssetsProvider";
import { getPublicPortfolioAssets } from "@/lib/portfolioAssets";

export const dynamic = "force-dynamic";

export default async function Home() {
  const assets = await getPublicPortfolioAssets();

  return (
    <PortfolioAssetsProvider initialAssets={assets}>
      <main className="relative">
        <PixelTransition />
        <Navbar />
        <Hero />
        <About />
        <Project />
        <Contact />
      </main>
    </PortfolioAssetsProvider>
  );
}
