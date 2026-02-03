import { Check, Briefcase, Wallet, Clock, MapPin, Globe } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PROFESSIONS } from '@/lib/constants';
import { FavoriteButton } from '@/components/favorites/FavoriteButton';
import type { DesignerProfile } from '@/hooks/useDesignerProfile';

interface ProfileSidebarProps {
  designer: DesignerProfile;
}

export function ProfileSidebar({ designer }: ProfileSidebarProps) {
  const professionLabel = PROFESSIONS.find(p => p.id === designer.profession)?.label || designer.profession;
  const initials = designer.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  // Build location string
  const locationParts = [designer.city, designer.bundesland].filter(Boolean);
  const locationString = locationParts.join(', ') || 'Standort nicht angegeben';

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

      {/* Website Link */}
      {designer.website && (
        <a
          href={designer.website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
            <Globe className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Website</p>
            <p className="font-medium text-foreground hover:text-primary">Website besuchen</p>
          </div>
        </a>
      )}

      {/* Actions */}
      <div className="space-y-3">
        <div className="flex items-center justify-center">
          <FavoriteButton designerId={designer.id} size="md" className="w-full flex items-center justify-center gap-2 border" />
        </div>
      </div>
    </div>
  );
}
