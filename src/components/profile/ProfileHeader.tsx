import { Link } from 'react-router-dom';
import { Check, Award, GraduationCap, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { PROFESSIONS } from '@/lib/constants';
import { canShowAwards } from '@/lib/membership';
import type { DesignerProfile } from '@/hooks/useDesignerProfile';

interface ProfileHeaderProps {
  designer: DesignerProfile;
}

export function ProfileHeader({ designer }: ProfileHeaderProps) {
  const professionLabel = PROFESSIONS.find(p => p.id === designer.profession)?.label || designer.profession;
  
  // Build location string
  const locationParts = [designer.street, designer.city, designer.bundesland].filter(Boolean);
  const locationString = locationParts.join(', ') || 'Standort nicht angegeben';

  return (
    <div className="space-y-4 min-w-0 overflow-hidden">
      {/* Breadcrumbs */}
      <nav className="text-sm text-muted-foreground truncate">
        <Link to="/" className="hover:text-foreground transition-colors">Startseite</Link>
        <span className="mx-2">›</span>
        <Link 
          to={`/designer?profession=${designer.profession}`} 
          className="hover:text-foreground transition-colors"
        >
          {professionLabel}
        </Link>
        <span className="mx-2">›</span>
        <span className="text-foreground">{designer.name}</span>
      </nav>

      {/* Name & Badges */}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold text-foreground md:text-4xl">
          {designer.name}
        </h1>

        {designer.membershipTier !== 'free' && (
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold uppercase leading-none text-primary -translate-y-1">
                  Plus
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs max-w-[220px]">
                Dieses Profil unterstützt DesignerFinder mit einer bezahlten Mitgliedschaft.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
        
        {designer.isVerified && (
          <div 
            className="flex h-7 w-7 items-center justify-center rounded-full bg-primary"
            title="Verifizierter Designer"
          >
            <Check className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
        
        {/* Only show award badge for Plus+ tiers */}
        {designer.isAwardWinner && canShowAwards(designer.membershipTier) && (
          <Badge variant="outline" className="gap-1 border-amber-400 bg-amber-50 text-amber-700">
            <Award className="h-3 w-3" />
            Preisgekrönter Designer
          </Badge>
        )}
        
        {designer.isStudent && (
          <Badge variant="outline" className="gap-1 border-primary/30 bg-primary/10 text-primary">
            <GraduationCap className="h-3 w-3" />
            Student
          </Badge>
        )}
      </div>

      {/* Tagline - directly after name, no quotes, no italic */}
      {designer.tagline && (
        <p className="text-lg text-foreground">
          {designer.tagline}
        </p>
      )}

      {/* Meta Info - all in one line */}
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm text-muted-foreground min-w-0">
        <span>{professionLabel}</span>
        <span>·</span>
        <span>{designer.budget}</span>
        {designer.experienceVerified && designer.yearsExperience && (
          <>
            <span>·</span>
            <span>{designer.yearsExperience} Jahre Erfahrung</span>
          </>
        )}
        <span>·</span>
        <MapPin className="h-4 w-4 inline flex-shrink-0" />
        <span className="break-words">{locationString}</span>
      </div>
    </div>
  );
}
