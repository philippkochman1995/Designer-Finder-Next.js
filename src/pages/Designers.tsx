import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FilterBar } from '@/components/designers/FilterBar';
import { DesignerCard } from '@/components/designers/DesignerCard';
import {
  DUMMY_DESIGNERS,
  PROFESSIONS,
  type Profession,
  type BudgetLevel,
} from '@/lib/constants';

export default function Designers() {
  const [searchParams] = useSearchParams();
  
  // Get initial filters from URL
  const initialProfessions = searchParams.get('profession')?.split(',') as Profession[] || [];
  const initialBudgets = searchParams.get('budget')?.split(',') as BudgetLevel[] || [];

  // Filter state
  const [selectedBundeslaender, setSelectedBundeslaender] = useState<string[]>([]);
  const [selectedBudgets, setSelectedBudgets] = useState<BudgetLevel[]>(initialBudgets);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [showAwardWinners, setShowAwardWinners] = useState(false);
  const [showStudents, setShowStudents] = useState(false);
  const [selectedProfessions] = useState<Profession[]>(initialProfessions);

  // Get the page title based on selected profession
  const pageTitle = useMemo(() => {
    if (selectedProfessions.length === 1) {
      const profession = PROFESSIONS.find(p => p.id === selectedProfessions[0]);
      return profession?.label || 'Alle Designer';
    }
    return 'Alle Designer';
  }, [selectedProfessions]);

  // Filter designers
  const filteredDesigners = useMemo(() => {
    return DUMMY_DESIGNERS.filter((designer) => {
      // Filter by profession
      if (selectedProfessions.length > 0 && !selectedProfessions.includes(designer.profession)) {
        return false;
      }
      
      // Filter by bundesland
      if (selectedBundeslaender.length > 0 && !selectedBundeslaender.includes(designer.bundesland)) {
        return false;
      }
      
      // Filter by budget
      if (selectedBudgets.length > 0 && !selectedBudgets.includes(designer.budget)) {
        return false;
      }
      
      // Filter by award winners
      if (showAwardWinners && !designer.isAwardWinner) {
        return false;
      }
      
      // Filter by students
      if (showStudents && !designer.isStudent) {
        return false;
      }
      
      return true;
    });
  }, [selectedProfessions, selectedBundeslaender, selectedBudgets, showAwardWinners, showStudents]);

  // Filter handlers
  const handleBundeslandChange = (bundesland: string) => {
    setSelectedBundeslaender((prev) =>
      prev.includes(bundesland)
        ? prev.filter((b) => b !== bundesland)
        : [...prev, bundesland]
    );
  };

  const handleBudgetChange = (budget: BudgetLevel) => {
    setSelectedBudgets((prev) =>
      prev.includes(budget)
        ? prev.filter((b) => b !== budget)
        : [...prev, budget]
    );
  };

  const handleIndustryChange = (industry: string) => {
    setSelectedIndustries((prev) =>
      prev.includes(industry)
        ? prev.filter((i) => i !== industry)
        : [...prev, industry]
    );
  };

  const handleClearAll = () => {
    setSelectedBundeslaender([]);
    setSelectedBudgets([]);
    setSelectedIndustries([]);
    setShowAwardWinners(false);
    setShowStudents(false);
  };

  const handleRemoveFilter = (type: 'bundesland' | 'budget' | 'industry', value: string) => {
    switch (type) {
      case 'bundesland':
        setSelectedBundeslaender((prev) => prev.filter((b) => b !== value));
        break;
      case 'budget':
        setSelectedBudgets((prev) => prev.filter((b) => b !== value));
        break;
      case 'industry':
        setSelectedIndustries((prev) => prev.filter((i) => i !== value));
        break;
    }
  };

  const handleToggleFavorite = (id: string) => {
    // TODO: Implement favorites with state management or backend
    console.log('Toggle favorite:', id);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="container py-8">
          {/* Breadcrumb */}
          <nav className="mb-4 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Startseite</Link>
            <span className="mx-2">›</span>
            <span className="text-foreground">{pageTitle}</span>
          </nav>

          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">
              {pageTitle}
            </h1>
            <p className="mt-2 text-muted-foreground">
              Finde verifizierte {pageTitle === 'Alle Designer' ? 'Design' : pageTitle}-Expert:innen für dein Projekt.
            </p>
          </div>

          {/* Filter Bar */}
          <div className="mb-6">
            <FilterBar
              selectedBundeslaender={selectedBundeslaender}
              selectedBudgets={selectedBudgets}
              selectedIndustries={selectedIndustries}
              showAwardWinners={showAwardWinners}
              showStudents={showStudents}
              onBundeslandChange={handleBundeslandChange}
              onBudgetChange={handleBudgetChange}
              onIndustryChange={handleIndustryChange}
              onAwardWinnersChange={setShowAwardWinners}
              onStudentsChange={setShowStudents}
              onClearAll={handleClearAll}
              onRemoveFilter={handleRemoveFilter}
            />
          </div>

          {/* Results Count */}
          <p className="mb-6 text-sm text-muted-foreground">
            {filteredDesigners.length} Designer:innen gefunden
          </p>

          {/* Designer Grid */}
          {filteredDesigners.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredDesigners.map((designer) => (
                <DesignerCard
                  key={designer.id}
                  designer={designer}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border bg-card p-12 text-center">
              <p className="text-lg text-muted-foreground">
                Keine Designer:innen gefunden.
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Versuche, weniger Filter anzuwenden.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
