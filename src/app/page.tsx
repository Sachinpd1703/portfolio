// src/app/page.tsx
import PixelTransition from "@/components/ui/PixelTransition";
import Navbar from "@/components/navbar/Navbar";
import Hero from "@/components/hero/Hero";
import About from "@/components/about/About";
import Project from "@/components/projects/Projects";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/footer/Footer";
import ContactScene from "@/components/contact-demo/ContactScene";

export default function Home() {
  return (
    <main className="relative">
      <PixelTransition />
      <Navbar />
      <Hero />
      <About />
      <Project />
      <Contact />
      {/* <Footer /> */}
      {/* <ContactScene /> */}
    </main>
  );
}
