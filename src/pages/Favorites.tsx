import { Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { CategoryNav } from '@/components/layout/CategoryNav';
import { Footer } from '@/components/layout/Footer';
import { DesignerCard } from '@/components/designers/DesignerCard';
import { Skeleton } from '@/components/ui/skeleton';
import { SEO } from '@/components/SEO';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useFavoriteDesigners } from '@/hooks/useFavoriteDesigners';
import { ShareListDialog } from '@/components/favorites/ShareListDialog';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const Favorites = () => {
  const { clearAll, favoriteIds } = useFavorites();
  const { data: designers, isLoading } = useFavoriteDesigners();
  const visibleCount = designers.length;

  const handleClearAll = async () => {
    if (favoriteIds.length === 0) return;
    await clearAll();
    toast.success('Merkliste wurde geleert');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SEO 
        title="Merkliste"
        description="Deine gemerkten Designer:innen auf DesignerFinder."
      />
      <Header />
      <CategoryNav />
      <main className="container flex-1 py-8">
        {/* Breadcrumb */}
        <nav className="mb-4 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Startseite</Link>
          <span className="mx-2">›</span>
          <span className="text-foreground">Merkliste</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">Merkliste</h1>
            <p className="mt-2 text-muted-foreground">
              {visibleCount === 0 
                ? 'Du hast noch keine Designer gemerkt.' 
                : `${visibleCount} Designer in deiner Merkliste.`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {favoriteIds.length > 0 && (
              <button
                onClick={handleClearAll}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                Merkliste leeren
              </button>
            )}
            <ShareListDialog />
          </div>
        </div>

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

        {/* Empty State */}
        {!isLoading && visibleCount === 0 && (
          <div className="mt-8 rounded-xl border bg-card p-12 text-center">
            <p className="text-lg text-muted-foreground">
              Keine Designer in deiner Merkliste.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Klicke auf das Herz-Symbol bei einem Designer, um ihn hier zu speichern.
            </p>
            <Link 
              to="/designer" 
              className="mt-4 inline-block text-primary hover:underline"
            >
              Designer entdecken →
            </Link>
          </div>
        )}

        {/* Designer Grid */}
        {!isLoading && designers && designers.length > 0 && (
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

export default Favorites;
