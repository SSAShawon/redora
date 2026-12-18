import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { ImpactSection } from "@/components/home/ImpactSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { BloodGroupsSection } from "@/components/home/BloodGroupsSection";
import { FeaturedRequestsSection } from "@/components/home/FeaturedRequestsSection";
import { DonorCtaSection } from "@/components/home/DonorCtaSection";
import { ContactSection } from "@/components/home/ContactSection";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8F7] text-[#242124]">
      <Navbar />

      <main className="flex-1">
        <HeroSection />
        <ImpactSection />
        <HowItWorksSection />
        <BloodGroupsSection />
        <FeaturedRequestsSection />
        <DonorCtaSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
