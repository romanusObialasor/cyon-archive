import HeroSection from "../components/home/HeroSection";
import StationGrid from "../components/home/StationGrid";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroSection />
      <StationGrid />
    </main>
  );
}
