import LandingImage from "@/assets/landing/landing.png";
import GuideSection from "@/common/landing/section/GuideSection";
import HeroSection from "@/common/landing/section/HeroSection";
import MapSection from "@/common/landing/section/MapSection";

export default function Landing() {
  return (
    <>
      <HeroSection
        title="Find Your Perfect"
        highlightedText="SPORTS PARTNER"
        description="Connect with local sports enthusiasts, join games, or host your own matches. Your next game is just around the corner!"
        primaryButtonText="Find Game"
        secondaryButtonText="Host Game"
        imageSrc={LandingImage}
        imageAlt="Landing Image"
      />
      <GuideSection />
      <MapSection />
    </>
  );
}
