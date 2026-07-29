import NavBar from "@/components/NavBar";
import Reveal from "@/components/landing/Reveal";
import Hero from "@/components/landing/Hero";
import Product from "@/components/landing/Product";
import Features from "@/components/landing/Features";
import SelfHost from "@/components/landing/SelfHost";
import Honesty from "@/components/landing/Honesty";
import OpenSource from "@/components/landing/OpenSource";
import Comparison from "@/components/landing/Comparison";
import Footer from "@/components/landing/Footer";

// NavBar reads the session cookie, so this page can't be statically prerendered.
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <div className="min-h-screen">
      <NavBar />
      <Reveal>
        <Hero />
        <Product />
        <Features />
        <SelfHost />
        <Honesty />
        <OpenSource />
        <Comparison />
        <Footer />
      </Reveal>
    </div>
  );
}
