import { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";

import { SEO } from "@/components/SEO";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DesignerCard } from "@/components/designers/DesignerCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useDesigners } from "@/hooks/useDesigners";
import { getWebdesignCityLandingBySlug } from "@/lib/webdesignCityLanding";
import NotFound from "@/pages/NotFound";

const ITEMS_PER_PAGE = 12;

export default function WebdesignCityLanding() {
  const { citySlug } = useParams<{ citySlug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const landing = getWebdesignCityLandingBySlug(citySlug);
  if (!landing) {
    return <NotFound />;
  }

  const {
    data: designers,
    isLoading,
    isError,
  } = useDesigners({
    professions: ["webdesign"],
    bundeslaender: [landing.bundesland],
  });

  const currentPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const totalItems = designers?.length || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedDesigners = useMemo(() => {
    if (!designers) return [];
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return designers.slice(start, start + ITEMS_PER_PAGE);
  }, [designers, safePage]);

  const setPage = (nextPage: number) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextPage > 1) {
      nextParams.set("page", String(nextPage));
    } else {
      nextParams.delete("page");
    }
    setSearchParams(nextParams, { replace: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SEO
        title={landing.seoTitle}
        description={landing.seoDescription}
        canonicalUrl={`https://designer-finder.com/webdesign/${landing.slug}`}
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
          <p className="mt-4 max-w-4xl text-base leading-8 text-muted-foreground md:text-lg whitespace-pre-line">
            {landing.introText}
          </p>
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
                  <Button variant="outline" size="sm" onClick={() => setPage(safePage - 1)} disabled={safePage <= 1}>
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Zurück
                  </Button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={page === safePage ? "default" : "outline"}
                      size="sm"
                      className="min-w-[36px]"
                      onClick={() => setPage(page)}
                    >
                      {page}
                    </Button>
                  ))}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(safePage + 1)}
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
