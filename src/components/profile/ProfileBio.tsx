import { Award, Globe } from "lucide-react";
import type { DesignerProfile } from "@/hooks/useDesignerProfile";

interface ProfileBioProps {
  designer: DesignerProfile;
}

export function ProfileBio({ designer }: ProfileBioProps) {
  const firstName = designer.name.split(" ")[0];

  return (
    <div className="space-y-6">
      {/* Bio Section */}
      <div className="rounded-xl border bg-card p-6">
        <h2 className="mb-4 text-xl font-semibold">Über {firstName}</h2>

        {designer.bio ? (
          <p className="whitespace-pre-line text-muted-foreground">
            {designer.bio}
          </p>
        ) : (
          <p className="text-muted-foreground">Keine Biografie vorhanden.</p>
        )}
      </div>

      {/* Experience */}
      {designer.yearsExperience && (
        <div className="rounded-xl border bg-card p-6">
          <h3 className="mb-2 font-semibold">Erfahrung</h3>
          <p className="text-muted-foreground">
            {designer.yearsExperience} Jahre Berufserfahrung
          </p>
        </div>
      )}

      {/* Award Winner Badge Section */}
      {designer.isAwardWinner && (
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold">Preisgekrönter Designer</h3>
              <p className="text-sm text-muted-foreground">
                Dieser Designer wurde für herausragende Arbeiten ausgezeichnet.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Website Link */}
      {designer.website && (
        <a
          href={designer.website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl border bg-card p-6 transition-colors hover:bg-accent"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium">Website</p>
            <p className="text-sm text-muted-foreground">Website besuchen</p>
          </div>
        </a>
      )}
    </div>
  );
}
