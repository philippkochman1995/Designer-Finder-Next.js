import { Award } from 'lucide-react';
import type { DesignerProfile } from '@/hooks/useDesignerProfile';

interface ProfileBioProps {
  designer: DesignerProfile;
}

export function ProfileBio({ designer }: ProfileBioProps) {
  const firstName = designer.name.split(' ')[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-3 text-2xl font-semibold text-foreground">
          Über {firstName}
        </h2>
        
        {designer.bio ? (
          <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
            {designer.bio}
          </p>
        ) : (
          <p className="text-muted-foreground italic">
            Keine Biografie vorhanden.
          </p>
        )}
      </div>

      {/* Experience */}
      {designer.yearsExperience && (
        <div>
          <h3 className="mb-2 text-lg font-medium text-foreground">
            Erfahrung
          </h3>
          <p className="text-muted-foreground">
            {designer.yearsExperience} Jahre Berufserfahrung
          </p>
        </div>
      )}

      {/* Award Winner Badge Section */}
      {designer.isAwardWinner && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
              <Award className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-medium text-amber-800">
                Preisgekrönter Designer
              </h3>
              <p className="text-sm text-amber-700">
                Dieser Designer wurde für herausragende Arbeiten ausgezeichnet.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
