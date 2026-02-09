import { X, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BUNDESLAENDER_AT, BUDGET_LEVELS, INDUSTRIES, type BudgetLevel } from "@/lib/constants";

interface MobileFilterDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
  activeFilterCount: number;
}

export function MobileFilterDrawer({
  open,
  onOpenChange,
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
  activeFilterCount,
}: MobileFilterDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[90vh]">
        <DrawerHeader className="flex flex-row items-center justify-between border-b pb-4">
          <DrawerTitle className="text-lg">Filter</DrawerTitle>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={onClearAll} className="text-primary hover:text-primary">
              Alle löschen
            </Button>
          )}
        </DrawerHeader>

        <div className="overflow-y-auto px-4 pb-4 flex-1">
          <Accordion type="multiple" defaultValue={["bundesland", "budget", "branchen"]} className="w-full">
            {/* Bundesland */}
            <AccordionItem value="bundesland">
              <AccordionTrigger className="text-base font-medium">
                Bundesland
                {selectedBundeslaender.length > 0 && (
                  <Badge variant="default" className="ml-2 h-5 min-w-5 px-1.5 text-xs">
                    {selectedBundeslaender.length}
                  </Badge>
                )}
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-3 pt-1">
                  {BUNDESLAENDER_AT.map((bundesland) => (
                    <label key={bundesland} className="flex items-center gap-3 cursor-pointer">
                      <Checkbox
                        checked={selectedBundeslaender.includes(bundesland)}
                        onCheckedChange={() => onBundeslandChange(bundesland)}
                      />
                      <span className="text-sm">{bundesland}</span>
                    </label>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Budget */}
            <AccordionItem value="budget">
              <AccordionTrigger className="text-base font-medium">
                Budget
                {selectedBudgets.length > 0 && (
                  <Badge variant="default" className="ml-2 h-5 min-w-5 px-1.5 text-xs">
                    {selectedBudgets.length}
                  </Badge>
                )}
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-3 pt-1">
                  {BUDGET_LEVELS.map((budget) => (
                    <label key={budget.value} className="flex items-center gap-3 cursor-pointer">
                      <Checkbox
                        checked={selectedBudgets.includes(budget.value)}
                        onCheckedChange={() => onBudgetChange(budget.value)}
                      />
                      <span className="text-sm">
                        {budget.value} – {budget.description}
                      </span>
                    </label>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Branchen */}
            <AccordionItem value="branchen">
              <AccordionTrigger className="text-base font-medium">
                Branchen
                {selectedIndustries.length > 0 && (
                  <Badge variant="default" className="ml-2 h-5 min-w-5 px-1.5 text-xs">
                    {selectedIndustries.length}
                  </Badge>
                )}
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-3 pt-1">
                  {INDUSTRIES.map((industry) => (
                    <label key={industry.id} className="flex items-center gap-3 cursor-pointer">
                      <Checkbox
                        checked={selectedIndustries.includes(industry.label)}
                        onCheckedChange={() => onIndustryChange(industry.label)}
                      />
                      <span className="text-sm">{industry.label}</span>
                    </label>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Toggles */}
          <div className="flex flex-col gap-4 mt-4 pt-4 border-t">
            <div className="flex items-center justify-between">
              <Label htmlFor="mobile-award-winners" className="cursor-pointer text-base">
                Preisgekrönte Designer
              </Label>
              <Switch id="mobile-award-winners" checked={showAwardWinners} onCheckedChange={onAwardWinnersChange} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="mobile-students" className="cursor-pointer text-base">
                Studierende
              </Label>
              <Switch id="mobile-students" checked={showStudents} onCheckedChange={onStudentsChange} />
            </div>
          </div>
        </div>

        <DrawerFooter className="border-t pt-4">
          <DrawerClose asChild>
            <Button className="w-full">Ergebnisse anzeigen</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
