import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PROFESSIONS } from '@/lib/constants';
import { Badge } from '@/components/ui/badge';
import { FavoriteButton } from '@/components/favorites/FavoriteButton';
import { useTrackEvent } from '@/hooks/useTrackEvent';
import { canShowAwards } from '@/lib/membership';
import type { DesignerWithPortfolio } from '@/hooks/useDesigners';

interface DesignerCardProps {
  designer: DesignerWithPortfolio;
}

export function DesignerCard({ designer }: DesignerCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { trackEvent } = useTrackEvent();
  const cardRef = useRef<HTMLElement>(null);
  const hasTrackedView = useRef(false);

  const professionLabel = PROFESSIONS.find(p => p.id === designer.profession)?.label || designer.profession;

  const hasImages = designer.portfolioImages.length > 0;
  const totalImages = designer.portfolioImages.length;

  // Viewport tracking with IntersectionObserver
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    let viewTimeout: number | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            // Track view after 1 second of 50% visibility
            viewTimeout = window.setTimeout(() => {
              if (!hasTrackedView.current) {
                trackEvent('view', designer.id);
                hasTrackedView.current = true;
              }
            }, 1000);
          } else {
            if (viewTimeout) {
              clearTimeout(viewTimeout);
              viewTimeout = null;
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(card);

    return () => {
      observer.disconnect();
      if (viewTimeout) clearTimeout(viewTimeout);
    };
  }, [designer.id, trackEvent]);

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
    trackEvent('slideshow', designer.id, { direction: 'prev' });
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
    trackEvent('slideshow', designer.id, { direction: 'next' });
  };

  const handleDotClick = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex(idx);
    trackEvent('slideshow', designer.id, { direction: 'dot', target: idx });
  };

  const handleCardClick = () => {
    trackEvent('click', designer.id);
  };

  // Touch swipe support for image slideshow
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const swiped = useRef(false);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    swiped.current = false;
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    // Only swipe if horizontal movement > 40px and greater than vertical
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) && totalImages > 1) {
      e.preventDefault();
      swiped.current = true;
      if (dx < 0) {
        setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
        trackEvent('slideshow', designer.id, { direction: 'swipe_next' });
      } else {
        setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
        trackEvent('slideshow', designer.id, { direction: 'swipe_prev' });
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  }, [totalImages, designer.id, trackEvent]);

  const handleLinkClick = useCallback((e: React.MouseEvent) => {
    if (swiped.current) {
      e.preventDefault();
      swiped.current = false;
    } else {
      handleCardClick();
    }
  }, []);

  return (
    <Link to={`/profil/${designer.id}`} target="_blank" rel="noopener noreferrer" className="block" onClick={handleLinkClick}>
      <article ref={cardRef} className="group mb-4">
        {/* Image Slideshow */}
        <div
          className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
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
                      onClick={(e) => handleDotClick(e, idx)}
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
          <div className="absolute right-3 top-3">
            <FavoriteButton designerId={designer.id} />
          </div>
        </div>

        {/* Card Content */}
        <div className="pt-4">
          {/* Name & Badges */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-foreground">{designer.name}</h3>
            
            {designer.isVerified && (
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                <Check className="h-3 w-3 text-primary-foreground" />
              </div>
            )}
            
            {/* Only show award badge for Plus+ tiers */}
            {designer.isAwardWinner && canShowAwards(designer.membershipTier) && (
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
            {professionLabel} · {designer.budget}
            {designer.experienceVerified && designer.yearsExperience && ` · ${designer.yearsExperience} Jahre Erfahrung`}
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
