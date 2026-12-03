import { useEffect } from "react";
import PricingSection from "../components/home/PricingSection";
import Footer from "../components/home/Footer";

export default function Membership() {
  useEffect(() => {
    document.title = "Membership Plans | IronForge";
    window.scrollTo(0, 0);
    // Force trigger scroll-reveal for elements already in viewport on page load
    setTimeout(() => {
      const elements = document.querySelectorAll(
        ".butter-reveal, .butter-reveal-left, .butter-reveal-right"
      );
      elements.forEach((el) => el.classList.add("is-visible"));
    }, 50);
  }, []);

  return (
    <main className="overflow-x-hidden min-h-screen pt-20" style={{ background: "#101010", color: "#FFF8E8" }}>
      <PricingSection />
      <Footer />
    </main>
  );
}
