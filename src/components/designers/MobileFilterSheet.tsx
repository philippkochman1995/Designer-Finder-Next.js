import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";

interface FilterOption {
  value: string;
  label: string;
}

interface MobileFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  options: FilterOption[];
  selectedValues: string[];
  onToggle: (value: string) => void;
}

export function MobileFilterSheet({
  open,
  onOpenChange,
  title,
  options,
  selectedValues,
  onToggle,
}: MobileFilterSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[80vh]">
        <DrawerHeader className="border-b pb-4">
          <DrawerTitle className="text-lg">{title}</DrawerTitle>
        </DrawerHeader>

        <div className="overflow-y-auto px-4 py-3 flex-1">
          <div className="flex flex-col gap-3">
            {options.map((option) => (
              <label key={option.value} className="flex items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={selectedValues.includes(option.value)}
                  onCheckedChange={() => onToggle(option.value)}
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        <DrawerFooter className="border-t pt-4">
          <DrawerClose asChild>
            <Button className="w-full">Fertig</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
