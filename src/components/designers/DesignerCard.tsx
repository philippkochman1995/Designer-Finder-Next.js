import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PROFESSIONS } from '@/lib/constants';
import { Badge } from '@/components/ui/badge';
import type { DesignerWithPortfolio } from '@/hooks/useDesigners';

interface DesignerCardProps {
  designer: DesignerWithPortfolio;
  onToggleFavorite?: (id: string) => void;
}

export function DesignerCard({ designer, onToggleFavorite }: DesignerCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  const professionLabel = PROFESSIONS.find(p => p.id === designer.profession)?.label || designer.profession;

  const hasImages = designer.portfolioImages.length > 0;
  const totalImages = designer.portfolioImages.length;

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsFavorite(!isFavorite);
    onToggleFavorite?.(designer.id);
  };

  return (
    <Link to={`/profil/${designer.id}`} target="_blank" rel="noopener noreferrer" className="block">
      <article className="group rounded-xl border bg-card shadow-sm transition-all hover:shadow-md">
        {/* Image Slideshow */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-xl bg-muted">
          {hasImages ? (
            <>
              <img
                src={designer.portfolioImages[currentImageIndex].url}
                alt={`Portfolio von ${designer.name}`}
                className="h-full w-full object-cover"
              />
              
              {/* Navigation Arrows */}
              {totalImages > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-1.5 opacity-0 transition-opacity hover:bg-background group-hover:opacity-100"
                    aria-label="Vorheriges Bild"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-1.5 opacity-0 transition-opacity hover:bg-background group-hover:opacity-100"
                    aria-label="Nächstes Bild"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
              
              {/* Dots Indicator */}
              {totalImages > 1 && (
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {designer.portfolioImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setCurrentImageIndex(idx);
                      }}
                      className={cn(
                        "h-2 w-2 rounded-full transition-colors",
                        idx === currentImageIndex ? "bg-background" : "bg-background/50"
                      )}
                      aria-label={`Bild ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              Kein Bild vorhanden
            </div>
          )}

          {/* Favorite Button */}
          <button
            onClick={handleFavorite}
            className="absolute right-3 top-3 rounded-full bg-background/90 p-2 shadow-sm transition-colors hover:bg-background"
            aria-label={isFavorite ? "Von Merkliste entfernen" : "Zur Merkliste hinzufügen"}
          >
            <Heart
              className={cn(
                "h-5 w-5 transition-colors",
                isFavorite ? "fill-red-500 text-red-500" : "text-muted-foreground"
              )}
            />
          </button>
        </div>

        {/* Card Content */}
        <div className="p-4">
          {/* Name & Badges */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-foreground">{designer.name}</h3>
            
            {designer.isVerified && (
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                <Check className="h-3 w-3 text-primary-foreground" />
              </div>
            )}
            
            {designer.isAwardWinner && (
              <Badge variant="outline" className="border-amber-400 bg-amber-50 text-amber-700">
                Preisgekrönter Designer
              </Badge>
            )}
            
            {designer.isStudent && (
              <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                Student
              </Badge>
            )}
          </div>

          {/* Profession & Details */}
          <p className="mb-2 text-sm text-muted-foreground">
            {professionLabel} · {designer.budget} · {designer.yearsExperience || 'k.A.'} Jahre Erfahrung
          </p>

          {/* Tagline */}
          <p className="mb-3 text-sm text-foreground">{designer.tagline || 'Kein Slogan vorhanden'}</p>

          {/* Location */}
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{designer.street || 'Adresse nicht angegeben'}{designer.bundesland ? `, ${designer.bundesland}` : ''}</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
