import { cn } from '@/lib/utils';
import { type BudgetLevel } from '@/lib/constants';

interface BudgetSelectorProps {
  selectedBudgets: BudgetLevel[];
  onToggle: (budget: BudgetLevel) => void;
}

const budgets: { value: BudgetLevel; description: string }[] = [
  { value: '€', description: 'Einsteiger' },
  { value: '€€', description: 'Standard' },
  { value: '€€€', description: 'Premium' },
];

export function BudgetSelector({ selectedBudgets, onToggle }: BudgetSelectorProps) {
  return (
    <div className="flex gap-3">
      {budgets.map((budget) => {
        const isSelected = selectedBudgets.includes(budget.value);
        return (
          <button
            key={budget.value}
            onClick={() => onToggle(budget.value)}
            className={cn(
              "group flex flex-col items-center gap-1 rounded-xl border-2 px-6 py-3 transition-all duration-200",
              "hover:shadow-card hover:-translate-y-0.5",
              isSelected
                ? "border-primary bg-primary/5"
                : "border-border bg-card hover:border-primary/50"
            )}
          >
            <span className={cn(
              "font-display text-xl font-bold transition-colors",
              isSelected ? "text-primary" : "text-foreground"
            )}>
              {budget.value}
            </span>
            <span className="text-xs text-muted-foreground">{budget.description}</span>
          </button>
        );
      })}
    </div>
  );
}
