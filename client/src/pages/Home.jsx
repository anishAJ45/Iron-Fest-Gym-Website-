import { useEffect } from "react";
import HeroSlider from "../components/home/HeroSlider";
import AboutSection from "../components/home/AboutSection";
import FAQSection from "../components/home/FAQSection";
import TestimonialsSection from "../components/home/TestimonialsSection";
import CTASection from "../components/home/CTASection";
import Footer from "../components/home/Footer";

export default function Home() {
  useEffect(() => {
    document.title = "IronForge | Elite Strength & Conditioning";
  }, []);

  return (
    <main className="bg-charcoal-900 text-white overflow-x-hidden min-h-screen">
      {/* 1 — Hero with auto-slider */}
      <HeroSlider />

      {/* 2 — About Us */}
      <AboutSection />


      {/* 4 — FAQ Accordion */}
      <FAQSection />

      {/* 4 — Customer Testimonials (marquee) */}
      <TestimonialsSection />

      {/* 5 — Final CTA */}
      <CTASection />

      {/* 6 — Footer */}
      <Footer />
    </main>
  );
}
