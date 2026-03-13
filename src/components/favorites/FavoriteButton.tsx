import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { Link } from '@/integrations/router/compat';
import { cn } from '@/lib/utils';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useTrackEvent } from '@/hooks/useTrackEvent';

interface FavoriteButtonProps {
  designerId: string;
  className?: string;
  size?: 'sm' | 'md';
}

export function FavoriteButton({ designerId, className, size = 'md' }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { trackEvent } = useTrackEvent();
  const [showTooltip, setShowTooltip] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  
  const isActive = isFavorite(designerId);
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const padding = size === 'sm' ? 'p-1.5' : 'p-2';

  // Hide tooltip after delay
  useEffect(() => {
    if (showTooltip) {
      const timer = setTimeout(() => {
        setShowTooltip(false);
        setJustAdded(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showTooltip]);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    const wasActive = isActive;
    await toggleFavorite(designerId);
    
    // Track and show tooltip only when adding to favorites
    if (!wasActive) {
      trackEvent('favorite', designerId);
      setJustAdded(true);
      setShowTooltip(true);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        className={cn(
          'rounded-full bg-background/90 shadow-sm transition-colors hover:bg-background',
          padding,
          className
        )}
        aria-label={isActive ? 'Von Merkliste entfernen' : 'Zur Merkliste hinzufügen'}
      >
        <Heart
          className={cn(
            iconSize,
            'transition-colors',
            isActive ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
          )}
        />
      </button>
      
      {/* Tooltip */}
      {showTooltip && justAdded && (
        <div className="absolute right-0 top-full mt-2 z-50 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="rounded-lg border bg-card px-3 py-2 shadow-lg">
            <p className="text-sm whitespace-nowrap">
              In deiner{' '}
              <Link 
                to="/merkliste" 
                className="font-medium text-primary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                Merkliste
              </Link>
              {' '}gespeichert
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
