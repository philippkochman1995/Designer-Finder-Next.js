import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FilterBar } from '@/components/designers/FilterBar';
import { DesignerCard } from '@/components/designers/DesignerCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { useDesigners } from '@/hooks/useDesigners';
import {
  PROFESSIONS,
  getIndustryId,
  type IndustryType,
} from '@/lib/constants';
import type { Database } from '@/integrations/supabase/types';

type ProfessionType = Database['public']['Enums']['profession_type'];
type BudgetLevelType = Database['public']['Enums']['budget_level_type'];

export default function Designers() {
  const [searchParams] = useSearchParams();
  
  // Get initial filters from URL
  const initialProfessions = (searchParams.get('profession')?.split(',') || []) as ProfessionType[];
  const initialBudgets = (searchParams.get('budget')?.split(',') || []) as BudgetLevelType[];

  // Filter state
  const [selectedBundeslaender, setSelectedBundeslaender] = useState<string[]>([]);
  const [selectedBudgets, setSelectedBudgets] = useState<BudgetLevelType[]>(initialBudgets);
  const [selectedIndustryLabels, setSelectedIndustryLabels] = useState<string[]>([]);
  const [showAwardWinners, setShowAwardWinners] = useState(false);
  const [showStudents, setShowStudents] = useState(false);
  const [selectedProfessions] = useState<ProfessionType[]>(initialProfessions);

  // Convert industry labels to DB enum values
  const selectedIndustries = useMemo(() => {
    return selectedIndustryLabels
      .map(label => getIndustryId(label))
      .filter((id): id is IndustryType => id !== undefined);
  }, [selectedIndustryLabels]);

  // Fetch designers from database with filters
  const { data: designers, isLoading, isError } = useDesigners({
    professions: selectedProfessions.length > 0 ? selectedProfessions : undefined,
    bundeslaender: selectedBundeslaender.length > 0 ? selectedBundeslaender : undefined,
    budgets: selectedBudgets.length > 0 ? selectedBudgets : undefined,
    industries: selectedIndustries.length > 0 ? selectedIndustries : undefined,
    showAwardWinners: showAwardWinners || undefined,
    showStudents: showStudents || undefined,
  });

  // Get the page title based on selected profession
  const pageTitle = useMemo(() => {
    if (selectedProfessions.length === 1) {
      const profession = PROFESSIONS.find(p => p.id === selectedProfessions[0]);
      return profession?.label || 'Alle Designer';
    }
    return 'Alle Designer';
  }, [selectedProfessions]);

  // Filter handlers
  const handleBundeslandChange = (bundesland: string) => {
    setSelectedBundeslaender((prev) =>
      prev.includes(bundesland)
        ? prev.filter((b) => b !== bundesland)
        : [...prev, bundesland]
    );
  };

  const handleBudgetChange = (budget: BudgetLevelType) => {
    setSelectedBudgets((prev) =>
      prev.includes(budget)
        ? prev.filter((b) => b !== budget)
        : [...prev, budget]
    );
  };

  const handleIndustryChange = (industry: string) => {
    setSelectedIndustryLabels((prev) =>
      prev.includes(industry)
        ? prev.filter((i) => i !== industry)
        : [...prev, industry]
    );
  };

  const handleClearAll = () => {
    setSelectedBundeslaender([]);
    setSelectedBudgets([]);
    setSelectedIndustryLabels([]);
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
        setSelectedIndustryLabels((prev) => prev.filter((i) => i !== value));
        break;
    }
  };

  const handleToggleFavorite = (id: string) => {
    // TODO: Implement favorites with authentication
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
              selectedIndustries={selectedIndustryLabels}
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
            {isLoading ? 'Laden...' : `${designers?.length || 0} Designer:innen gefunden`}
          </p>

          {/* Error State */}
          {isError && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Fehler beim Laden der Designer. Bitte versuche es erneut.
              </AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          )}

          {/* Designer Grid */}
          {!isLoading && !isError && designers && designers.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {designers.map((designer) => (
                <DesignerCard
                  key={designer.id}
                  designer={designer}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !isError && designers && designers.length === 0 && (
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
