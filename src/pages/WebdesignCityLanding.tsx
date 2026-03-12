import { useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";

import { SEO } from "@/components/SEO";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DesignerCard } from "@/components/designers/DesignerCard";
import { FilterBar } from "@/components/designers/FilterBar";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useDesigners } from "@/hooks/useDesigners";
import { useFilterParams } from "@/hooks/useFilterParams";
import { getIndustryId, type IndustryType } from "@/lib/constants";
import type { Database } from "@/integrations/supabase/types";
import { getWebdesignCityLandingBySlug } from "@/lib/webdesignCityLanding";
import NotFound from "@/pages/NotFound";

const ITEMS_PER_PAGE = 12;
type BudgetLevelType = Database["public"]["Enums"]["budget_level_type"];

export default function WebdesignCityLanding() {
  const location = useLocation();
  const navigate = useNavigate();
  const { citySlug } = useParams<{ citySlug: string }>();
  const { filters, setFilter, setPage, clearAll } = useFilterParams();

  const landing = getWebdesignCityLandingBySlug(citySlug);
  if (!landing) {
    return <NotFound />;
  }

  // Keep city pages canonical: force profession/bundesland via route config, not query params
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    let changed = false;
    if (queryParams.has("profession")) {
      queryParams.delete("profession");
      changed = true;
    }
    if (queryParams.has("bundesland")) {
      queryParams.delete("bundesland");
      changed = true;
    }
    if (!changed) return;

    const search = queryParams.toString();
    navigate(
      {
        pathname: location.pathname,
        search: search ? `?${search}` : "",
      },
      { replace: true },
    );
  }, [location.pathname, location.search, navigate]);

  const selectedBudgets = filters.budgets as BudgetLevelType[];
  const selectedIndustryLabels = filters.industries;
  const showAwardWinners = filters.showAwardWinners;
  const showStudents = filters.showStudents;

  const selectedIndustries = useMemo(() => {
    return selectedIndustryLabels
      .map((label) => getIndustryId(label))
      .filter((id): id is IndustryType => id !== undefined);
  }, [selectedIndustryLabels]);

  const {
    data: designers,
    isLoading,
    isError,
  } = useDesigners({
    professions: ["webdesign"],
    bundeslaender: [landing.bundesland],
    budgets: selectedBudgets.length > 0 ? selectedBudgets : undefined,
    industries: selectedIndustries.length > 0 ? selectedIndustries : undefined,
    showAwardWinners: showAwardWinners || undefined,
    showStudents: showStudents || undefined,
  });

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

  const handleRemoveFilter = (type: "bundesland" | "budget" | "industry", value: string) => {
    switch (type) {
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
      case "bundesland":
      default:
        break;
    }
  };

  const currentPage = filters.page;
  const totalItems = designers?.length || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedDesigners = useMemo(() => {
    if (!designers) return [];
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return designers.slice(start, start + ITEMS_PER_PAGE);
  }, [designers, safePage]);

  return (
    <div className="flex min-h-screen flex-col">
      <SEO
        title={landing.seoTitle}
        description={landing.seoDescription}
        canonicalUrl={`https://designer-finder.com/designer/webdesign/${landing.slug}`}
      />
      <Header />

      <main className="flex-1">
        <div className="container py-8">
          <nav className="mb-4 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground">
              Startseite
            </Link>
            <span className="mx-2">›</span>
            <Link to="/designer/webdesign" className="hover:text-foreground">
              Webdesign
            </Link>
            <span className="mx-2">›</span>
            <span className="text-foreground">{landing.city}</span>
          </nav>

          <h1 className="text-3xl font-bold text-foreground md:text-4xl">
            Webdesigner in {landing.city} und Umgebung
          </h1>
          <p className="mt-4 max-w-4xl whitespace-pre-line text-sm leading-7 text-muted-foreground md:text-base">
            {landing.introText}
          </p>
        </div>

        <div className="z-40 border-b bg-background md:sticky md:top-[64px]">
          <div className="container py-4">
            <FilterBar
              hideBundeslandFilter
              selectedBundeslaender={[]}
              selectedBudgets={selectedBudgets}
              selectedIndustries={selectedIndustryLabels}
              showAwardWinners={showAwardWinners}
              showStudents={showStudents}
              onBundeslandChange={() => {}}
              onBudgetChange={handleBudgetChange}
              onIndustryChange={handleIndustryChange}
              onAwardWinnersChange={handleAwardWinnersChange}
              onStudentsChange={handleStudentsChange}
              onClearAll={clearAll}
              onRemoveFilter={handleRemoveFilter}
            />
          </div>
        </div>

        <div className="container py-6">
          <p className="mb-6 text-sm text-muted-foreground">
            {isLoading
              ? "Laden..."
              : `${totalItems} Webdesigner:innen aus ${landing.bundesland} gefunden`}
          </p>

          {isError && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Fehler beim Laden der Webdesigner:innen. Bitte versuche es erneut.</AlertDescription>
            </Alert>
          )}

          {isLoading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          )}

          {!isLoading && !isError && paginatedDesigners.length > 0 && (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginatedDesigners.map((designer) => (
                  <DesignerCard key={designer.id} designer={designer} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPage(safePage - 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    disabled={safePage <= 1}
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Zurück
                  </Button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={page === safePage ? "default" : "outline"}
                      size="sm"
                      className="min-w-[36px]"
                      onClick={() => {
                        setPage(page);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      {page}
                    </Button>
                  ))}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPage(safePage + 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    disabled={safePage >= totalPages}
                  >
                    Weiter
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}

          {!isLoading && !isError && designers && designers.length === 0 && (
            <div className="rounded-xl border bg-card p-12 text-center">
              <p className="text-lg text-muted-foreground">Keine Webdesigner:innen in {landing.bundesland} gefunden.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Schau später nochmal vorbei oder öffne alle Webdesigner:innen in Österreich.
              </p>
              <div className="mt-6">
                <Button asChild variant="outline">
                  <Link to="/designer/webdesign">Alle Webdesigner:innen ansehen</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
