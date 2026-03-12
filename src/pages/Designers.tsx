import { useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { CategoryNav } from "@/components/layout/CategoryNav";
import { Footer } from "@/components/layout/Footer";
import { FilterBar } from "@/components/designers/FilterBar";
import { DesignerCard } from "@/components/designers/DesignerCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { useDesigners } from "@/hooks/useDesigners";
import { useFilterParams } from "@/hooks/useFilterParams";
import { PROFESSIONS, getIndustryId, type IndustryType } from "@/lib/constants";
import type { Database } from "@/integrations/supabase/types";
import NotFound from "@/pages/NotFound";

type ProfessionType = Database["public"]["Enums"]["profession_type"];
type BudgetLevelType = Database["public"]["Enums"]["budget_level_type"];

const ITEMS_PER_PAGE = 12;
const VALID_PROFESSION_IDS = new Set(PROFESSIONS.map((profession) => profession.id));

export default function Designers() {
  const location = useLocation();
  const navigate = useNavigate();
  const { categoryId } = useParams<{ categoryId?: string }>();

  const isCategoryRoute = typeof categoryId === "string";
  const isValidCategoryId = !!categoryId && VALID_PROFESSION_IDS.has(categoryId as ProfessionType);
  const activeCategoryId = isCategoryRoute && isValidCategoryId ? (categoryId as ProfessionType) : undefined;

  // URL-synchronized filter state
  const { filters, setFilter, setPage, clearAll } = useFilterParams();

  const legacyCategoryRedirectTarget = useMemo(() => {
    if (isCategoryRoute) return null;

    const professionParam = new URLSearchParams(location.search).get("profession");
    if (!professionParam) return null;

    const professions = professionParam
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (professions.length !== 1) return null;

    const [singleProfession] = professions;
    if (!VALID_PROFESSION_IDS.has(singleProfession as ProfessionType)) return null;

    return singleProfession as ProfessionType;
  }, [isCategoryRoute, location.search]);

  useEffect(() => {
    if (isCategoryRoute) {
      const queryParams = new URLSearchParams(location.search);
      if (queryParams.has("profession")) {
        queryParams.delete("profession");
        const search = queryParams.toString();
        navigate(
          {
            pathname: location.pathname,
            search: search ? `?${search}` : "",
          },
          { replace: true },
        );
      }
      return;
    }

    if (!legacyCategoryRedirectTarget) return;

    const queryParams = new URLSearchParams(location.search);
    queryParams.delete("profession");
    const search = queryParams.toString();

    navigate(
      {
        pathname: `/designer/${legacyCategoryRedirectTarget}`,
        search: search ? `?${search}` : "",
      },
      { replace: true },
    );
  }, [isCategoryRoute, legacyCategoryRedirectTarget, location.pathname, location.search, navigate]);

  const shouldShowNotFound = isCategoryRoute && !isValidCategoryId;
  const shouldRenderNothingDuringRedirect = !!legacyCategoryRedirectTarget;

  // Extract filter values from URL state
  const selectedProfessions = useMemo<ProfessionType[]>(
    () => (activeCategoryId ? [activeCategoryId] : (filters.professions as ProfessionType[])),
    [activeCategoryId, filters.professions],
  );
  const selectedBundeslaender = filters.bundeslaender;
  const selectedBudgets = filters.budgets as BudgetLevelType[];
  const selectedIndustryLabels = filters.industries;
  const showAwardWinners = filters.showAwardWinners;
  const showStudents = filters.showStudents;

  // Convert industry labels to DB enum values
  const selectedIndustries = useMemo(() => {
    return selectedIndustryLabels
      .map((label) => getIndustryId(label))
      .filter((id): id is IndustryType => id !== undefined);
  }, [selectedIndustryLabels]);

  // Fetch designers from database with filters
  const {
    data: designers,
    isLoading,
    isError,
  } = useDesigners({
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
      const profession = PROFESSIONS.find((p) => p.id === selectedProfessions[0]);
      return profession?.label || "Alle Designer:innen";
    }
    return "Alle Designer:innen";
  }, [selectedProfessions]);

  // Filter handlers - update URL instead of local state
  const handleBundeslandChange = (bundesland: string) => {
    const newValue = selectedBundeslaender.includes(bundesland)
      ? selectedBundeslaender.filter((b) => b !== bundesland)
      : [...selectedBundeslaender, bundesland];
    setFilter("bundesland", newValue);
  };

  const handleBudgetChange = (budget: BudgetLevelType) => {
    const newValue = selectedBudgets.includes(budget)
      ? selectedBudgets.filter((b) => b !== budget)
      : [...selectedBudgets, budget];
    setFilter("budget", newValue);
  };

  const handleIndustryChange = (industry: string) => {
    const newValue = selectedIndustryLabels.includes(industry)
      ? selectedIndustryLabels.filter((i) => i !== industry)
      : [...selectedIndustryLabels, industry];
    setFilter("industry", newValue);
  };

  const handleAwardWinnersChange = (value: boolean) => {
    setFilter("awards", value);
  };

  const handleStudentsChange = (value: boolean) => {
    setFilter("students", value);
  };

  const handleClearAll = () => {
    clearAll();
  };

  const handleRemoveFilter = (type: "bundesland" | "budget" | "industry", value: string) => {
    switch (type) {
      case "bundesland":
        setFilter(
          "bundesland",
          selectedBundeslaender.filter((b) => b !== value),
        );
        break;
      case "budget":
        setFilter(
          "budget",
          selectedBudgets.filter((b) => b !== value),
        );
        break;
      case "industry":
        setFilter(
          "industry",
          selectedIndustryLabels.filter((i) => i !== value),
        );
        break;
    }
  };

  // Generate SEO description based on profession
  const seoDescription = useMemo(() => {
    if (selectedProfessions.length === 1) {
      const profession = PROFESSIONS.find((p) => p.id === selectedProfessions[0]);
      return `Finde verifizierte ${profession?.label || 'Design'}-Expert:innen für dein Projekt in Österreich.`;
    }
    return "Finde verifizierte Designer:innen für Grafikdesign, Webdesign, Fotografie und mehr in Österreich.";
  }, [selectedProfessions]);

  // Pagination
  const currentPage = filters.page;
  const totalItems = designers?.length || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDesigners = useMemo(() => {
    if (!designers) return [];
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return designers.slice(start, start + ITEMS_PER_PAGE);
  }, [designers, safePage]);

  if (shouldShowNotFound) {
    return <NotFound />;
  }

  if (shouldRenderNothingDuringRedirect) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SEO 
        title={`${pageTitle} finden`}
        description={seoDescription}
      />
      <Header />
      <CategoryNav />

      <main className="flex-1">
        {/* Breadcrumb & Page Header */}
        <div className="container pt-8">
          <nav className="mb-4 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">
              Startseite
            </Link>
            <span className="mx-2">›</span>
            <span className="text-foreground">{pageTitle}</span>
          </nav>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">{pageTitle}</h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Finde verifizierte {pageTitle === "Alle Designer:innen" ? "Design" : pageTitle}-Expert:innen für dein Projekt.
            </p>
          </div>
        </div>

        {/* Filter Bar - Sticky on scroll */}
        <div className="md:sticky md:top-[64px] z-40 border-b bg-background">
          <div className="container py-4">
            <FilterBar
              selectedBundeslaender={selectedBundeslaender}
              selectedBudgets={selectedBudgets}
              selectedIndustries={selectedIndustryLabels}
              showAwardWinners={showAwardWinners}
              showStudents={showStudents}
              onBundeslandChange={handleBundeslandChange}
              onBudgetChange={handleBudgetChange}
              onIndustryChange={handleIndustryChange}
              onAwardWinnersChange={handleAwardWinnersChange}
              onStudentsChange={handleStudentsChange}
              onClearAll={handleClearAll}
              onRemoveFilter={handleRemoveFilter}
            />
          </div>
        </div>

        {/* Results */}
        <div className="container py-6">
          <p className="mb-6 text-sm text-muted-foreground">
            {isLoading ? "Laden..." : `${totalItems} Designer:innen gefunden`}
          </p>

          {/* Error State */}
          {isError && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Fehler beim Laden der Designer:innen. Bitte versuche es erneut.</AlertDescription>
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
          {!isLoading && !isError && paginatedDesigners.length > 0 && (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginatedDesigners.map((designer) => (
                  <DesignerCard key={designer.id} designer={designer} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { setPage(safePage - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    disabled={safePage <= 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Zurück
                  </Button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Button
                      key={p}
                      variant={p === safePage ? "default" : "outline"}
                      size="sm"
                      className="min-w-[36px]"
                      onClick={() => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    >
                      {p}
                    </Button>
                  ))}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { setPage(safePage + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    disabled={safePage >= totalPages}
                  >
                    Weiter
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Empty State */}
          {!isLoading && !isError && designers && designers.length === 0 && (
            <div className="rounded-xl border bg-card p-12 text-center">
              <p className="text-lg text-muted-foreground">Keine Designer:innen gefunden.</p>
              <p className="mt-2 text-sm text-muted-foreground">Versuche, weniger Filter anzuwenden.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
