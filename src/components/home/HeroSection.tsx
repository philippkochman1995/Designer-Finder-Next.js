import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfessionCard } from "./ProfessionCard";
import { BudgetSelector } from "./BudgetSelector";
import { PROFESSIONS, type Profession, type BudgetLevel } from "@/lib/constants";
import heroImage from "@/assets/hero-designer-workspace.jpg";

/**
 * ✏️ Hero-Bild & Credit konfigurieren:
 * - HERO_IMAGE_SRC: Pfad zum Bild (import oben ändern oder URL eintragen)
 * - HERO_CREDIT_NAME: Name der/des Designer:in
 * - HERO_CREDIT_SLUG: Slug für den Profil-Link (/profil/...)
 */
const HERO_IMAGE_SRC =
  "https://thpidzdsdtyagmljvdba.supabase.co/storage/v1/object/public/hero-images/839f357d8d85a06a4770e5971a966415.webp";
const HERO_CREDIT_NAME = "Philipp Gründling";
const HERO_CREDIT_SLUG = "philipp-gruendling";

export function HeroSection() {
  const navigate = useNavigate();
  const [selectedProfessions, setSelectedProfessions] = useState<Profession[]>([]);
  const [selectedBudgets, setSelectedBudgets] = useState<BudgetLevel[]>([]);

  const toggleProfession = (id: Profession) => {
    setSelectedProfessions((prev) => (prev.includes(id) ? [] : [id]));
  };

  const toggleBudget = (budget: BudgetLevel) => {
    setSelectedBudgets((prev) => (prev.includes(budget) ? prev.filter((b) => b !== budget) : [...prev, budget]));
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    const basePath = selectedProfessions.length === 1 ? `/designer/${selectedProfessions[0]}` : "/designer";

    if (selectedProfessions.length > 1) {
      params.set("profession", selectedProfessions.join(","));
    }
    if (selectedBudgets.length > 0) {
      params.set("budget", selectedBudgets.join(","));
    }

    const query = params.toString();
    navigate(query ? `${basePath}?${query}` : basePath);
  };

  const hasSelection = selectedProfessions.length > 0 || selectedBudgets.length > 0;

  return (
    <section className="relative overflow-hidden md:min-h-[calc(100vh-4rem)]">
      {/* Background Image – only on desktop */}
      <div
        className="absolute inset-0 hidden bg-cover bg-center bg-no-repeat md:block"
        style={{ backgroundImage: `url('${HERO_IMAGE_SRC}')` }}
      />
      <Link
        to={`/profil/${HERO_CREDIT_SLUG}`}
        className="absolute bottom-8 right-8 z-10 hidden text-md text-white/80 hover:text-white md:block"
      >
        Design: {HERO_CREDIT_NAME}
      </Link>

      <div className="container relative flex items-start py-8 md:min-h-[calc(100vh-4rem)] md:items-center md:py-12 lg:py-16">
        {/* Selection Card – plain div on mobile, Card on desktop */}
        <div className="w-full md:max-w-lg md:rounded-xl md:border-0 md:bg-background/100 md:p-8 md:shadow-xl md:backdrop-blur-sm lg:p-10">
          {/* Hero Text */}
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Finde die richtige <span className="text-primary">Designer:in</span> in Österreich
            </h1>
            <p className="mt-4 text-base text-muted-foreground md:text-lg">
              Wähle eine Profession und dein Budget – wir zeigen dir die besten Designer:innen für dein Projekt.
            </p>
          </div>

          {/* Profession Cards */}
          <div className="mb-6">
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-muted-foreground">Was suchst du?</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {PROFESSIONS.map((profession) => (
                <ProfessionCard
                  key={profession.id}
                  profession={profession}
                  isSelected={selectedProfessions.includes(profession.id)}
                  onToggle={toggleProfession}
                />
              ))}
            </div>
          </div>

          {/* Budget Selector */}
          <div className="mb-8">
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-muted-foreground">Dein Budget</h2>
            <BudgetSelector selectedBudgets={selectedBudgets} onToggle={toggleBudget} />
          </div>

          {/* CTA Button */}
          <Button size="lg" onClick={handleSearch} className="group w-full gap-2 text-base">
            {hasSelection ? (
              <>
                Designer:innen anzeigen
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            ) : (
              <>
                Alle Designer:innen entdecken
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
