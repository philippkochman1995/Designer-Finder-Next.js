"use client";
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { FeaturedDesigners } from '@/components/home/FeaturedDesigners';
import { SEO } from '@/components/SEO';

const Index = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <SEO 
        title="DesignerFinder"
        description="Finde verifizierte Designer:innen für Grafikdesign, Webdesign, Fotografie und mehr. Die Plattform für Kreativprojekte in Österreich."
      />
      <Header />
      <main className="flex-1">
        <HeroSection />
        <FeaturedDesigners />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
