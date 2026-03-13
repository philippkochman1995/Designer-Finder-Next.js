"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "@/integrations/router/compat";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DesignerCard } from "@/components/designers/DesignerCard";
import { SEO } from "@/components/SEO";
import { useSearchDesigners } from "@/hooks/useSearchDesigners";

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [inputValue, setInputValue] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);

  // Debounce the search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(inputValue);
      // Update URL params
      if (inputValue.trim()) {
        setSearchParams({ q: inputValue.trim() });
      } else {
        setSearchParams({});
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue, setSearchParams]);

  const { data: designers, isLoading, error } = useSearchDesigners(debouncedQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedQuery(inputValue);
    if (inputValue.trim()) {
      setSearchParams({ q: inputValue.trim() });
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SEO 
        title="Designer:innen suchen"
        description="Suche nach Designer:innen in Österreich. Finde Grafikdesigner:innen, Webdesigner:innen, Fotograf:innen und mehr."
      />
      <Header />

      <main className="flex-1">
        {/* Search Header */}
        <div className="border-b bg-muted/30">
          <div className="container py-8 md:py-12">
            <h1 className="mb-6 text-2xl font-bold md:text-3xl">Designer:innen suchen</h1>

            <form onSubmit={handleSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Suche nach Designer:innen"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="pl-10"
                  autoFocus
                />
              </div>
              <Button type="submit">Suchen</Button>
            </form>
          </div>
        </div>

        {/* Results */}
        <div className="container py-8">
          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-center text-destructive">
              Ein Fehler ist aufgetreten. Bitte versuche es erneut.
            </div>
          )}

          {/* Empty Query State */}
          {!isLoading && !error && debouncedQuery.length < 2 && (
            <div className="py-16 text-center text-muted-foreground">
              <SearchIcon className="mx-auto mb-4 h-12 w-12 opacity-50" />
              <p className="text-lg">Gib einen Suchbegriff ein (mindestens 2 Zeichen)</p>
            </div>
          )}

          {/* No Results State */}
          {!isLoading && !error && debouncedQuery.length >= 2 && designers?.length === 0 && (
            <div className="py-16 text-center text-muted-foreground">
              <SearchIcon className="mx-auto mb-4 h-12 w-12 opacity-50" />
              <p className="text-lg">Keine Designer:innen gefunden für „{debouncedQuery}"</p>
              <p className="mt-2 text-sm">Versuche es mit anderen Suchbegriffen</p>
            </div>
          )}

          {/* Results */}
          {!isLoading && !error && designers && designers.length > 0 && (
            <>
              <p className="mb-6 text-sm text-muted-foreground">
                {designers.length} {designers.length === 1 ? "Designer:in" : "Designer:innen"} gefunden
              </p>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {designers.map((designer) => (
                  <DesignerCard key={designer.id} designer={designer} />
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
