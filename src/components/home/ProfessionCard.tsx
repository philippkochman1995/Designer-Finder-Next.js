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
        "group relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 text-center transition-all duration-200",
        "hover:shadow-card-hover hover:-translate-y-1",
        isSelected
          ? "border-primary bg-primary/5 shadow-card"
          : "border-border bg-card hover:border-primary/50"
      )}
    >
      <span className="text-3xl" role="img" aria-label={profession.label}>
        {profession.icon}
      </span>
      <div className="space-y-0.5">
        <h3 className="font-display font-semibold text-sm">{profession.label}</h3>
        <p className="text-xs text-muted-foreground">{profession.description}</p>
      </div>
      {isSelected && (
        <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
          <svg
            className="h-3 w-3 text-primary-foreground"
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
