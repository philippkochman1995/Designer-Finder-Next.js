import { cn } from '@/lib/utils';
import { type Profession, type ProfessionInfo } from '@/lib/constants';

interface ProfessionCardProps {
  profession: ProfessionInfo;
  isSelected: boolean;
  onToggle: (id: Profession) => void;
}

export function ProfessionCard({ profession, isSelected, onToggle }: ProfessionCardProps) {
  return (
    <button
      onClick={() => onToggle(profession.id)}
      className={cn(
        "group relative flex flex-col items-center justify-center gap-1.5 rounded-lg border-2 p-3 text-center transition-all duration-200",
        "hover:shadow-sm hover:-translate-y-0.5",
        isSelected
          ? "border-primary bg-primary/10 shadow-sm"
          : "border-border bg-card hover:border-primary/50"
      )}
    >
      <span className="text-2xl" role="img" aria-label={profession.label}>
        {profession.icon}
      </span>
      <div className="space-y-0">
        <h3 className="font-display font-semibold text-xs">{profession.label}</h3>
      </div>
      {isSelected && (
        <div className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary">
          <svg
            className="h-2.5 w-2.5 text-primary-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </button>
  );
}
