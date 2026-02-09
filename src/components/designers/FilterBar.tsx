import { useState } from "react";
import { X, ChevronDown, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIsMobile } from "@/hooks/use-mobile";
import { BUNDESLAENDER_AT, BUDGET_LEVELS, INDUSTRIES, type BudgetLevel } from "@/lib/constants";
import { MobileFilterDrawer } from "./MobileFilterDrawer";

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
  onRemoveFilter: (type: "bundesland" | "budget" | "industry", value: string) => void;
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
  const [bundeslandOpen, setBundeslandOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [industriesOpen, setIndustriesOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isMobile = useIsMobile();

  const hasActiveFilters =
    selectedBundeslaender.length > 0 ||
    selectedBudgets.length > 0 ||
    selectedIndustries.length > 0 ||
    showAwardWinners ||
    showStudents;

  const activeFilterCount =
    selectedBundeslaender.length +
    selectedBudgets.length +
    selectedIndustries.length +
    (showAwardWinners ? 1 : 0) +
    (showStudents ? 1 : 0);

  const activePills = hasActiveFilters && (
    <div className="flex flex-wrap gap-2">
      {selectedBundeslaender.map((bundesland) => (
        <Badge key={bundesland} variant="secondary" className="gap-1 bg-primary/10 text-primary hover:bg-primary/20">
          {bundesland}
          <button onClick={() => onRemoveFilter("bundesland", bundesland)} className="ml-1 hover:text-primary/80">
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      {selectedBudgets.length > 0 && (
        <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary hover:bg-primary/20">
          {selectedBudgets.join(", ")}
          <button
            onClick={() => selectedBudgets.forEach((b) => onRemoveFilter("budget", b))}
            className="ml-1 hover:text-primary/80"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      )}
      {selectedIndustries.map((industry) => (
        <Badge key={industry} variant="secondary" className="gap-1 bg-primary/10 text-primary hover:bg-primary/20">
          {industry}
          <button onClick={() => onRemoveFilter("industry", industry)} className="ml-1 hover:text-primary/80">
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
    </div>
  );

  // Mobile: Drawer overlay
  if (isMobile) {
    return (
      <div className="space-y-4">
        <Button variant="outline" className="w-full justify-between gap-2" onClick={() => setDrawerOpen(true)}>
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Filter
            {activeFilterCount > 0 && (
              <Badge variant="default" className="ml-1 h-5 min-w-5 px-1.5">
                {activeFilterCount}
              </Badge>
            )}
          </span>
        </Button>
        {activePills}
        <MobileFilterDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          selectedBundeslaender={selectedBundeslaender}
          selectedBudgets={selectedBudgets}
          selectedIndustries={selectedIndustries}
          showAwardWinners={showAwardWinners}
          showStudents={showStudents}
          onBundeslandChange={onBundeslandChange}
          onBudgetChange={onBudgetChange}
          onIndustryChange={onIndustryChange}
          onAwardWinnersChange={onAwardWinnersChange}
          onStudentsChange={onStudentsChange}
          onClearAll={onClearAll}
          activeFilterCount={activeFilterCount}
        />
      </div>
    );
  }

  // Desktop: Inline layout (unchanged)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* Bundesland Dropdown */}
        <DropdownMenu open={bundeslandOpen} onOpenChange={setBundeslandOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full text-base justify-between gap-2 md:w-auto">
              Bundesland
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="z-50 w-56 bg-popover">
            {BUNDESLAENDER_AT.map((bundesland) => (
              <DropdownMenuCheckboxItem
                key={bundesland}
                checked={selectedBundeslaender.includes(bundesland)}
                onCheckedChange={() => onBundeslandChange(bundesland)}
                onSelect={(e) => e.preventDefault()}
              >
                {bundesland}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Budget Dropdown */}
        <DropdownMenu open={budgetOpen} onOpenChange={setBudgetOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full text-base justify-between gap-2 md:w-auto">
              Budget
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="z-50 bg-popover">
            {BUDGET_LEVELS.map((budget) => (
              <DropdownMenuCheckboxItem
                key={budget.value}
                checked={selectedBudgets.includes(budget.value)}
                onCheckedChange={() => onBudgetChange(budget.value)}
                onSelect={(e) => e.preventDefault()}
              >
                {budget.value} – {budget.description}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Branchen Dropdown */}
        <DropdownMenu open={industriesOpen} onOpenChange={setIndustriesOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full text-base justify-between gap-2 md:w-auto">
              Branchen
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="z-50 overflow-y-auto bg-popover">
            {INDUSTRIES.map((industry) => (
              <DropdownMenuCheckboxItem
                key={industry.id}
                checked={selectedIndustries.includes(industry.label)}
                onCheckedChange={() => onIndustryChange(industry.label)}
                onSelect={(e) => e.preventDefault()}
              >
                {industry.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Award Winners Toggle */}
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
          <Switch id="award-winners" checked={showAwardWinners} onCheckedChange={onAwardWinnersChange} />
          <Label htmlFor="award-winners" className="cursor-pointer text-base">
            Preisgekrönte Designer
          </Label>
        </div>

        {/* Students Toggle */}
        <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
          <Switch id="students" checked={showStudents} onCheckedChange={onStudentsChange} />
          <Label htmlFor="students" className="cursor-pointer text-base">
            Studierende
          </Label>
        </div>

        {/* Clear All */}
        {hasActiveFilters && (
          <Button variant="ghost" onClick={onClearAll} className="w-full text-primary hover:text-primary md:w-auto">
            Alle Filter löschen
          </Button>
        )}
      </div>
      {activePills}
    </div>
  );
}
