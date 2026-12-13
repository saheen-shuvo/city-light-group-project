import AboutSection from "@/components/public/home/AboutSection";
import CTASection from "@/components/public/home/CTASection";
import FeaturedProperties from "@/components/public/home/FeaturedProperties";
import FloatingContactButtons from "@/components/public/home/FloatingContactButtons";
import HeroSection from "@/components/public/home/HeroSection";
import ServicesSection from "@/components/public/home/ServicesSection";
import TestimonialsSection from "@/components/public/home/TestimonialsSection";
import WhyChooseUs from "@/components/public/home/WhyChooseUs";
import Footer from "@/components/public/layout/Footer";
import Navbar from "@/components/public/layout/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <FeaturedProperties />
        <AboutSection />
        <ServicesSection />
        <WhyChooseUs />
        <TestimonialsSection />
        <CTASection />
      </main>
      <Footer />
      <FloatingContactButtons />
    </>
  );
}
