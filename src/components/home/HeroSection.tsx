import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProfessionCard } from './ProfessionCard';
import { BudgetSelector } from './BudgetSelector';
import { PROFESSIONS, type Profession, type BudgetLevel } from '@/lib/constants';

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
    <section className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 gradient-hero" />
      
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-60 w-60 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="container relative py-16 md:py-24 lg:py-32">
        {/* Hero Text */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm text-primary-foreground/90">
            <Sparkles className="h-4 w-4" />
            <span>Verifizierte Designer aus Österreich & Deutschland</span>
          </div>
          
          <h1 className="font-display text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl">
            Finde den richtigen Designer{' '}
            <span className="relative">
              <span className="relative z-10">in 30 Sekunden</span>
              <span className="absolute bottom-2 left-0 right-0 h-3 bg-primary/30" />
            </span>
          </h1>
          
          <p className="mt-6 text-lg text-primary-foreground/70 md:text-xl">
            Wähle eine Profession und dein Budget – wir zeigen dir die besten Designer für dein Projekt.
          </p>
        </div>

        {/* Selection Area */}
        <div className="mx-auto mt-12 max-w-4xl">
          {/* Profession Cards */}
          <div className="mb-8">
            <h2 className="mb-4 text-center text-sm font-medium uppercase tracking-wider text-primary-foreground/60">
              Was suchst du?
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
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
            <h2 className="mb-4 text-center text-sm font-medium uppercase tracking-wider text-primary-foreground/60">
              Dein Budget
            </h2>
            <div className="flex justify-center">
              <BudgetSelector
                selectedBudgets={selectedBudgets}
                onToggle={toggleBudget}
              />
            </div>
          </div>

          {/* CTA Button */}
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={handleSearch}
              className="group gap-2 px-8 text-base"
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
          </div>
        </div>
      </div>
    </section>
  );
}
