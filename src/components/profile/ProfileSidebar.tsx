import { useState } from 'react';
import { Heart, ExternalLink, Check, Briefcase, Wallet, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PROFESSIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { DesignerProfile } from '@/hooks/useDesignerProfile';

interface ProfileSidebarProps {
  designer: DesignerProfile;
  onToggleFavorite?: () => void;
}

export function ProfileSidebar({ designer, onToggleFavorite }: ProfileSidebarProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  
  const professionLabel = PROFESSIONS.find(p => p.id === designer.profession)?.label || designer.profession;
  const initials = designer.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  // Build location string
  const locationParts = [designer.city, designer.bundesland].filter(Boolean);
  const locationString = locationParts.join(', ') || 'Standort nicht angegeben';

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
    onToggleFavorite?.();
  };

  const infoItems = [
    { icon: Briefcase, label: 'Beruf', value: professionLabel },
    { icon: Wallet, label: 'Budget', value: designer.budget },
    { icon: Clock, label: 'Erfahrung', value: designer.yearsExperience ? `${designer.yearsExperience} Jahre` : 'k.A.' },
    { icon: MapPin, label: 'Standort', value: locationString },
  ];

  return (
    <div className="sticky top-8 space-y-6 rounded-xl border bg-card p-6 shadow-sm">
      {/* Avatar & Name */}
      <div className="flex flex-col items-center text-center">
        <Avatar className="h-24 w-24 mb-4">
          <AvatarImage src={designer.avatarUrl || undefined} alt={designer.name} />
          <AvatarFallback className="text-2xl font-medium bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold text-foreground">{designer.name}</h2>
          {designer.isVerified && (
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
              <Check className="h-3 w-3 text-primary-foreground" />
            </div>
          )}
        </div>
      </div>

      {/* Info List */}
      <div className="space-y-3">
        {infoItems.map((item) => (
          <div key={item.label} className="flex items-center gap-3 text-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
              <item.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-muted-foreground text-xs">{item.label}</p>
              <p className="font-medium text-foreground">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <Button
          variant="outline"
          className={cn(
            'w-full gap-2',
            isFavorite && 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700'
          )}
          onClick={handleFavorite}
        >
          <Heart className={cn('h-4 w-4', isFavorite && 'fill-current')} />
          {isFavorite ? 'Gemerkt' : 'Merken'}
        </Button>

        {designer.website && (
          <Button variant="outline" className="w-full gap-2" asChild>
            <a href={designer.website} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
              Website besuchen
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
