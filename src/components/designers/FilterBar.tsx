import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { BUNDESLAENDER_AT, BUDGET_LEVELS, INDUSTRIES, type BudgetLevel } from '@/lib/constants';

interface FilterBarProps {
  selectedBundeslaender: string[];
  selectedBudgets: BudgetLevel[];
  selectedIndustries: string[];
  showAwardWinners: boolean;
  showStudents: boolean;
  onBundeslandChange: (bundesland: string) => void;
  onBudgetChange: (budget: BudgetLevel) => void;
  onIndustryChange: (industry: string) => void;
  onAwardWinnersChange: (value: boolean) => void;
  onStudentsChange: (value: boolean) => void;
  onClearAll: () => void;
  onRemoveFilter: (type: 'bundesland' | 'budget' | 'industry', value: string) => void;
}

export function FilterBar({
  selectedBundeslaender,
  selectedBudgets,
  selectedIndustries,
  showAwardWinners,
  showStudents,
  onBundeslandChange,
  onBudgetChange,
  onIndustryChange,
  onAwardWinnersChange,
  onStudentsChange,
  onClearAll,
  onRemoveFilter,
}: FilterBarProps) {
  const hasActiveFilters =
    selectedBundeslaender.length > 0 ||
    selectedBudgets.length > 0 ||
    selectedIndustries.length > 0 ||
    showAwardWinners ||
    showStudents;

  return (
    <div className="space-y-4">
      {/* Bundesland Filter */}
      <div className="rounded-lg bg-muted/30 p-4">
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">Bundesland</h3>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {BUNDESLAENDER_AT.map((bundesland) => (
            <div key={bundesland} className="flex items-center gap-2">
              <Checkbox
                id={`bundesland-${bundesland}`}
                checked={selectedBundeslaender.includes(bundesland)}
                onCheckedChange={() => onBundeslandChange(bundesland)}
              />
              <Label 
                htmlFor={`bundesland-${bundesland}`} 
                className="cursor-pointer text-sm"
              >
                {bundesland}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Budget Filter */}
      <div className="rounded-lg bg-muted/30 p-4">
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">Budget</h3>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {BUDGET_LEVELS.map((budget) => (
            <div key={budget.value} className="flex items-center gap-2">
              <Checkbox
                id={`budget-${budget.value}`}
                checked={selectedBudgets.includes(budget.value)}
                onCheckedChange={() => onBudgetChange(budget.value)}
              />
              <Label 
                htmlFor={`budget-${budget.value}`} 
                className="cursor-pointer text-sm"
              >
                {budget.value} – {budget.description}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Branchen Filter */}
      <div className="rounded-lg bg-muted/30 p-4">
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">Branchen</h3>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
          {INDUSTRIES.map((industry) => (
            <div key={industry.id} className="flex items-center gap-2">
              <Checkbox
                id={`industry-${industry.id}`}
                checked={selectedIndustries.includes(industry.label)}
                onCheckedChange={() => onIndustryChange(industry.label)}
              />
              <Label 
                htmlFor={`industry-${industry.id}`} 
                className="cursor-pointer text-sm"
              >
                {industry.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Toggles and Clear All */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Award Winners Toggle */}
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
          <Switch
            id="award-winners"
            checked={showAwardWinners}
            onCheckedChange={onAwardWinnersChange}
          />
          <Label htmlFor="award-winners" className="cursor-pointer text-sm">
            Preisgekrönte Designer
          </Label>
        </div>

        {/* Students Toggle */}
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
          <Switch
            id="students"
            checked={showStudents}
            onCheckedChange={onStudentsChange}
          />
          <Label htmlFor="students" className="cursor-pointer text-sm">
            Studierende
          </Label>
        </div>

        {/* Clear All */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            onClick={onClearAll}
            className="text-primary hover:text-primary"
          >
            Alle Filter löschen
          </Button>
        )}
      </div>

      {/* Active Filter Pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {selectedBundeslaender.map((bundesland) => (
            <Badge
              key={bundesland}
              variant="secondary"
              className="gap-1 bg-primary/10 text-primary hover:bg-primary/20"
            >
              {bundesland}
              <button
                onClick={() => onRemoveFilter('bundesland', bundesland)}
                className="ml-1 hover:text-primary/80"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {selectedBudgets.length > 0 && (
            <Badge
              variant="secondary"
              className="gap-1 bg-primary/10 text-primary hover:bg-primary/20"
            >
              {selectedBudgets.join(', ')}
              <button
                onClick={() => selectedBudgets.forEach(b => onRemoveFilter('budget', b))}
                className="ml-1 hover:text-primary/80"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {selectedIndustries.map((industry) => (
            <Badge
              key={industry}
              variant="secondary"
              className="gap-1 bg-primary/10 text-primary hover:bg-primary/20"
            >
              {industry}
              <button
                onClick={() => onRemoveFilter('industry', industry)}
                className="ml-1 hover:text-primary/80"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
