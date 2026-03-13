import { Link } from '@/integrations/router/compat';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DesignerCard } from '@/components/designers/DesignerCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useDesigners } from '@/hooks/useDesigners';
import type { DesignerProfile } from '@/hooks/useDesignerProfile';
import type { Database } from '@/integrations/supabase/types';

type ProfessionType = Database['public']['Enums']['profession_type'];

interface SimilarProfilesProps {
  currentDesigner: DesignerProfile;
}

export function SimilarProfiles({ currentDesigner }: SimilarProfilesProps) {
  // Fetch designers with same profession (and optionally same region)
  const { data: allDesigners, isLoading } = useDesigners({
    professions: [currentDesigner.profession as ProfessionType],
  });

  // Filter out current designer and limit to 4
  const similarDesigners = allDesigners
    ?.filter(d => d.id !== currentDesigner.id)
    .slice(0, 4) || [];

  if (isLoading) {
    return (
      <section className="mt-16 border-t pt-12">
        <h2 className="mb-6 text-2xl font-semibold text-foreground">
          Ähnliche Profile
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-80 rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  if (similarDesigners.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 border-t pt-12">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-foreground">
          Ähnliche Profile
        </h2>
        <Button variant="ghost" asChild>
          <Link to={`/designer?profession=${currentDesigner.profession}`}>
            Mehr entdecken
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {similarDesigners.map(designer => (
          <DesignerCard
            key={designer.id}
            designer={designer}
          />
        ))}
      </div>
    </section>
  );
}
