import { useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import { cn } from '@/lib/utils';
import type { PortfolioImageDetail } from '@/hooks/useDesignerProfile';

interface PortfolioGalleryProps {
  images: PortfolioImageDetail[];
  designerName: string;
}

export function PortfolioGallery({ images, designerName }: PortfolioGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [thumbsRef, thumbsApi] = useEmblaCarousel({
    containScroll: 'keepSnaps',
    dragFree: true,
  });

  const scrollPrev = useCallback(() => {
    emblaApi?.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi?.scrollNext();
  }, [emblaApi]);

  const onThumbClick = useCallback(
    (index: number) => {
      if (!emblaApi) return;
      emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const index = emblaApi.selectedScrollSnap();
    setSelectedIndex(index);
    thumbsApi?.scrollTo(index);
  }, [emblaApi, thumbsApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    onSelect();
  }, [emblaApi, onSelect]);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl border bg-muted">
        <p className="text-muted-foreground">Keine Portfolio-Bilder vorhanden</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 w-full max-w-full overflow-hidden">
      {/* Main Image */}
      <div className="relative w-full overflow-hidden rounded-xl bg-muted">
        <div className="overflow-hidden w-full" ref={emblaRef}>
          <div className="flex">
            {images.map((image, index) => (
              <div key={image.id} className="flex-[0_0_100%] min-w-0 w-full">
                <div className="aspect-[4/3] sm:aspect-[4/3] w-full">
                  <img
                    src={image.url}
                    alt={image.title || `Portfolio ${index + 1} von ${designerName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={scrollPrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-background/90 p-2 shadow-md transition-colors hover:bg-background"
              aria-label="Vorheriges Bild"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-background/90 p-2 shadow-md transition-colors hover:bg-background"
              aria-label="Nächstes Bild"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Dots Indicator */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => onThumbClick(index)}
                className={cn(
                  'h-2 w-2 rounded-full transition-colors',
                  index === selectedIndex ? 'bg-background' : 'bg-background/50'
                )}
                aria-label={`Bild ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="overflow-hidden w-full" ref={thumbsRef}>
          <div className="flex">
            {images.map((image, index) => (
              <button
                key={image.id}
                onClick={() => onThumbClick(index)}
                className={cn(
                  'flex-[0_0_56px] sm:flex-[0_0_80px] shrink-0 overflow-hidden rounded-lg border-2 transition-colors',
                  index !== 0 && 'ml-2',
                  index === selectedIndex
                    ? 'border-primary'
                    : 'border-transparent hover:border-muted-foreground/30'
                )}
              >
                <div className="aspect-square w-full overflow-hidden">
                  <img
                    src={image.url}
                    alt={image.title || `Thumbnail ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
