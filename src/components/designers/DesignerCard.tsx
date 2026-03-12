import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { MapPin, ChevronLeft, ChevronRight, Check } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { cn } from "@/lib/utils";
import { PROFESSIONS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { useTrackEvent } from "@/hooks/useTrackEvent";
import { canShowAwards } from "@/lib/membership";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { DesignerWithPortfolio } from "@/hooks/useDesigners";

interface DesignerCardProps {
  designer: DesignerWithPortfolio;
}

export function DesignerCard({ designer }: DesignerCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { trackEvent } = useTrackEvent();
  const cardRef = useRef<HTMLElement>(null);
  const hasTrackedView = useRef(false);
  const dragStartIndex = useRef<number | null>(null);
  const swipeStartIndex = useRef<number | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    watchDrag: (_, evt) => {
      // Only allow drag on touch devices to not interfere with link clicks on desktop
      return "touches" in evt;
    },
  });

  const professionLabel = PROFESSIONS.find((p) => p.id === designer.profession)?.label || designer.profession;

  const hasImages = designer.portfolioImages.length > 0;
  const totalImages = designer.portfolioImages.length;

  // Sync embla selected index
  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const selectedIndex = emblaApi.selectedScrollSnap();
    setCurrentImageIndex(selectedIndex);

    if (swipeStartIndex.current !== null && selectedIndex !== swipeStartIndex.current) {
      trackEvent("slideshow", designer.id, {
        direction: "swipe",
        from: swipeStartIndex.current,
        target: selectedIndex,
      });
      swipeStartIndex.current = null;
    }
  }, [designer.id, emblaApi, trackEvent]);

  useEffect(() => {
    if (!emblaApi) return;
    const handlePointerDown = () => {
      const startIndex = emblaApi.selectedScrollSnap();
      dragStartIndex.current = startIndex;
      swipeStartIndex.current = startIndex;
    };

    const handlePointerUp = () => {
      if (swipeStartIndex.current !== null && emblaApi.selectedScrollSnap() === swipeStartIndex.current) {
        swipeStartIndex.current = null;
      }
    };

    emblaApi.on("select", onSelect);
    emblaApi.on("pointerDown", handlePointerDown);
    emblaApi.on("pointerUp", handlePointerUp);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("pointerDown", handlePointerDown);
      emblaApi.off("pointerUp", handlePointerUp);
    };
  }, [emblaApi, onSelect]);

  // Viewport tracking with IntersectionObserver
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    let viewTimeout: number | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            viewTimeout = window.setTimeout(() => {
              if (!hasTrackedView.current) {
                trackEvent("view", designer.id);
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
      { threshold: 0.5 },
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
    emblaApi?.scrollPrev();
    trackEvent("slideshow", designer.id, { direction: "prev" });
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    emblaApi?.scrollNext();
    trackEvent("slideshow", designer.id, { direction: "next" });
  };

  const handleDotClick = (e: React.MouseEvent, idx: number) => {
    e.stopPropagation();
    e.preventDefault();
    emblaApi?.scrollTo(idx);
    trackEvent("slideshow", designer.id, { direction: "dot", target: idx });
  };

  const handleLinkClick = useCallback(
    (e: React.MouseEvent) => {
      // Only prevent navigation if the carousel actually changed slides (real swipe)
      if (dragStartIndex.current !== null && emblaApi && emblaApi.selectedScrollSnap() !== dragStartIndex.current) {
        e.preventDefault();
      } else {
        trackEvent("click", designer.id);
      }
      dragStartIndex.current = null;
    },
    [designer.id, trackEvent, emblaApi],
  );

  return (
    <Link
      to={`/profil/${designer.slug}`}
      target="_blank"
      rel="noopener noreferrer"
      className="block"
      onClick={handleLinkClick}
    >
      <article ref={cardRef} className="group mb-4">
        {/* Image Slideshow */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
          {hasImages ? (
            <>
              <div className="overflow-hidden h-full" ref={emblaRef}>
                <div className="flex h-full">
                  {designer.portfolioImages.map((image, index) => (
                    <div key={index} className="min-w-0 flex-[0_0_100%] h-full">
                      <img
                        src={image.url}
                        alt={`Portfolio von ${designer.name}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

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
                        idx === currentImageIndex ? "bg-background" : "bg-background/50",
                      )}
                      aria-label={`Bild ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">Kein Bild vorhanden</div>
          )}

          {/* Favorite Button */}
          <div className="absolute right-3 top-3">
            <FavoriteButton designerId={designer.id} />
          </div>
        </div>

        {/* Card Content */}
        <div className="pt-4">
          {/* Name & Badges */}
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage
                src={designer.avatarUrl ? `${designer.avatarUrl}?width=64&height=64` : undefined}
                alt={designer.name}
              />
              <AvatarFallback className="text-xs">
                {designer.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h3 className="font-semibold text-foreground">{designer.name}</h3>

            {designer.membershipTier !== "free" && (
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="outline"
                      className="border-0 bg-white text-muted-foreground font-light px-1.5 py-0.5"
                    >
                      Plus
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs max-w-[200px]">
                    Dieses Profil unterstützt DesignerFinder mit einer bezahlten Mitgliedschaft.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            {designer.isVerified && (
              <div className="flex h-4 w-4 items-center justify-center rounded-full bg-primary">
                <Check className="h-3 w-3 text-primary-foreground" />
              </div>
            )}

            {/* Only show award badge for Plus+ tiers */}
            {designer.isAwardWinner && canShowAwards(designer.membershipTier) && (
              <Badge variant="outline" className="border-amber-400 bg-amber-50 text-amber-700">
                Preisgekrönt
              </Badge>
            )}

            {designer.isStudent && (
              <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                Student
              </Badge>
            )}
          </div>

          {/* Profession & Details */}
          <p className="mb-1 text-sm text-muted-foreground">
            {professionLabel} · {designer.budget}
            {designer.experienceVerified &&
              designer.yearsExperience &&
              ` · ${designer.yearsExperience} Jahre Erfahrung`}
          </p>

          {/* Tagline */}
          <p className="mb-1 text-sm text-foreground">{designer.tagline || "Kein Slogan vorhanden"}</p>

          {/* Location */}
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>
              {designer.street
                ? `${designer.street}${designer.city ? `, ${designer.city}` : ""}`
                : designer.city || "Adresse nicht angegeben"}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
