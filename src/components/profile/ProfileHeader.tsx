import { Link } from 'react-router-dom';
import { Check, Award, GraduationCap, MapPin, Briefcase, Clock, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { PROFESSIONS } from '@/lib/constants';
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
    <div className="space-y-4">
      {/* Breadcrumbs */}
      <nav className="text-sm text-muted-foreground">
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
        
        {designer.isVerified && (
          <div 
            className="flex h-7 w-7 items-center justify-center rounded-full bg-primary"
            title="Verifizierter Designer"
          >
            <Check className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
        
        {designer.isAwardWinner && (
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

      {/* Meta Info */}
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Briefcase className="h-4 w-4" />
          <span>{professionLabel}</span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <Wallet className="h-4 w-4" />
          <span>{designer.budget}</span>
        </div>
        
        {designer.yearsExperience && (
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span>{designer.yearsExperience} Jahre Erfahrung</span>
          </div>
        )}
        
        <div className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4" />
          <span>{locationString}</span>
        </div>
      </div>

      {/* Tagline */}
      {designer.tagline && (
        <p className="text-lg text-foreground italic">
          „{designer.tagline}"
        </p>
      )}
    </div>
  );
}
