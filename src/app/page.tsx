import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import NewsSection from "@/components/NewsSection";
import RecentActivitySection from "@/components/RecentActivitySection";
import AchievementsSection from "@/components/AchievementsSection";
import PublicationsSection from "@/components/PublicationsSection";
import MembersSection from "@/components/MembersSection";
import DivisionsSection from "@/components/DivisionsSection";
import BrandingBanner from "@/components/BrandingBanner";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <HeroSection />
      <AboutSection />
      <NewsSection />
      <AchievementsSection />
      <PublicationsSection />
      <RecentActivitySection />
      <MembersSection />
      <DivisionsSection />
      <BrandingBanner />
      <Footer />
    </>
  );
}
