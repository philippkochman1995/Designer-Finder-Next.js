"use client";
import { Link, useParams } from '@/integrations/router/compat';
import { Header } from '@/components/layout/Header';
import { CategoryNav } from '@/components/layout/CategoryNav';
import { Footer } from '@/components/layout/Footer';
import { DesignerCard } from '@/components/designers/DesignerCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useSharedList } from '@/hooks/useSharedList';
import { AlertCircle } from 'lucide-react';

const SharedFavorites = () => {
  const { shareCode } = useParams<{ shareCode: string }>();
  const { data: designers, isLoading, error } = useSharedList(shareCode || '');

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <CategoryNav />
      <main className="container flex-1 py-8">
        {/* Breadcrumb */}
        <nav className="mb-4 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Startseite</Link>
          <span className="mx-2">›</span>
          <span className="text-foreground">Geteilte Merkliste</span>
        </nav>

        <h1 className="font-display text-3xl font-bold">Geteilte Merkliste</h1>
        <p className="mt-2 text-muted-foreground">
          Dies ist eine geteilte Auswahl von Designer:innen.
        </p>

        {/* Loading State */}
        {isLoading && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mt-8 rounded-xl border bg-card p-12 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-lg text-muted-foreground">
              Diese Merkliste wurde nicht gefunden oder ist abgelaufen.
            </p>
            <Link 
              to="/designer" 
              className="mt-4 inline-block text-primary hover:underline"
            >
              Designer:innen entdecken →
            </Link>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && designers && designers.length === 0 && (
          <div className="mt-8 rounded-xl border bg-card p-12 text-center">
            <p className="text-lg text-muted-foreground">
              Diese Merkliste enthält keine Designer:innen mehr.
            </p>
            <Link 
              to="/designer" 
              className="mt-4 inline-block text-primary hover:underline"
            >
              Designer:innen entdecken →
            </Link>
          </div>
        )}

        {/* Designer Grid */}
        {!isLoading && !error && designers && designers.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {designers.map((designer) => (
              <DesignerCard
                key={designer.id}
                designer={designer}
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default SharedFavorites;
