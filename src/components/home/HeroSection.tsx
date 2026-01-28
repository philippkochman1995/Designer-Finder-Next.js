import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProfessionCard } from './ProfessionCard';
import { BudgetSelector } from './BudgetSelector';
import { PROFESSIONS, type Profession, type BudgetLevel } from '@/lib/constants';
import heroImage from '@/assets/hero-designer-workspace.jpg';

export function HeroSection() {
  const navigate = useNavigate();
  const [selectedProfessions, setSelectedProfessions] = useState<Profession[]>([]);
  const [selectedBudgets, setSelectedBudgets] = useState<BudgetLevel[]>([]);

  const toggleProfession = (id: Profession) => {
    setSelectedProfessions((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleBudget = (budget: BudgetLevel) => {
    setSelectedBudgets((prev) =>
      prev.includes(budget) ? prev.filter((b) => b !== budget) : [...prev, budget]
    );
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (selectedProfessions.length > 0) {
      params.set('profession', selectedProfessions.join(','));
    }
    if (selectedBudgets.length > 0) {
      params.set('budget', selectedBudgets.join(','));
    }
    navigate(`/designer?${params.toString()}`);
  };

  const hasSelection = selectedProfessions.length > 0 || selectedBudgets.length > 0;

  return (
    <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-transparent" />
      </div>

      <div className="container relative flex min-h-[calc(100vh-4rem)] items-center py-12 lg:py-16">
        {/* Selection Card */}
        <Card className="w-full max-w-xl border-0 bg-background/95 p-6 shadow-xl backdrop-blur-sm md:p-8 lg:p-10">
          {/* Hero Text */}
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Finde den richtigen{' '}
              <span className="text-primary">Designer</span>
            </h1>
            <p className="mt-4 text-base text-muted-foreground md:text-lg">
              Wähle eine Profession und dein Budget – wir zeigen dir die besten Designer für dein Projekt.
            </p>
          </div>

          {/* Profession Cards */}
          <div className="mb-6">
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Was suchst du?
            </h2>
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
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Dein Budget
            </h2>
            <BudgetSelector
              selectedBudgets={selectedBudgets}
              onToggle={toggleBudget}
            />
          </div>

          {/* CTA Button */}
          <Button
            size="lg"
            onClick={handleSearch}
            className="group w-full gap-2 text-base"
          >
            {hasSelection ? (
              <>
                Designer anzeigen
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            ) : (
              <>
                Alle Designer entdecken
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </Button>
        </Card>
      </div>
    </section>
  );
}
